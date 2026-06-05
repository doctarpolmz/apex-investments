# Visual Setup Guide - Fix Database Connection Error

## 🚨 Your Problem
```
Error: P1001: Can't reach database server at `aws-0-eu-west-1.pooler.supabase.com:6543`
```

**Reason:** You don't have a `.env.local` file with database credentials.

---

## ✅ Solution: 5 Simple Steps

### STEP 1: Open Supabase Dashboard

Go to: **https://app.supabase.com**

![Step 1](https://via.placeholder.com/400x200?text=Visit+Supabase+Dashboard)

- Log in with your account
- Select your project (apex-investments)

---

### STEP 2: Get Your Database Password

In Supabase:
1. Click **Settings** (gear icon, bottom left)
2. Click **Database**
3. Look for "Connection string" or "Database password"
4. **Copy the password** (or reset it if you forgot)

```
Example password: 7x9mK#pQ2wL8vR5nT!
(keep it secret!)
```

---

### STEP 3: Get Your Connection Details

In Supabase, click **Connect** button:
- Copy the entire connection string that looks like:

```
postgresql://postgres:PASSWORD@aws-0-eu-west-1.pooler.supabase.com:6543/postgres
```

---

### STEP 4: Create `.env.local` File

In VS Code:

1. Open your `apex-platform` folder
2. Right-click in the file explorer
3. Select **New File**
4. Name it: `.env.local` (with the dot!)

---

### STEP 5: Fill in the File

Copy this into your `.env.local` file:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require"

NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_ANON_KEY"

NODE_ENV="development"
```

**Replace:**
- `YOUR_PASSWORD` → actual password from Step 2
- `YOUR_PROJECT_ID` → your Supabase project ID
- `YOUR_ANON_KEY` → your Supabase anon key

---

## 🔍 Finding Your Supabase Credentials

### Location 1: Database Password
```
Supabase Dashboard
  → Your Project
    → Settings (gear icon)
      → Database
        → Connection String (or Password field)
```

### Location 2: Project ID & Anon Key
```
Supabase Dashboard
  → Your Project
    → Settings (gear icon)
      → API
        → Project URL: https://YOUR_PROJECT_ID.supabase.co
        → Project API keys → anon (public)
```

---

## 📝 Example `.env.local` (With Real Values)

```env
DATABASE_URL="postgresql://postgres:mySecurePassword123@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require"

NEXT_PUBLIC_SUPABASE_URL="https://abcdefghijk.supabase.co"

NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTc3MDAwMDAwMH0="

NODE_ENV="development"
```

---

## 🧪 Test Your Connection

After creating `.env.local`, open terminal and run:

```bash
cd apex-platform
npx prisma db pull
```

**If it works:**
```
✓ Introspected 15 models
```

**If it fails:**
```
Error: P1001: Can't reach database server
```
→ Check your password is correct!

---

## 🚀 Next Commands to Run

Once connection works:

```bash
# 1. Run migrations (create tables)
npx prisma migrate deploy

# 2. Seed database (create default roles)
npx prisma db seed

# 3. Start development server
npm run dev
```

---

## ⚠️ Common Mistakes

| Mistake | Wrong | Correct |
|---------|-------|---------|
| Password brackets | `:[mypass]@` | `:mypass@` |
| Missing SSL | No `?sslmode=require` | Add `?sslmode=require` |
| Wrong port | `:5432` | `:6543` (pooler) |
| Missing file | No `.env.local` | Create `.env.local` |
| Wrong key | Service role key | **Anon key** |

---

## 🎯 Checklist

- [ ] `.env.local` file created in `apex-platform` folder
- [ ] DATABASE_URL has password (not `[YOUR_PASSWORD]`)
- [ ] DATABASE_URL ends with `?sslmode=require`
- [ ] NEXT_PUBLIC_SUPABASE_URL is correct
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY is correct
- [ ] Ran `npx prisma db pull` successfully
- [ ] Ran `npx prisma migrate deploy` successfully
- [ ] Ran `npx prisma db seed` successfully
- [ ] `npm run dev` works without errors

---

## Need Help?

If you're still getting errors:

1. **Check password:** Try resetting database password in Supabase
2. **Check internet:** Verify you can reach Supabase (not behind firewall)
3. **Check credentials:** Copy-paste from Supabase UI again
4. **Ask for help:** Show the exact error message + your DATABASE_URL (without password)

---

**You're ready! Follow the steps and your database will connect! 🎉**
