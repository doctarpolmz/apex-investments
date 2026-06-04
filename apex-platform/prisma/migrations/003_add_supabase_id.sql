-- AddField supabaseId to users table
-- Migration: Add Supabase Auth integration support

ALTER TABLE "users" ADD COLUMN "supabaseId" TEXT;

-- Create unique index for supabaseId (allowing NULL values)
CREATE UNIQUE INDEX "users_supabaseId_key" ON "users"("supabaseId") WHERE "supabaseId" IS NOT NULL;
