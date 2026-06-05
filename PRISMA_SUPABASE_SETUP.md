# Prisma + Supabase Setup Guide

## Overview

Your APEX Investments Platform uses:
- **Supabase** for authentication (Supabase Auth)
- **PostgreSQL** (via Supabase) for database
- **Prisma ORM** for database access
- **Connection Pooler** for scalable connections

## Architecture Diagram

```
┌─────────────────────────────────────────┐
│      Next.js Application                │
│  (Frontend + API Routes + Components)   │
└────────────┬────────────────────────────┘
             │
             │ Uses Prisma Client
             │
┌────────────▼────────────────────────────┐
│   Prisma ORM (src/lib/prisma.ts)        │
│   - TypeScript type safety             │
│   - Query builder                      │
│   - Automatic migrations               │
└────────────┬────────────────────────────┘
             │
             │ PostgreSQL binary engine
             │
┌────────────▼────────────────────────────┐
│  Supabase Connection Pooler             │
│  Host: YOUR_PROJECT.pooler.supabase.com │
│  Port: 6543 (connection pooling)        │
│  Port: 5432 (direct - dev only)        │
└────────────┬────────────────────────────┘
             │
             │ PostgreSQL protocol
             │
┌────────────▼────────────────────────────┐
│  Supabase PostgreSQL Database           │
│  - Users, Roles, Permissions            │
│  - Members, Elections, Investments      │
│  - All application data                 │
└─────────────────────────────────────────┘
```

## 1. Environment Configuration (.env.local)

The `.env.local` file contains all configuration for connecting to Supabase.

### Key Variables

```env
# CRITICAL: Database connection string
# Uses Supabase Pooler (port 6543) for production/scaling
# Format: postgresql://user:password@host:port/database?sslmode=require
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@YOUR_PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"

# Supabase Auth (Frontend - JavaScript)
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_ANON_KEY"
```

### How to Get These Values

1. **Go to Supabase Dashboard**: https://app.supabase.com
2. **Select Your Project**
3. **Settings → Database**:
   - Find "Connection String"
   - Select "Connection pooler"
   - Copy the full URL (contains host, port 6543, password, etc.)
   - Paste as `DATABASE_URL` in `.env.local`

4. **Settings → API**:
   - Copy "Project URL" → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy "Anon public key" → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Important Notes

- **Port 6543**: Supabase Pooler (recommended, handles connection pooling)
- **Port 5432**: Direct connection (for development/migrations only)
- **?sslmode=require**: Forces SSL encryption (required for Supabase)
- **Keep secrets private**: Never commit `.env.local` to Git

## 2. Prisma Configuration (schema.prisma)

The Prisma schema defines your database structure.

### Current Setup

```prisma
generator client {
  provider = "prisma-client-js"
  binaryTargets = ["native"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### What This Means

- **generator client**: Generates the Prisma Client (JavaScript/TypeScript type definitions)
- **binaryTargets = ["native"]**: Uses PostgreSQL binary engine (native to your OS)
- **datasource db**: Tells Prisma how to connect to PostgreSQL
- **provider = "postgresql"**: Database type
- **url = env("DATABASE_URL")**: Reads connection string from environment

### Key Difference: No Adapter

**Old way (problematic):**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // Using @prisma/adapter-pg
}
```

**New way (working):**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // No adapter - uses binary engine directly
}
```

The adapter caused conflicts with Prisma v7. Using the binary engine directly is simpler and works perfectly with Supabase.

## 3. Prisma Client (src/lib/prisma.ts)

This is how your application connects to the database.

### Code Explanation

```typescript
import { PrismaClient } from '@prisma/client';

// Global reference to prevent multiple instances during dev
const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Create or reuse Prisma Client
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn']  // Log everything in development
      : ['error'],                   // Only log errors in production
  });

// Reuse in development to avoid connection pool exhaustion
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

### Why This Pattern?

- **Singleton Pattern**: Only ONE Prisma Client instance exists
- **Connection Pooling**: Reuses database connections efficiently
- **Hot Reload Safe**: Works with Next.js fast refresh in development
- **Production Ready**: Minimal logging in production (only errors)

## 4. Authentication Flow (sync-supabase-user)

When a user logs in, here's what happens:

### Step-by-Step Flow

```
1. User enters email/password on login page
                ↓
2. Supabase Auth validates credentials
                ↓
3. Supabase returns JWT token + user data
                ↓
4. Frontend calls POST /api/auth/sync-supabase-user
   (sends: supabaseUserId, email, accessToken)
                ↓
5. API route checks if user exists in PostgreSQL
   ├─ If YES: Update last login time
   └─ If NO: Create new user with default role
                ↓
6. Query user's role and permissions from database
                ↓
7. Return user profile + token to frontend
                ↓
8. Frontend stores token in useAuthStore (Zustand)
                ↓
9. All subsequent API calls include token for auth
```

### API Route Code

The route in `/src/app/api/auth/sync-supabase-user/route.ts` does this:

```typescript
export async function POST(req: NextRequest) {
  // 1. Parse request body
  const { supabaseUserId, email, fullName, accessToken } = body;

  // 2. Check if user exists
  let user = await prisma.user.findUnique({ where: { email } });

  // 3. Create if doesn't exist
  if (!user) {
    user = await prisma.user.create({
      data: { email, supabaseId: supabaseUserId, ... }
    });
  }

  // 4. Return user + token
  return NextResponse.json({ user: authUser, token: accessToken });
}
```

## 5. Database Seeding

Your database needs initial data (roles, permissions, etc.).

### Why Seeding is Required

When you first create the database, it's empty:
- No roles (ADMIN, CHAIRPERSON, etc.)
- No permissions (members:read, finance:write, etc.)
- No initial users

Without seeding, new users can't be created because there's no default role!

### How to Seed

Create `prisma/seed.ts`:

```typescript
import { prisma } from '../src/lib/prisma';

async function main() {
  // Create roles
  const roles = [
    { name: 'SUPER_ADMIN', description: 'Full system access' },
    { name: 'CHAIRPERSON', description: 'Organization leadership' },
    { name: 'ACTIVE_MEMBER', description: 'Regular member' },
    { name: 'VIEWER', description: 'Read-only access' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: {
        name: role.name,
        description: role.description,
      },
    });
  }

  console.log('Seeding complete!');
}

main().catch(console.error);
```

Then run:
```bash
npx prisma db seed
```

## 6. Common Issues & Fixes

### Issue 1: "Connection refused"

**Error**: `ECONNREFUSED`

**Cause**: DATABASE_URL is wrong or Supabase is down

**Fix**:
1. Check DATABASE_URL in `.env.local`
2. Verify host in Supabase dashboard (Settings → Database)
3. Try pooler URL (port 6543) instead of direct (port 5432)

### Issue 2: "SSL certificate error"

**Error**: `SSL validation failed` or `certificate verify failed`

**Cause**: Missing `?sslmode=require` in DATABASE_URL

**Fix**: Ensure DATABASE_URL ends with `?sslmode=require`:
```
postgresql://...@pooler.supabase.com:6543/postgres?sslmode=require
                                                     ^^^^^^^^^^^^^^^^
```

### Issue 3: "relation 'public.users' does not exist"

**Error**: `relation "users" does not exist`

**Cause**: Database tables don't exist (migrations haven't run)

**Fix**:
```bash
# Run all pending migrations
npx prisma migrate deploy

# Or create initial migration
npx prisma migrate dev --name init
```

### Issue 4: "ACTIVE_MEMBER role not found"

**Error**: `default role not found` when logging in

**Cause**: Database was never seeded with roles

**Fix**: Run seeding:
```bash
npx prisma db seed
```

## 7. Development Workflow

### Daily Development

```bash
# 1. Start dev server
npm run dev

# 2. Make schema changes in prisma/schema.prisma

# 3. Create and run migration
npx prisma migrate dev --name describe_changes

# 4. Use Prisma Studio to inspect data
npx prisma studio
```

### Prisma Studio

Visual tool to browse and edit database data:
```bash
npx prisma studio
# Opens http://localhost:5555
```

### Resetting Database (⚠️ Development Only)

```bash
# WARNING: Deletes all data!
npx prisma migrate reset
```

## 8. Production Deployment

### Before Deploying

1. **Set DATABASE_URL** in Vercel environment variables
   - Go to Vercel project settings
   - Add `DATABASE_URL` with Supabase pooler URL
   - Use `?sslmode=require`

2. **Run migrations** before deployment
   ```bash
   npx prisma migrate deploy
   ```

3. **Verify Supabase**
   - Check pooler is enabled
   - Confirm max connections limit is high enough
   - Monitor connection usage

### In Production

- Prisma Client is created once and reused
- Connection pooling happens automatically via Supabase
- Logs are minimal (errors only)
- Migrations run automatically on deploy (or manually with command above)

## 9. Monitoring & Debugging

### Check Database Connection

```typescript
// In your API route or page
import { prisma } from '@/lib/prisma';

try {
  const userCount = await prisma.user.count();
  console.log('Database connected! Users:', userCount);
} catch (error) {
  console.error('Database error:', error);
}
```

### View Logs in Production

Supabase Dashboard → Logs → Database:
- Shows all SQL queries
- Connection errors
- Performance issues

### Monitor Connections

Supabase Dashboard → Database → Connections:
- Shows active connection count
- Pool utilization
- Idle connections

## Summary

| Component | Purpose | File |
|-----------|---------|------|
| Supabase | Auth + Database | Cloud service |
| PostgreSQL | Storage | Managed by Supabase |
| Prisma | Query builder + types | `src/lib/prisma.ts` |
| Schema | Database structure | `prisma/schema.prisma` |
| .env.local | Configuration | `.env.local` |
| Sync API | Auth → Database | `/api/auth/sync-supabase-user` |

Everything works together seamlessly. The key is getting the DATABASE_URL configuration right!
