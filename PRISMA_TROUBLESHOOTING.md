# Prisma + Supabase Troubleshooting Guide

## Quick Fix Checklist

Before diving into specific issues, verify these basics:

- [ ] `.env.local` exists in project root
- [ ] `DATABASE_URL` is set in `.env.local`
- [ ] DATABASE_URL contains `pooler.supabase.com` (not `db.supabase.com`)
- [ ] DATABASE_URL contains `?sslmode=require` at the end
- [ ] Dependencies installed: `npm install`
- [ ] Prisma is up to date: `npm update @prisma/client`
- [ ] You can access Supabase dashboard

## Issue 1: "Expected '{', got 'interface'" - Syntax Error

**Full Error:**
```
Expected '{', got 'interface'
at line 10 of src/lib/auth/supabase-auth.ts
```

**Cause:** Malformed TypeScript or incorrect interface definition

**Solution:**
1. Open `src/lib/auth/supabase-auth.ts`
2. Check that `interface` and `type` statements are properly formatted
3. Example of correct syntax:
   ```typescript
   export type SupabaseAuthResponse = {
     user: AuthUser;
     token: string;
   };
   ```
4. Rebuild: `npm run build`

**Prevention:** Always run type checking: `npx tsc --noEmit`

---

## Issue 2: Database Connection Errors

### Error: "ECONNREFUSED 127.0.0.1:5432"

**Cause:** Trying to connect to localhost instead of Supabase

**Fix:**
```env
# WRONG - tries to connect locally
DATABASE_URL="postgresql://postgres:password@localhost:5432/postgres"

# CORRECT - connects to Supabase pooler
DATABASE_URL="postgresql://postgres:password@YOUR_PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
```

### Error: "ENOTFOUND YOUR_PROJECT.pooler.supabase.com"

**Cause:** Hostname is wrong or network unreachable

**Fix:**
1. Open Supabase dashboard
2. Go to Settings → Database
3. Copy the exact connection string from "Connection pooler"
4. Paste into `.env.local`

### Error: "Connection refused at Connection Pool"

**Cause:** Port 6543 is blocked or Supabase service is down

**Fix:**
1. Test direct connection (port 5432) temporarily:
   ```env
   DATABASE_URL="postgresql://postgres:password@YOUR_PROJECT.db.supabase.com:5432/postgres?sslmode=require"
   ```
2. If that works, port 6543 is blocked (contact your network admin)
3. If that also fails, Supabase might be down (check status page)

---

## Issue 3: SSL/Certificate Errors

### Error: "SSL validation failed" or "certificate verify failed"

**Cause:** Missing `?sslmode=require` in DATABASE_URL

**Fix:**
```env
# WRONG - no SSL mode specified
DATABASE_URL="postgresql://postgres:password@YOUR_PROJECT.pooler.supabase.com:6543/postgres"

# CORRECT - requires SSL
DATABASE_URL="postgresql://postgres:password@YOUR_PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
```

### Error: "self signed certificate"

**Cause:** Supabase certificate issue (rare)

**Fix:**
1. Check Supabase status page: https://status.supabase.com
2. Try restarting your application
3. If persistent, disable SSL temporarily for testing:
   ```env
   DATABASE_URL="postgresql://postgres:password@YOUR_PROJECT.pooler.supabase.com:6543/postgres?sslmode=disable"
   ```
   ⚠️ **Never use `sslmode=disable` in production!**

---

## Issue 4: Authentication/User Sync Issues

### Error: "Failed to sync user" when logging in

**Possible Causes:**
1. Database connection failed
2. Default role not found
3. User table doesn't exist

**Fix - Check Database Connection:**
```bash
# Test connection
psql "postgresql://postgres:PASSWORD@PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
```

**Fix - Seed Database:**
```bash
# Create roles and permissions
npx prisma db seed
```

**Fix - Check Migrations:**
```bash
# Run all pending migrations
npx prisma migrate deploy

# Or view migration status
npx prisma migrate status
```

### Error: "relation 'public.users' does not exist"

**Cause:** Database tables haven't been created yet

**Fix:**
```bash
# Option 1: Run migrations
npx prisma migrate deploy

# Option 2: Reset database (development only)
npx prisma migrate reset
```

### Error: "Default role ACTIVE_MEMBER not found"

**Cause:** Database was never seeded with roles

**Fix:**
```bash
# Check if roles exist
npx prisma studio
# Open http://localhost:5555 and check "roles" table

# If empty, seed the database
npx prisma db seed
```

---

## Issue 5: Prisma Client Issues

### Error: "Prisma Client is not configured"

**Cause:** Prisma schema doesn't match client

**Fix:**
```bash
# Regenerate Prisma Client
npx prisma generate
```

### Error: "Unexpected query compilation error"

**Cause:** Schema has syntax errors or invalid relations

**Fix:**
1. Validate schema: `npx prisma validate`
2. Check for broken relations
3. Rebuild: `npx prisma generate`

### Error: "connection pool size exceeded"

**Cause:** Too many connections or connection leaks

**Fix:**
1. Check `.env.local` - ensure pooler is configured
2. Restart development server: `npm run dev`
3. Check for open connections not being closed

---

## Issue 6: Migration Errors

### Error: "Drift detected"

**Cause:** Database schema doesn't match Prisma schema

**Fix - If development:**
```bash
# Reset (deletes all data)
npx prisma migrate reset
```

**Fix - If production:**
```bash
# Create migration without applying
npx prisma migrate dev --name fix_drift

# Review generated migration file in prisma/migrations/

# Apply when ready
npx prisma migrate deploy
```

### Error: "Failed to create shadow database"

**Cause:** User doesn't have permission to create databases

**Fix:**
1. Use Supabase user with admin privileges
2. Or manually create and sync migrations:
   ```bash
   npx prisma migrate deploy --skip-generate
   ```

---

## Issue 7: Environment Variable Issues

### Error: "DATABASE_URL is not set"

**Cause:** `.env.local` file missing or misconfigured

**Fix:**
1. Create `.env.local` in project root:
   ```bash
   touch .env.local
   ```
2. Add DATABASE_URL:
   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD@PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
   ```
3. Restart dev server: `npm run dev`

### Error: "Invalid DATABASE_URL format"

**Cause:** Database URL has typos or wrong format

**Fix:**
Database URL format:
```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE?OPTIONS

Examples:
✓ postgresql://postgres:mypass@project.pooler.supabase.com:6543/postgres?sslmode=require
✗ postgres://postgres:mypass@project.db.supabase.com:5432/postgres (missing sslmode)
✗ postgresql://postgres@project.pooler.supabase.com:6543/postgres (missing password)
```

---

## Issue 8: Type/TypeScript Errors

### Error: "Cannot find name 'prisma'"

**Cause:** Prisma not imported

**Fix:**
```typescript
// Add this import at the top
import { prisma } from '@/lib/prisma';

// Then use
const user = await prisma.user.findUnique({ where: { id: '1' } });
```

### Error: "Property 'user' does not exist on type 'Prisma'"

**Cause:** Model name mismatch in schema

**Fix:**
1. Check `prisma/schema.prisma` for model name
2. Verify `@@map("table_name")` matches database
3. Regenerate: `npx prisma generate`

---

## Issue 9: Login/Authentication Specific

### User can't log in after setup

**Checklist:**
1. [ ] Supabase Auth is enabled
2. [ ] User exists in Supabase Auth (Settings → Users & Roles)
3. [ ] `/api/auth/sync-supabase-user` route exists
4. [ ] DATABASE_URL is correct
5. [ ] User table exists: `npx prisma studio`
6. [ ] Default role exists: Check "roles" table

**Debug:**
1. Check browser console for error messages
2. Check terminal for server logs (marked with `[v0]`)
3. Check `/api/auth/sync-supabase-user` response

### User created but can't access features

**Cause:** User doesn't have role/permissions

**Fix:**
```bash
# Open Prisma Studio
npx prisma studio

# 1. Find user in "users" table
# 2. Check "roleId" field
# 3. Ensure it points to valid role in "roles" table
# 4. Role should have permissions in "role_permissions" table
```

---

## Debug Techniques

### Enable Query Logging

In `src/lib/prisma.ts`, temporarily add:
```typescript
new PrismaClient({
  log: ['query', 'error', 'warn'],  // Shows all queries
});
```

Then check terminal for SQL queries being run.

### Inspect Database Directly

```bash
# Open Prisma Studio
npx prisma studio

# Or use psql if installed
psql "postgresql://postgres:PASSWORD@PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
```

### Test API Route Manually

```bash
curl -X POST http://localhost:3000/api/auth/sync-supabase-user \
  -H "Content-Type: application/json" \
  -d '{
    "supabaseUserId": "test-id",
    "email": "test@example.com",
    "fullName": "Test User",
    "accessToken": "test-token"
  }'
```

---

## Common Solutions Summary

| Problem | Solution |
|---------|----------|
| Connection refused | Check DATABASE_URL host/port |
| SSL error | Add `?sslmode=require` to DATABASE_URL |
| User not created | Run `npx prisma db seed` |
| Tables don't exist | Run `npx prisma migrate deploy` |
| Type errors | Run `npx prisma generate` |
| Can't log in | Check user exists in Supabase Auth |
| Sync fails | Check database connection and roles exist |

---

## Getting Help

1. **Check these files first:**
   - `.env.local` (connection string)
   - `src/lib/prisma.ts` (client configuration)
   - Terminal logs (error messages with `[v0]`)

2. **Run diagnostics:**
   ```bash
   npx prisma studio  # Browse database
   npx tsc --noEmit   # Check TypeScript
   npx prisma validate # Validate schema
   npx prisma migrate status # Check migrations
   ```

3. **Common fixes in order:**
   ```bash
   npm install                    # Update dependencies
   npx prisma generate          # Regenerate client
   npx prisma migrate deploy    # Run migrations
   npx prisma db seed           # Seed data
   npm run dev                  # Restart dev server
   ```

If you're still stuck, check the PRISMA_SUPABASE_SETUP.md for detailed explanations.
