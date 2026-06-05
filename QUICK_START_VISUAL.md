# Quick Start Visual Guide

## ⚡ 5-Minute Setup

```
┌─────────────────────────────────────────┐
│  STEP 1: Get Supabase Credentials       │
│  (5 minutes)                            │
├─────────────────────────────────────────┤
│  1. Go to app.supabase.com             │
│  2. Settings → Database                 │
│  3. Copy "Connection pooler" URL        │
│  4. Settings → API                      │
│  5. Copy URL and Anon Key               │
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│  STEP 2: Configure .env.local           │
│  (2 minutes)                            │
├─────────────────────────────────────────┤
│  1. Open .env.local in editor           │
│  2. Replace YOUR_PASSWORD               │
│  3. Replace YOUR_PROJECT                │
│  4. Replace YOUR_ANON_KEY               │
│  5. Save file                           │
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│  STEP 3: Initialize Database            │
│  (3 minutes)                            │
├─────────────────────────────────────────┤
│  Terminal:                              │
│  npm install                            │
│  npx prisma migrate deploy              │
│  npx prisma db seed                     │
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│  STEP 4: Start Development              │
│  (1 minute)                             │
├─────────────────────────────────────────┤
│  Terminal:                              │
│  npm run dev                            │
│                                         │
│  Browser:                               │
│  http://localhost:3000                  │
└─────────────────────────────────────────┘
         ↓
✅ DONE! App is running!
```

---

## 📋 Before You Start

### Checklist

```
REQUIREMENTS:
  ✓ Node.js installed (v18+)
  ✓ npm installed
  ✓ VS Code or editor
  ✓ Supabase account (free)
  ✓ Internet connection
```

### Files You Need

```
apex-platform/
├── .env.local ← YOU CREATE THIS
├── prisma/
│   ├── schema.prisma ← Database structure (already done)
│   └── migrations/ ← Auto-created
├── src/
│   ├── app/
│   │   ├── page.tsx ← Login page
│   │   └── api/auth/sync-supabase-user/ ← Fixed!
│   └── lib/
│       └── prisma.ts ← Fixed!
├── package.json ← Dependencies
└── README.md
```

---

## 🔑 Environment Variables Explained

### What Goes in .env.local

```env
# DATABASE CONNECTION
# Format: postgresql://user:password@host:port/database?sslmode=require

DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@YOUR_PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
                                      ↑            ↑                                              ↑
                              Password from    Project ID from                            IMPORTANT!
                              Supabase         Supabase

# SUPABASE AUTHENTICATION
# These are public (safe to expose to frontend)

NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
                                   ↑
                         Project ID from Supabase

NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                               ↑
                         Long random string from Supabase API settings
```

### How to Find These Values

**In Supabase Dashboard:**

1. **DATABASE_URL** → Settings → Database
   - Connection String
   - Select "Connection pooler"
   - Copy entire URL
   - Note: Password is shown only once at project creation
   - If forgotten, reset in Database → Connection Pooling → Show connection string

2. **NEXT_PUBLIC_SUPABASE_URL** → Settings → API
   - Project URL (e.g., https://abc123.supabase.co)

3. **NEXT_PUBLIC_SUPABASE_ANON_KEY** → Settings → API
   - Anon public key (long random string)

---

## 🚀 The Setup Commands Explained

```bash
# What it does: Downloads all dependencies
npm install
# Result: Creates node_modules/ folder
# Time: 2-5 minutes

# What it does: Creates database tables from schema
npx prisma migrate deploy
# Result: Database tables created
# Messages: "0 migrations executed" or "1 migration executed"
# Time: 10 seconds

# What it does: Fills database with starter data
npx prisma db seed
# Result: Roles, permissions created
# Messages: "Seeding complete!"
# Time: 5 seconds

# What it does: Starts development server
npm run dev
# Result: Local server running
# Messages: "ready - started server on 0.0.0.0:3000"
# Time: Instant
```

---

## 🧪 Testing Your Setup

### Quick Test

```bash
# Test 1: Can Prisma connect?
npx prisma studio

# Should open browser window
# If yes: ✅ Database connection works
# If no: ❌ Check .env.local and DATABASE_URL
```

### Full Test

1. **Start the app:**
   ```bash
   npm run dev
   ```

2. **Go to Supabase Dashboard:**
   - Authentication → Users
   - Click "Create New User"
   - Email: `test@example.com`
   - Password: `TestPassword123!`
   - Click "Create User"

3. **In browser:**
   - Go to http://localhost:3000
   - Enter: `test@example.com` / `TestPassword123!`
   - Click "Sign In"
   - Should redirect to dashboard

4. **Verify in database:**
   ```bash
   npx prisma studio
   # Open http://localhost:5555
   # Go to "users" table
   # Should see test@example.com
   ```

✅ If all above works: Setup is complete!

---

## ⚠️ Common Mistakes

```
MISTAKE 1:
❌ Using port 5432 instead of 6543
   DATABASE_URL="...db.supabase.com:5432..." ← WRONG

✅ Use port 6543 (connection pooler)
   DATABASE_URL="...pooler.supabase.com:6543..." ← RIGHT

MISTAKE 2:
❌ Missing ?sslmode=require
   DATABASE_URL="postgresql://...postgres"

✅ Always include it
   DATABASE_URL="postgresql://...postgres?sslmode=require"

MISTAKE 3:
❌ Using wrong password
   DATABASE_URL="postgresql://postgres:mypassword@..."

✅ Check exact password in Supabase (case-sensitive!)
   PASSWORD HAS SPECIAL CHARACTERS! Copy carefully.

MISTAKE 4:
❌ Committing .env.local to Git
   git add .env.local

✅ .env.local is in .gitignore (safe)
   It won't be committed automatically
```

---

## 🔧 Troubleshooting Quick Fix

| Error | Fix |
|-------|-----|
| `Connection refused` | Check DATABASE_URL in .env.local |
| `ENOTFOUND` | Check hostname spelling |
| `SSL certificate error` | Add `?sslmode=require` to DATABASE_URL |
| `Default role not found` | Run `npx prisma db seed` |
| `relation 'users' does not exist` | Run `npx prisma migrate deploy` |
| `Port 3000 in use` | Run `npm run dev -- -p 3001` |
| `npm: command not found` | Install Node.js from nodejs.org |

---

## 📚 After Setup

### Next: Read These in Order

1. **SETUP_INSTRUCTIONS.md** (if you want detailed explanations)
2. **TECHNICAL_GUIDE.md** (understand your system)
3. **PRISMA_SUPABASE_SETUP.md** (how database works)
4. **PRISMA_TROUBLESHOOTING.md** (if issues arise)

### What to Explore

```
Start with: src/app/page.tsx (login page)
Then: src/app/dashboard/page.tsx (main interface)
Then: src/hooks/useAuth.ts (authentication logic)
Then: src/components/ (reusable UI components)

Edit these to customize:
- tailwind.config.js (colors, fonts, spacing)
- src/app/layout.tsx (global layout)
- prisma/schema.prisma (database structure)
```

### Development Loop

```
1. Edit file
        ↓
2. Save (Ctrl+S)
        ↓
3. See changes in browser (auto-refresh)
        ↓
4. If database needed:
   - Edit prisma/schema.prisma
   - Run: npx prisma migrate dev --name my_changes
   - Done!
        ↓
5. Repeat
```

---

## 🎯 First Feature: Add a Field

Here's a real example to get comfortable:

**Goal:** Add "phone" field to User

### Step 1: Update Database Schema

Edit `prisma/schema.prisma`:

```prisma
model User {
  id                String    @id @default(uuid())
  email             String    @unique
  fullName          String
  phone             String?   // ← ADD THIS LINE
  // ... rest of fields
}
```

### Step 2: Create Migration

```bash
npx prisma migrate dev --name add_phone_to_user
# Gives a name to this change
```

### Step 3: Use in Your Code

```typescript
import { prisma } from '@/lib/prisma';

// Create user with phone
await prisma.user.create({
  data: {
    email: 'user@example.com',
    fullName: 'John Doe',
    phone: '+1234567890' // ← NOW WORKS!
  }
});

// Update user's phone
await prisma.user.update({
  where: { id: 'user-id' },
  data: { phone: '+9876543210' }
});
```

### Step 4: View in Database

```bash
npx prisma studio
# Go to "users" table
# New "phone" column appears!
```

✅ You just added a database field!

---

## 💡 Pro Tips

```
TIP 1: Use Prisma Studio
  npx prisma studio
  Visual database browser - super helpful!

TIP 2: Check TypeScript Errors
  npx tsc --noEmit
  Catches errors before runtime

TIP 3: Format Code
  npx prettier --write .
  Makes code look consistent

TIP 4: Keep Terminal Clean
  Clear old logs with: clear (or Ctrl+L)

TIP 5: Read Error Messages
  First error message usually has the answer!
  Read it carefully before panicking.

TIP 6: Search the Codebase
  Ctrl+Shift+F in VS Code
  Find where things are used
```

---

## ✅ You're Ready!

You now have:
- ✅ Supabase PostgreSQL database
- ✅ Prisma ORM for safe queries
- ✅ Working authentication
- ✅ Development server
- ✅ All documentation

**Next:** Start building your features!

Questions? Check:
1. Terminal logs (usually has the answer)
2. PRISMA_TROUBLESHOOTING.md
3. TECHNICAL_GUIDE.md
4. Supabase docs: supabase.com/docs

Happy coding! 🎉
