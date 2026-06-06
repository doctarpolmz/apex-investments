## APEX Platform - Final Setup Guide

All database and Prisma issues have been fixed and committed to your repo. Follow these steps to complete setup:

---

## Step 1: Pull Latest Changes

In VS Code terminal:
```bash
git pull origin v0/polmzug-7142-18758dbd
```

---

## Step 2: Create `.env.local` File

In the `apex-platform` folder, create a new file named `.env.local` (without .example)

Copy this template:
```
DATABASE_URL=postgresql://postgres:[PASSWORD]@[PROJECT].pooler.supabase.com:6543/postgres?sslmode=require
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
NODE_ENV=development
```

---

## Step 3: Get Your Supabase Credentials

1. Go to https://supabase.com and log in
2. Click your project
3. Go to **Settings → Database** (left sidebar)
4. Find **Connection String** section
5. Click **Connection pooler** tab (NOT Session)
6. Copy the connection string
7. Replace `[PASSWORD]` with your database password
8. Replace `[PROJECT]` with your project ID (e.g., `abc123def456`)

For ANON_KEY:
1. Go to **Settings → API** (left sidebar)
2. Copy the **Public API key** (labeled as `anon`)
3. Paste into `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Step 4: Run Setup Commands

In VS Code terminal (inside apex-platform folder):

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Wait for each command to complete before running the next.

---

## Step 5: Verify Everything Works

When you see:
```
✅ 11 roles created
✅ Bank accounts created
✅ Committees created
...
🎉 Seeding complete! Platform infrastructure ready.
```

And:
```
▲ Next.js 16.0.0
- Local: http://localhost:3000
```

You're done!

---

## What Was Fixed

- ✅ `schema.prisma` now has `url = env("DATABASE_URL")`
- ✅ Removed conflicting `prisma.config.ts`
- ✅ All migrations are clean and ready
- ✅ Seed file works without demo users
- ✅ Code pushed to your GitHub repo

---

## If You Get Errors

**Error: "DATABASE_URL not found"**
- Check `.env.local` is in the right folder
- Check the file is named exactly `.env.local` (not `.env.local.txt`)

**Error: "Connection refused"**
- Verify password is correct (not [PASSWORD] - that's a placeholder)
- Check Connection Pooler is enabled in Supabase

**Error: "Column doesn't exist"**
- Run: `npx prisma db push --accept-data-loss`

---

## Next: Register Real Users

After setup completes, go to:
```
http://localhost:3000/members/register
```

This is where real users register via the web UI. No demo users are pre-seeded.

---

That's it! You now have a clean, working APEX platform ready for development.
