# Supabase Auth Fix — Setup & Testing Guide

## What Was Fixed

### Issues Resolved
1. **No Supabase Auth integration** — App now uses `supabase.auth.signInWithPassword()` instead of custom JWT-only login
2. **Silent failures** — Added comprehensive error logging (check browser console)
3. **Demo mode bypass** — Removed demo mode toggle; all login must use real Supabase Auth
4. **Missing user sync** — Supabase Auth users auto-sync to app database on first login
5. **Environment validation** — Errors thrown if Supabase credentials missing (no silent fallback)

## Architecture Change

### Old Flow (Broken)
```
Login Form → /api/auth/login (Prisma + Bcrypt only) → JWT Token
                          ↑
                  No Supabase Auth involved
```

### New Flow (Fixed)
```
Login Form → signInWithSupabaseAuth() 
    ↓
    ├─ supabase.auth.signInWithPassword()  ← Supabase Auth service
    ├─ /api/auth/sync-supabase-user       ← Creates/updates user in app DB
    └─ Returns app token + user profile
```

## Setup Steps

### 1. Verify Environment Variables

Ensure your `.env.local` has these (from your Supabase dashboard):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
JWT_SECRET=bRMPzUB...
```

**Check if set correctly:**
```bash
# In apex-platform folder
grep "NEXT_PUBLIC_SUPABASE_URL" .env.local
grep "NEXT_PUBLIC_SUPABASE_ANON_KEY" .env.local
```

If missing, copy from Supabase dashboard:
- Dashboard → Project Settings → API
- Copy `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- Copy `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Copy `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Create Test User in Supabase Auth

In Supabase dashboard:
1. Open **Authentication → Users**
2. Click **"Add user"** (top right)
3. Enter:
   - **Email:** test@example.com
   - **Password:** testpassword123
   - Confirm password
4. Click **"Create user"**

### 3. Verify User Sync

After first successful login:
- Check **Database → users table** (should have new row with email)
- Check **browser console** (should see green checkmark logs)

### 4. Run the App

```bash
cd apex-platform
npm run dev
# Open http://localhost:3000/auth/login
```

### 5. Test Login

Try:
- **Email:** test@example.com
- **Password:** testpassword123

Expected result:
- ✅ Logs show "✅ Supabase Auth success"
- ✅ Redirects to `/dashboard`
- ❌ **If fails:** Check browser console for detailed error

## Debugging

### Enable Detailed Logging

Open browser **DevTools → Console** before login.

**Expected success sequence:**
```
✅ Supabase client initialized (xxxxx...)
🔐 Attempting Supabase Auth login for: test@example.com
✅ Supabase Auth success, syncing user...
🔄 Syncing Supabase user: test@example.com
✅ User found, updating last login: test@example.com
✅ Sync complete, returning user profile
✅ Login successful: {id: "...", email: "test@example.com"}
```

### Common Error Messages & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Invalid login credentials` | Wrong email/password | Check email exists in Supabase Auth, verify password |
| `Email not confirmed` | User not verified | In Supabase, edit user → mark as confirmed |
| `No account found` | Email not in Supabase | Create user in Supabase Authentication → Users |
| `Missing Supabase environment variables` | `.env.local` incomplete | Copy credentials from Supabase dashboard |
| `[object Object]` error | JSON parsing issue | Check API route, ensure Prisma running |
| `500 Internal Server error` | Server error | Check API route logs, check Prisma connection |

### Check Supabase Connection

```bash
cd apex-platform

# Run Prisma Studio to test DB connection
npm run db:studio

# Should open Prisma UI at http://localhost:5555
# You should be able to browse tables without errors
```

### Test Locally

```bash
cd apex-platform

# Clear auth state
rm -r .next  # Clean build cache

# Start dev server
npm run dev

# In another terminal, check logs
npm run db:studio  # Verify database accessible
```

## Reverse Changes (Emergency Fallback)

If you need to temporarily revert to custom JWT:

```typescript
// In src/app/auth/login/page.tsx, change:
import { signInWithSupabaseAuth } from '@/lib/auth/supabase-auth';

// To:
import { signIn, demoSignIn } from '@/lib/auth';

// Then use old signIn() function instead
```

But **this is NOT recommended** — fix root cause instead.

## What You Can Now Do

✅ **Real Supabase Auth users work** (no more "demo mode only")  
✅ **Error messages are explicit** (no silent failures)  
✅ **Console logs guide debugging** (grep console for ✅, ❌, 🔐, 🔄)  
✅ **User sync is automatic** (first login creates app user)  
✅ **MFA/2FA support ready** (extend sync endpoint for MFA validation)  

## Next Steps

1. **Create more test users** in Supabase Auth
2. **Test failed login scenarios** (wrong password, nonexistent email, etc.)
3. **Implement forgot-password flow** using `supabase.auth.resetPasswordForEmail()`
4. **Add MFA** by validating OTP in the sync endpoint
5. **Monitor logs** in Supabase dashboard → Logs for auth events

## Support

**Still seeing errors?**

Check:
1. Browser console (`F12 → Console`)
2. Network tab (`F12 → Network`) for API responses
3. `.env.local` has all 4 Supabase keys
4. Supabase user exists in Authentication → Users
5. Database is accessible (`npm run db:studio`)
