-- Add supabase_id column to users table
-- Migration: Add Supabase Auth integration support

ALTER TABLE "users" ADD COLUMN "supabase_id" TEXT;

-- Create unique index for supabase_id (allowing NULL values)
CREATE UNIQUE INDEX "users_supabase_id_key" ON "users"("supabase_id") WHERE "supabase_id" IS NOT NULL;
