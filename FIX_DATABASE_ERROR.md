# Fix for Database Column Mapping Error

## Problem
You got this error when running dev:
```
The column `users.passwordHash` does not exist in the current database.
```

## Root Cause
The Prisma schema had field names in **camelCase** (JavaScript naming) but the database has columns in **snake_case** (PostgreSQL naming). Prisma didn't know how to map them, so it looked for a `passwordHash` column that doesn't exist.

## Solution Applied
I've fixed the Prisma schema by adding `@map()` directives to map Prisma field names to actual database column names:

```prisma
// BEFORE (broken)
model User {
  fullName String
  roleId String
  lastLoginAt DateTime?
}

// AFTER (fixed)
model User {
  fullName String @map("full_name")
  roleId String @map("role_id")
  lastLoginAt DateTime? @map("last_login_at")
}
```

## Changes Made
1. Fixed Prisma schema file: `/src/prisma/schema.prisma`
   - Added `@map()` directives to all User model fields
   - Maps camelCase field names to snake_case database columns
   - Kept passwordHash field (it exists in DB, used by Supabase)

## What You Need to Do

### Step 1: Regenerate Prisma Client
```bash
npx prisma generate
```

This updates the Prisma Client to use the correct field mappings.

### Step 2: Restart Development Server
```bash
npm run dev
```

The app should now compile without the database column error.

## Verification
After restarting, try:
1. Visit http://localhost:3000
2. Go to /auth/login
3. Try logging in with your Supabase user
4. Check terminal - you should NOT see the "column does not exist" error

## Why This Happened
The original schema was written without considering the snake_case naming in the PostgreSQL database. Prisma needs to know the mapping between:
- Prisma field names (camelCase): `fullName`, `roleId`, `lastLoginAt`
- Database column names (snake_case): `full_name`, `role_id`, `last_login_at`

The `@map()` directive tells Prisma this mapping.

## About passwordHash
The database still has the `password_hash` column, but since you're using Supabase Auth, this field isn't actually used for authentication. Supabase Auth manages passwords securely on their servers. This field could be removed in a future migration if desired.

## If You Still Get Errors

### Error: "Unknown field 'X' on type 'User'"
This means there's a mismatch between the schema and code. Run:
```bash
npx prisma generate
```

### Error: "Migration pending"
Run:
```bash
npx prisma migrate deploy
```

### Can't Connect to Database
Check your `.env.local` file has the correct `DATABASE_URL` from Supabase.

## Database Column Reference
Here's what the User table should look like in your database:

```sql
users table columns:
- id (uuid)
- email (text)
- supabaseId (text) - NEW, for Supabase Auth
- password_hash (text) - Legacy, not used with Supabase Auth
- full_name (text)
- phone (text)
- avatar_url (text)
- role_id (uuid)
- member_id (uuid)
- is_active (boolean)
- is_verified (boolean)
- mfa_enabled (boolean)
- mfa_secret (text)
- last_login_at (timestamp)
- last_login_ip (text)
- device_fingerprint (text)
- created_at (timestamp)
- updated_at (timestamp)
```

## Learn More
- Prisma Field Mapping: https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference#map
- PostgreSQL Naming Conventions: https://www.postgresql.org/docs/current/sql-syntax.html
