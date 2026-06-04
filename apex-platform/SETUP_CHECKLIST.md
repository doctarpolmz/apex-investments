# Supabase Auth Implementation Checklist

Follow these steps to activate Supabase Auth for your Apex platform.

## Phase 1: Pre-Deployment Checks

- [ ] **Verify environment variables** in `.env.local`
  ```bash
  grep NEXT_PUBLIC_SUPABASE_URL .env.local  # Should not be empty
  grep NEXT_PUBLIC_SUPABASE_ANON_KEY .env.local  # Should not be empty
  grep JWT_SECRET .env.local  # Should not be empty
  ```

- [ ] **Confirm Supabase project exists**
  - Go to https://app.supabase.com
  - Select your project
  - Note: Project URL and keys in Settings → API

- [ ] **Database migration applied**
  ```bash
  npm run db:push  # Updates schema with supabaseId field
  ```

- [ ] **Check dependencies installed**
  ```bash
  npm list @supabase/supabase-js
  npm list jsonwebtoken  # Should be ^9.0.0+
  ```

## Phase 2: Create Test Users

In Supabase Dashboard:

- [ ] **Authentication → Users**
- [ ] **Click "Add user"** button
- [ ] Create 3 test users:

  **User 1 — Admin/Chairperson**
  - Email: `chairperson@apex.local`
  - Password: `testpass123!@`
  - Auto-confirm: ✓ (toggle at bottom)
  - Create

  **User 2 — Treasurer**
  - Email: `treasurer@apex.local`
  - Password: `testpass123!@`
  - Auto-confirm: ✓
  - Create

  **User 3 — Member**
  - Email: `member@apex.local`
  - Password: `testpass123!@`
  - Auto-confirm: ✓
  - Create

- [ ] **Verify users appear** in Authentication → Users list

## Phase 3: Database Validation

- [ ] **Open Prisma Studio**
  ```bash
  npm run db:studio
  ```
  - Opens http://localhost:5555
  - Browse `roles` table → verify `ACTIVE_MEMBER` role exists
  - If missing, add role with `name: ACTIVE_MEMBER`

- [ ] **Check users table schema**
  - In Prisma Studio, click `users` table
  - Verify columns: `id`, `email`, `supabaseId`, `roleId`
  - If `supabaseId` missing, run `npm run db:push` again

## Phase 4: Startup & First Login

- [ ] **Clear build cache**
  ```bash
  rm -rf .next
  ```

- [ ] **Start dev server**
  ```bash
  npm run dev
  ```
  - Wait for "ready — started server on 0.0.0.0:3000"

- [ ] **Open login page**
  - URL: http://localhost:3000/auth/login
  - Should see "Welcome back" with Supabase status

- [ ] **Check browser console** (F12 → Console tab)
  - Should see: `✅ Supabase client initialized`
  - If not, .env.local variables not loaded

## Phase 5: Test Login Flow

- [ ] **Attempt login with test user**
  - Email: `chairperson@apex.local`
  - Password: `testpass123!@`
  - Click "Sign In"

- [ ] **Monitor console for success indicators**
  ```
  ✅ Supabase client initialized
  🔐 Attempting Supabase Auth login for: chairperson@apex.local
  ✅ Supabase Auth success, syncing user...
  🔄 Syncing Supabase user: chairperson@apex.local
  ✅ User synced successfully
  ✅ Login successful
  ```

- [ ] **Verify redirect to dashboard**
  - Should land on http://localhost:3000/dashboard
  - User profile visible in top-right corner

- [ ] **Check database sync**
  ```bash
  npm run db:studio
  # Click 'users' table
  # Should see new row with chairperson@apex.local
  # supabaseId field should be populated
  ```

## Phase 6: Test Error Handling

- [ ] **Wrong password**
  - Email: `chairperson@apex.local`
  - Password: `wrongpassword`
  - Expected: "Invalid email or password" error message
  - Console: `❌ Supabase Auth error: Invalid login credentials`

- [ ] **Non-existent email**
  - Email: `nobody@example.com`
  - Password: `testpass123!@`
  - Expected: "Invalid email or password" error message
  - Console: `❌ Supabase Auth error: Invalid login credentials`

- [ ] **Empty fields**
  - Leave email/password blank
  - Try submit
  - Expected: HTML5 validation (required fields)

## Phase 7: Multi-User Testing

- [ ] **Test all 3 users**
  - Log in as `treasurer@apex.local` → verify dashboard works
  - Log out (settings menu)
  - Log in as `member@apex.local` → verify dashboard works

- [ ] **Check user table after each login**
  ```bash
  npm run db:studio
  # users table should show 3 rows:
  # - chairperson@apex.local (supabaseId filled)
  # - treasurer@apex.local (supabaseId filled)
  # - member@apex.local (supabaseId filled)
  ```

## Phase 8: Production Readiness

- [ ] **Remove debug info from login page** (optional)
  - Comment out the green status bar if deploying

- [ ] **Set proper role assignments**
  - Create new users in Supabase
  - After first login, manually assign roles in database:
    ```bash
    npm run db:studio
    # Edit user row → change roleId to desired role
    # Available roles: SUPER_ADMIN, CHAIRPERSON, TREASURER, AUDITOR, ACTIVE_MEMBER, etc.
    ```

- [ ] **Test forgot password flow**
  - Incomplete but scaffolding in place
  - Extend using `supabase.auth.resetPasswordForEmail()`

- [ ] **Enable MFA** (optional future enhancement)
  - Store MFA secret in `User.mfaSecret`
  - Validate in sync endpoint after Supabase Auth

## Phase 9: Backup & Documentation

- [ ] **Export user list** (for records)
  ```bash
  npm run db:studio
  # users table → download CSV
  ```

- [ ] **Document custom users** created for testing
  - Keep list of test account emails/passwords (secure storage)
  - These are for development only

- [ ] **Remove test users before production**
  - Supabase Dashboard → Authentication → Users
  - Delete temporary test accounts

## Troubleshooting Quick Guide

### Issue: Login page shows red error immediately
**Check:** 
- `.env.local` has Supabase URL/keys
- Run `npm run dev` again (may need reload)
- Browser console (F12) for exact error

### Issue: Can log in but no dashboard access
**Check:**
- Run `npm run db:studio` 
- Verify user was created in `users` table
- Verify `roleId` is set to valid role ID

### Issue: "Missing Supabase environment variables" error
**Fix:**
- Copy all 4 keys from Supabase dashboard
- Paste into `.env.local`
- Stop and restart dev server (`npm run dev`)

### Issue: Database connection fails
**Fix:**
```bash
# Verify DATABASE_URL
grep DATABASE_URL .env.local

# Test connection
npm run db:studio  # Should open without error
```

## Next Steps After Completion

1. **Implement password reset**
   - Extend forgot-password page
   - Use `supabase.auth.resetPasswordForEmail()`

2. **Add user registration/signup**
   - Create signup page
   - Validate email confirmation

3. **Implement MFA/2FA**
   - Store TOTP secret in database
   - Validate token before user sync

4. **Set up role-based permissions**
   - Admin dashboard to assign roles
   - Automatic role detection from email domain (optional)

5. **Deploy to Netlify**
   - Add Supabase keys to Netlify environment
   - Test on staging domain

---

**Status:** ✅ Ready for Testing  
**Last Updated:** 2026-06-03  
**Maintainer:** Apex Tech Team
