# APEX Investments Platform - Complete Setup Instructions

## For Young Developers: What You Need to Know

This guide walks you through every step needed to get your APEX Investments Platform running with Supabase and Prisma.

### What This System Does

Your platform is a complete investment syndicate management system with:
- Member management
- Financial tracking
- Elections & voting
- Investment management
- Audit trails & compliance

### Technology Stack (Simple Explanation)

| Technology | What It Does | Why We Use It |
|------------|-----------|---------------|
| **Next.js** | Web framework | Builds fast, scalable web apps |
| **Supabase** | Database + Auth | Easy, affordable, open-source |
| **Prisma** | Database tool | Makes database queries safe and easy |
| **TypeScript** | Better JavaScript | Catches errors before runtime |
| **Tailwind CSS** | Styling | Quick, beautiful UI without writing CSS |

---

## Step-by-Step Setup

### Step 1: Get Your Supabase Credentials

1. Go to https://app.supabase.com
2. Log in or create an account
3. Create a new project (or use existing)
4. Wait for it to initialize (5-10 minutes)
5. Once ready, go to **Settings → Database**

6. **Copy your Connection String:**
   - Click "Connection pooler" (important!)
   - Copy the entire connection string
   - Example format:
     ```
     postgresql://postgres:abc123xyz@project-ref.pooler.supabase.com:6543/postgres
     ```

7. **Also get these from Settings → API:**
   - Project URL (e.g., `https://project-ref.supabase.co`)
   - Anon public key (long random string)

### Step 2: Configure Your Application

1. Open the project folder in VS Code
2. Find the file `.env.local` in the root directory (same level as `package.json`)

3. If `.env.local` doesn't exist, create it:
   - Right-click in explorer
   - Select "New File"
   - Name it `.env.local`

4. Open `.env.local` and paste:
   ```env
   # Replace YOUR_PASSWORD, YOUR_PROJECT, and YOUR_ANON_KEY with your actual values
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@YOUR_PROJECT.pooler.supabase.com:6543/postgres?sslmode=require"
   NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_ANON_KEY"
   BETTER_AUTH_SECRET="your-secret-key-here"
   BETTER_AUTH_URL="http://localhost:3000"
   NODE_ENV="development"
   NEXT_PUBLIC_API_URL="http://localhost:3000"
   ```

5. Replace the placeholders with actual values:
   - `YOUR_PASSWORD` → Database password from Supabase
   - `YOUR_PROJECT` → Project reference (e.g., `abcd1234efgh`)
   - `YOUR_ANON_KEY` → Anon key from API settings

**IMPORTANT:** Never share this file! It contains secrets!

### Step 3: Install Dependencies

Open terminal in VS Code and run:

```bash
npm install
```

This downloads all the packages your app needs. Takes 2-5 minutes.

### Step 4: Create Database Tables

Run migrations to create all tables:

```bash
npx prisma migrate deploy
```

This should complete without errors. You'll see messages like:
```
1 migration already applied
```

### Step 5: Seed Initial Data

Your database needs starter data (roles, permissions, etc.):

```bash
npx prisma db seed
```

This creates:
- User roles (ADMIN, CHAIRPERSON, TREASURER, etc.)
- Permissions for each role
- Default settings

### Step 6: Start the Application

```bash
npm run dev
```

You should see:
```
> Local:        http://localhost:3000
> Localhost:    http://localhost:3000
```

Open http://localhost:3000 in your browser!

### Step 7: Create a Test Account

1. In Supabase Dashboard: **Authentication → Users**
2. Click "Create New User"
3. Enter:
   - Email: `test@example.com`
   - Password: `TestPassword123!`
   - Auto-generate password: unchecked
4. Click "Create User"

5. Go back to your app and try logging in with these credentials

**Congratulations!** If login works, your setup is complete!

---

## Troubleshooting Quick Guide

### "Connection refused" Error

**Means:** Can't reach the database

**Fix:**
1. Check `.env.local` exists and has DATABASE_URL
2. Verify DATABASE_URL is exactly as copied from Supabase
3. Make sure you used "Connection pooler" (port 6543, not 5432)

### "SSL certificate error"

**Means:** Missing security setting

**Fix:** Make sure DATABASE_URL ends with `?sslmode=require`
```
...pooler.supabase.com:6543/postgres?sslmode=require
                                      ^^^^^^^^^^^^^^
```

### "Default role not found" when logging in

**Means:** Database seeding didn't work

**Fix:**
```bash
npx prisma db seed
```

### "relation 'public.users' does not exist"

**Means:** Tables weren't created

**Fix:**
```bash
npx prisma migrate deploy
```

### App starts but login fails

**Check these in order:**
1. Is dev server running? (Should see `ready - started server`)
2. Can you see Supabase dashboard?
3. Does test user exist in Supabase? (Auth → Users)
4. Check terminal for red error messages

### "Port 3000 already in use"

**Means:** Something else is using port 3000

**Fix:**
```bash
# Try different port
npm run dev -- -p 3001
```

Then go to http://localhost:3001

---

## Daily Development Workflow

### Starting Work

```bash
# 1. Navigate to project folder
cd /path/to/apex-platform

# 2. Start the development server
npm run dev

# 3. Open http://localhost:3000 in browser
```

### Making Database Changes

1. Edit `prisma/schema.prisma`
2. Save the file
3. Run:
   ```bash
   npx prisma migrate dev
   ```
4. Give it a name (e.g., "add_user_avatar")
5. Prisma creates and applies the migration

### Viewing Database Data

```bash
# Opens visual database browser at http://localhost:5555
npx prisma studio
```

Here you can:
- Browse all tables
- Add/edit/delete records
- Test queries
- Understand your data structure

### Checking for Errors

Open browser DevTools (F12) and check:
- Console tab - JavaScript errors
- Network tab - API call failures
- Check terminal for `[v0]` messages

---

## Important Files to Know

| File | Purpose |
|------|---------|
| `.env.local` | Configuration (DATABASE_URL, API keys) |
| `prisma/schema.prisma` | Database structure definition |
| `src/lib/prisma.ts` | How app connects to database |
| `src/app/api/auth/sync-supabase-user/route.ts` | Login sync logic |
| `src/hooks/useAuth.ts` | Authentication hook |
| `package.json` | Project dependencies & scripts |

### Don't Edit These (Unless You Know Why)

- `src/lib/auth/index.ts` - Core auth logic
- `prisma/migrations/` - Database migration history
- `node_modules/` - Downloaded packages

### Edit These Freely

- `src/app/` pages - UI screens
- `src/components/` - Reusable components
- `tailwind.config.js` - Styling configuration
- `prisma/schema.prisma` - Database design

---

## Learning Resources

### Understanding Prisma

Prisma makes database queries safe and easy:

```typescript
// Get a user
const user = await prisma.user.findUnique({
  where: { email: 'test@example.com' }
});

// Create a member
const member = await prisma.member.create({
  data: {
    fullName: 'John Doe',
    email: 'john@example.com',
    memberNumber: 'M001'
  }
});

// Update a user
await prisma.user.update({
  where: { id: 'user-id' },
  data: { fullName: 'New Name' }
});

// Get all members with their roles
const members = await prisma.member.findMany({
  include: { user: { include: { role: true } } }
});
```

### Understanding the Auth Flow

1. User logs in with email/password
2. Supabase Auth validates credentials
3. App calls `/api/auth/sync-supabase-user`
4. Backend creates/updates user in database
5. Frontend stores token for future requests

### Useful Commands

```bash
# View database in browser
npx prisma studio

# Check schema for errors
npx prisma validate

# See all migrations
npx prisma migrate status

# Create new migration
npx prisma migrate dev --name migration_name

# Reset database (⚠️ deletes all data!)
npx prisma migrate reset

# Generate/update Prisma Client
npx prisma generate

# Check TypeScript for errors
npx tsc --noEmit
```

---

## Security Best Practices

### Protect Your Secrets

- **Never** commit `.env.local` to Git
- **Never** share DATABASE_URL or API keys
- **Never** expose secrets in browser (only NEXT_PUBLIC_* variables are safe)

### Database Security

- Supabase uses SSL encryption by default (`?sslmode=require`)
- Use Row Level Security (RLS) to control data access
- Create separate Supabase roles for different permissions

### Authentication Security

- Passwords are hashed in Supabase
- Tokens expire automatically
- Always use HTTPS in production

---

## Deployment (When Ready)

When you're ready to deploy to production:

1. Push code to GitHub
2. Connect GitHub to Vercel
3. Add `.env.local` variables to Vercel project settings
4. Deploy!

Vercel will:
- Run `npm install`
- Run `npm run build`
- Run any migrations automatically
- Start the app

---

## Common Questions

**Q: Where does my data live?**
A: In Supabase's PostgreSQL database (hosted in the cloud)

**Q: Is my password stored securely?**
A: Yes! Supabase never stores plain passwords. They're hashed.

**Q: Can I see the actual SQL?**
A: Yes! Open Prisma Studio (`npx prisma studio`)

**Q: What if I mess up the database?**
A: In development, just run `npx prisma migrate reset` to start fresh

**Q: Can I use a different database?**
A: Yes, but you'd need to change `datasource db` in schema.prisma

**Q: How many users can the database handle?**
A: Supabase free tier: 500MB storage, plenty for testing. Paid plans scale to millions.

---

## Next Steps

1. ✅ Complete the setup above
2. Read **PRISMA_SUPABASE_SETUP.md** for technical details
3. Read **TECHNICAL_GUIDE.md** to understand the full system
4. Explore the codebase - start with `src/app/` pages
5. Make your first change - edit something in the UI and see it update
6. Try making a database change - add a field to the schema

---

## Help Resources

If you get stuck:

1. **Check the error message** - It usually tells you what's wrong
2. **Read PRISMA_TROUBLESHOOTING.md** - Has solutions for common issues
3. **Use Prisma Studio** - See what's in your database
4. **Check terminal logs** - Look for messages with `[v0]` prefix
5. **Enable query logging** - See exactly what SQL is running

Good luck! You're building something awesome! 🚀
