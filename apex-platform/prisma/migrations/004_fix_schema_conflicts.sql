-- Migration: Fix Schema Conflicts and Prepared Statement Issues

-- Add missing indexes that may have been skipped
CREATE INDEX IF NOT EXISTS idx_users_role_id ON users(role_id);
CREATE INDEX IF NOT EXISTS idx_users_member_id ON users(member_id);
CREATE INDEX IF NOT EXISTS idx_users_supabase_id ON users(supabase_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_members_sponsor_id ON members(sponsor_id);
CREATE INDEX IF NOT EXISTS idx_members_seconder_id ON members(seconder_id);
CREATE INDEX IF NOT EXISTS idx_contributions_member_id ON contributions(member_id);
CREATE INDEX IF NOT EXISTS idx_contributions_status ON contributions(status);
CREATE INDEX IF NOT EXISTS idx_penalties_member_id ON penalties(member_id);
CREATE INDEX IF NOT EXISTS idx_units_member_id ON units(member_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions("accountId");
CREATE INDEX IF NOT EXISTS idx_transactions_contribution_id ON transactions("contributionId");
CREATE INDEX IF NOT EXISTS idx_votes_election_id ON votes(election_id);
CREATE INDEX IF NOT EXISTS idx_votes_voter_id ON votes(voter_id);
CREATE INDEX IF NOT EXISTS idx_attendance_meeting_id ON attendance(meeting_id);
CREATE INDEX IF NOT EXISTS idx_attendance_member_id ON attendance(member_id);

-- Add missing columns if they don't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS supabase_id UUID UNIQUE;
ALTER TABLE members ADD COLUMN IF NOT EXISTS exit_date TIMESTAMP;
ALTER TABLE members ADD COLUMN IF NOT EXISTS exit_reason TEXT;

-- Clear any stale prepared statements
DISCARD PLANS;
