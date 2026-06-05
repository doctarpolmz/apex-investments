# Database Connection Error - Step-by-Step Fix

## Error You're Getting
```
Error: P1001: Can't reach database server at `aws-0-eu-west-1.pooler.supabase.com:6543`
```

This means Prisma cannot connect to your Supabase database. The most common reason: **missing or incomplete `.env.local` file**.

---

## Step 1: Get Your Supabase Credentials

You need to get the connection string from your Supabase project.

### How to Get It:

1. **Go to Supabase Dashboard**: https://app.supabase.com
2. **Select Your Project** (apex-investments or similar)
3. **Click "Connect"** button (top right)
4. **Select "URI"** from the dropdown
5. **Copy the connection string** that looks like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@aws-0-eu-west-1.pooler.supabase.com:6543/postgres
   ```

**IMPORTANT:** This connection string contains:
- `postgres` - database user (always "postgres" for Supabase)
- `[YOUR-PASSWORD]` - your database password (NOT your user password!)
- `aws-0-eu-west-1.pooler.supabase.com:6543` - your database host
- `postgres` - database name (always "postgres" for Supabase)

---

## Step 2: Create `.env.local` File

Create a new file called `.env.local` in your project root directory.

**File Location:**
```
G:\apex-investment-syndicate-platform-FINAL\apex-investments\apex-platform\.env.local
```

### Step 2a: Open Your Project in Text Editor

Open VS Code and navigate to the `apex-platform` folder.

### Step 2b: Create the File

1. Right-click in the file explorer (left sidebar)
2. Select "New File"
3. Name it `.env.local` (exactly with the dot at the start)

### Step 2c: Add Content

Copy and paste this into `.env.local`:

```env
# Supabase PostgreSQL Connection
# Get the connection string from: https://app.supabase.com → Your Project → Connect → URI
DATABASE_URL="postgresql://postgres:YOUR_DATABASE_PASSWORD@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require"

# Supabase Auth Configuration
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_ANON_KEY"

# Node Environment
NODE_ENV="development"
```

---

## Step 3: Get Your Exact Credentials

### 3a: Database Password

1. Go to: https://app.supabase.com
2. Select your project
3. Click **Settings** (gear icon, bottom left)
4. Click **Database**
5. Under "Connection Info", you'll see the password (or reset it)
6. Copy the password

### 3b: Project ID & Anon Key

1. Go to: https://app.supabase.com
2. Select your project
3. Click **Settings** (gear icon, bottom left)
4. Click **API**
5. Copy the **Project URL** (extract the PROJECT_ID from it)
   - URL looks like: `https://YOUR_PROJECT_ID.supabase.co`
6. Copy the **Anon (public)** key under "Project API keys"

---

## Step 4: Replace Placeholders in `.env.local`

Your `.env.local` should look like this (with your actual values):

```env
# Example with made-up values (replace with yours)
DATABASE_URL="postgresql://postgres:abc123xyz789password@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require"

NEXT_PUBLIC_SUPABASE_URL="https://abcdefghijk.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

NODE_ENV="development"
```

**Important Notes:**
- Replace `YOUR_DATABASE_PASSWORD` with actual password (no brackets)
- Replace `YOUR_PROJECT_ID` with your Supabase project ID
- Replace `YOUR_ANON_KEY` with your Supabase anon key
- Keep the `?sslmode=require` at the end - this is required for Supabase
- Do NOT commit `.env.local` to Git (add to `.gitignore`)

---

## Step 5: Save and Test Connection

1. **Save the file** (Ctrl+S)
2. **Open terminal** in VS Code (Terminal → New Terminal)
3. **Navigate to your project**:
   ```bash
   cd apex-platform
   ```
4. **Test the connection**:
   ```bash
   npx prisma db pull
   ```

**Expected output:**
- If successful: `Introspected 15 models`
- If failed: You'll see another P1001 error (repeat steps 1-4)

---

## Step 6: Run Migrations

Once the connection works:

```bash
npx prisma migrate deploy
```

**Expected output:**
```
Datasource "db": PostgreSQL database "postgres", schema "public" at "aws-0-eu-west-1.pooler.supabase.com:6543"

1 migration found in prisma/migrations

Applying migration `001_initial_schema`
Migration `001_initial_schema` applied successfully
...
All migrations have been applied successfully
```

---

## Step 7: Seed the Database (Create Initial Roles)

```bash
npx prisma db seed
```

**Expected output:**
```
Running seed command: `node prisma/seed.ts`
✓ Seeded database with default roles
```

---

## Step 8: Start Development Server

```bash
npm run dev
```

**Expected output:**
```
> npm run dev

> next dev -p 3000

  ▲ Next.js 15.x.x
  - Local:        http://localhost:3000
  - Environments: .env.local
```

Visit `http://localhost:3000` - you should see the login page!

---

## Common Mistakes & Solutions

### Mistake 1: Wrong Password
**Error:** `FATAL: password authentication failed for user "postgres"`
**Fix:** Double-check your database password in Supabase Settings → Database

### Mistake 2: Missing `?sslmode=require`
**Error:** `SSL/TLS connection required`
**Fix:** Add `?sslmode=require` at the end of DATABASE_URL

### Mistake 3: Wrong Connection String Format
**Wrong:** `postgresql://postgres@aws-0-eu...` (missing password colon)
**Correct:** `postgresql://postgres:PASSWORD@aws-0-eu...`

### Mistake 4: Forgotten Brackets
**Wrong:** `postgresql://postgres:[YOUR_PASSWORD]@...`
**Correct:** `postgresql://postgres:actualPassword123@...` (remove brackets!)

### Mistake 5: Copied Wrong Key
**Wrong:** Using "Service Role Key" instead of "Anon Key"
**Fix:** Use the "Anon (public)" key, not "Service Role Key"

---

## Verification Checklist

Before running migrations, verify:

- [ ] `.env.local` file exists in `apex-platform` folder
- [ ] `DATABASE_URL` includes `?sslmode=require` at the end
- [ ] Database password is correct (test in Supabase)
- [ ] Project URL format is `https://XXXXX.supabase.co`
- [ ] Anon key is copied exactly (very long string)
- [ ] No curly braces or angle brackets in values
- [ ] No spaces after `=` sign

---

## Quick Reference: Connection String Parts

```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
         ↓      ↓         ↓      ↓    ↓        ↓
      postgres password  host  port postgres  ssl
```

For Supabase:
- USER: `postgres`
- PASSWORD: from Supabase Settings → Database
- HOST: `aws-0-eu-west-1.pooler.supabase.com`
- PORT: `6543` (pooler port, not 5432)
- DATABASE: `postgres`
- sslmode: `require`

---

## If Still Having Issues

1. Check if Supabase project is **active** (not paused/deleted)
2. Verify internet connection (try `ping supabase.com`)
3. Check firewall/VPN (some block database connections)
4. Try from different network (to rule out local network issue)
5. Reset database password in Supabase and try again

---

## Next Steps After Successful Connection

1. ✅ Run `npx prisma migrate deploy`
2. ✅ Run `npx prisma db seed`
3. ✅ Run `npm run dev`
4. ✅ Visit `http://localhost:3000`
5. ✅ Create test user in Supabase Auth (https://app.supabase.com → Auth → Users)
6. ✅ Test login on your app

You're all set!
