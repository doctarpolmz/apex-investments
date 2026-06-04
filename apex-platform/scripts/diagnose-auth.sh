#!/bin/bash
# Quick diagnostic script for Supabase Auth issues
# Run from apex-platform directory: bash scripts/diagnose-auth.sh

echo "================================"
echo "APEX — Supabase Auth Diagnostics"
echo "================================"
echo ""

# Check environment variables
echo "1️⃣  Environment Variables"
echo "------------------------"

if grep -q "NEXT_PUBLIC_SUPABASE_URL" .env.local; then
  echo "✅ NEXT_PUBLIC_SUPABASE_URL is set"
else
  echo "❌ NEXT_PUBLIC_SUPABASE_URL is missing"
fi

if grep -q "NEXT_PUBLIC_SUPABASE_ANON_KEY" .env.local; then
  echo "✅ NEXT_PUBLIC_SUPABASE_ANON_KEY is set"
else
  echo "❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is missing"
fi

if grep -q "SUPABASE_SERVICE_ROLE_KEY" .env.local; then
  echo "✅ SUPABASE_SERVICE_ROLE_KEY is set"
else
  echo "❌ SUPABASE_SERVICE_ROLE_KEY is missing"
fi

if grep -q "JWT_SECRET" .env.local; then
  echo "✅ JWT_SECRET is set"
else
  echo "❌ JWT_SECRET is missing"
fi

echo ""
echo "2️⃣  Database Connection"
echo "------------------------"

# Check if Prisma can connect
echo "Testing Prisma database connection..."
npx prisma db execute --stdin <<EOF 2>&1 | head -5
SELECT 1;
EOF

if [ $? -eq 0 ]; then
  echo "✅ Database connection successful"
else
  echo "❌ Database connection failed — check DATABASE_URL in .env.local"
fi

echo ""
echo "3️⃣  User Database Schema"
echo "------------------------"

# Check if users table exists
npx prisma db execute --stdin <<EOF 2>&1 | grep -q "supabaseId"
SELECT column_name FROM information_schema.columns WHERE table_name='users';
EOF

if [ $? -eq 0 ]; then
  echo "✅ supabaseId field exists in users table"
else
  echo "⚠️  supabaseId field not found — run: npm run db:push"
fi

echo ""
echo "4️⃣  File Structure"
echo "------------------------"

if [ -f "src/lib/auth/supabase-auth.ts" ]; then
  echo "✅ src/lib/auth/supabase-auth.ts exists"
else
  echo "❌ src/lib/auth/supabase-auth.ts missing"
fi

if [ -f "src/app/api/auth/sync-supabase-user/route.ts" ]; then
  echo "✅ src/app/api/auth/sync-supabase-user/route.ts exists"
else
  echo "❌ src/app/api/auth/sync-supabase-user/route.ts missing"
fi

echo ""
echo "5️⃣  npm Dependencies"
echo "------------------------"

if grep -q "@supabase/supabase-js" package.json; then
  echo "✅ @supabase/supabase-js is installed"
else
  echo "❌ @supabase/supabase-js is missing — run: npm install @supabase/supabase-js"
fi

echo ""
echo "================================"
echo "Diagnostics Complete"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Fix any ❌ issues listed above"
echo "2. Run: npm run dev"
echo "3. Open http://localhost:3000/auth/login"
echo "4. Check browser console (F12) for detailed logs"
echo ""
