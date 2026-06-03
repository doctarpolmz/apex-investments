-- ============================================================
-- APEX INVESTMENT SYNDICATE PLATFORM
-- Supabase PostgreSQL Initial Migration
-- Run this in Supabase SQL Editor to initialize the database
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Roles ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  level INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO roles (name, description, level) VALUES
  ('SUPER_ADMIN', 'Full system access', 100),
  ('CHAIRPERSON', 'Executive head', 90),
  ('VICE_CHAIRPERSON', 'Deputy chair', 85),
  ('SECRETARY', 'Records and communications', 80),
  ('ASSISTANT_SECRETARY', 'Secretary support', 75),
  ('TREASURER', 'Financial management', 80),
  ('INVESTMENT_OFFICER', 'Investment management', 75),
  ('COMPLIANCE_OFFICER', 'Ethics and compliance', 75),
  ('AUDITOR', 'Financial audit', 70),
  ('COMMITTEE_MEMBER', 'Committee participation', 60),
  ('PROBATIONARY_MEMBER', 'Probationary member', 30),
  ('ACTIVE_MEMBER', 'Full member', 40),
  ('VIEWER', 'Read-only observer', 10)
ON CONFLICT (name) DO NOTHING;

-- ── Users ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  role_id UUID REFERENCES roles(id),
  member_id UUID,
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  mfa_enabled BOOLEAN DEFAULT FALSE,
  mfa_secret TEXT,
  last_login_at TIMESTAMPTZ,
  last_login_ip TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Members ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_number TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  whatsapp TEXT,
  date_of_birth DATE,
  nationality TEXT DEFAULT 'Ugandan',
  nin TEXT,
  tin TEXT,
  passport_number TEXT,
  occupation TEXT,
  employer TEXT,
  address TEXT,
  district TEXT,
  lc1_area TEXT,
  member_category TEXT DEFAULT 'ACTIVE',
  status TEXT DEFAULT 'PROBATIONARY',
  join_date DATE DEFAULT CURRENT_DATE,
  probation_end_date DATE,
  good_standing BOOLEAN DEFAULT FALSE,
  voting_rights_active BOOLEAN DEFAULT FALSE,
  can_hold_office BOOLEAN DEFAULT FALSE,
  sponsor_id UUID REFERENCES members(id),
  seconder_id UUID REFERENCES members(id),
  notes TEXT,
  exit_date DATE,
  exit_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_members_status ON members(status);
CREATE INDEX idx_members_member_number ON members(member_number);
CREATE INDEX idx_members_email ON members(email);

-- ── Member KYC ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS member_kyc (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID UNIQUE REFERENCES members(id) ON DELETE CASCADE,
  nin_document_url TEXT,
  passport_url TEXT,
  tin_document_url TEXT,
  lc1_letter_url TEXT,
  photo_url TEXT,
  signed_agreement_url TEXT,
  constitution_ack_url TEXT,
  kyc_form_url TEXT,
  kyc_status TEXT DEFAULT 'PENDING',
  verified_by UUID,
  verified_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Committees ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS committees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  mandate_start DATE,
  mandate_end DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS committee_memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  committee_id UUID REFERENCES committees(id),
  member_id UUID REFERENCES members(id),
  position TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  start_date DATE DEFAULT CURRENT_DATE,
  end_date DATE
);

-- ── Meetings ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS meetings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT DEFAULT 'SCHEDULED',
  scheduled_date TIMESTAMPTZ NOT NULL,
  actual_start_time TIMESTAMPTZ,
  actual_end_time TIMESTAMPTZ,
  venue TEXT,
  virtual_link TEXT,
  is_hybrid BOOLEAN DEFAULT FALSE,
  committee_id UUID REFERENCES committees(id),
  minutes_url TEXT,
  minutes_content TEXT,
  quorum_achieved BOOLEAN,
  quorum_count INTEGER,
  quorum_percent FLOAT,
  notice_url TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agendas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID REFERENCES meetings(id) ON DELETE CASCADE,
  "order" INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  presenter TEXT,
  duration INTEGER,
  status TEXT DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID REFERENCES meetings(id),
  member_id UUID REFERENCES members(id),
  status TEXT DEFAULT 'PRESENT',
  join_time TIMESTAMPTZ,
  leave_time TIMESTAMPTZ,
  is_proxy BOOLEAN DEFAULT FALSE,
  proxy_for UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(meeting_id, member_id)
);

CREATE TABLE IF NOT EXISTS resolutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  status TEXT DEFAULT 'DRAFT',
  meeting_id UUID REFERENCES meetings(id),
  proposed_by UUID,
  seconded_by UUID,
  votes_for INTEGER DEFAULT 0,
  votes_against INTEGER DEFAULT 0,
  votes_abstain INTEGER DEFAULT 0,
  result TEXT,
  effective_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Elections ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS elections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT DEFAULT 'DRAFT',
  meeting_id UUID REFERENCES meetings(id),
  description TEXT,
  nomination_start TIMESTAMPTZ,
  nomination_end TIMESTAMPTZ,
  voting_start TIMESTAMPTZ,
  voting_end TIMESTAMPTZ,
  voting_method TEXT DEFAULT 'SECRET_BALLOT',
  quorum_required FLOAT,
  is_anonymous BOOLEAN DEFAULT TRUE,
  allow_proxy BOOLEAN DEFAULT FALSE,
  electoral_officer UUID,
  observer_ids UUID[],
  total_votes_cast INTEGER DEFAULT 0,
  quorum_met BOOLEAN,
  result TEXT,
  tie_break_used BOOLEAN DEFAULT FALSE,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS election_positions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  election_id UUID REFERENCES elections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  max_winners INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  election_id UUID REFERENCES elections(id),
  position_id UUID REFERENCES election_positions(id),
  member_id UUID REFERENCES members(id),
  nominator_id UUID REFERENCES members(id),
  manifesto TEXT,
  manifesto_url TEXT,
  photo_url TEXT,
  status TEXT DEFAULT 'PENDING',
  votes_received INTEGER DEFAULT 0,
  is_winner BOOLEAN DEFAULT FALSE,
  rank INTEGER,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID,
  rejection_reason TEXT
);

CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  election_id UUID REFERENCES elections(id),
  position_id UUID REFERENCES election_positions(id),
  voter_id UUID REFERENCES users(id),
  candidate_id UUID REFERENCES candidates(id),
  choice TEXT,
  voting_weight FLOAT DEFAULT 1.0,
  is_proxy BOOLEAN DEFAULT FALSE,
  proxy_for UUID,
  encrypted_ballot TEXT,
  ip_address TEXT,
  device_info TEXT,
  casted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(election_id, position_id, voter_id)
);

-- ── Finance ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bank_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  branch TEXT,
  currency TEXT DEFAULT 'UGX',
  is_active BOOLEAN DEFAULT TRUE,
  is_primary BOOLEAN DEFAULT FALSE,
  balance DECIMAL(15,2) DEFAULT 0,
  last_sync_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID REFERENCES members(id),
  type TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency TEXT DEFAULT 'UGX',
  period TEXT,
  payment_date DATE,
  due_date DATE,
  status TEXT DEFAULT 'PENDING',
  payment_method TEXT,
  reference TEXT,
  bank_ref TEXT,
  receipt_url TEXT,
  notes TEXT,
  verified_by UUID,
  verified_at TIMESTAMPTZ,
  units_allocated FLOAT,
  unit_value_at_time DECIMAL(15,4),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contributions_member_id ON contributions(member_id);
CREATE INDEX idx_contributions_period ON contributions(period);
CREATE INDEX idx_contributions_status ON contributions(status);

CREATE TABLE IF NOT EXISTS penalties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID REFERENCES members(id),
  type TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency TEXT DEFAULT 'UGX',
  reason TEXT NOT NULL,
  period TEXT,
  status TEXT DEFAULT 'OUTSTANDING',
  paid_at TIMESTAMPTZ,
  paid_amount DECIMAL(15,2),
  waived_by UUID,
  waived_at TIMESTAMPTZ,
  waive_reason TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL,
  category TEXT,
  description TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency TEXT DEFAULT 'UGX',
  direction TEXT NOT NULL,
  account_id UUID REFERENCES bank_accounts(id),
  contribution_id UUID REFERENCES contributions(id),
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  status TEXT DEFAULT 'PENDING',
  balance_before DECIMAL(15,2),
  balance_after DECIMAL(15,2),
  receipt_url TEXT,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nav_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  record_date DATE NOT NULL,
  quarter TEXT NOT NULL,
  total_bank_balance DECIMAL(15,2) NOT NULL,
  sovereign_bond_value DECIMAL(15,2) DEFAULT 0,
  property_value DECIMAL(15,2) DEFAULT 0,
  other_asset_value DECIMAL(15,2) DEFAULT 0,
  total_liabilities DECIMAL(15,2) DEFAULT 0,
  total_nav DECIMAL(15,2) NOT NULL,
  total_units_issued FLOAT NOT NULL,
  unit_value DECIMAL(15,4) NOT NULL,
  calculated_by UUID,
  reviewed_by UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID UNIQUE REFERENCES members(id),
  units FLOAT DEFAULT 0,
  acquisition_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dividends (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  financial_year INTEGER NOT NULL,
  declared_date DATE NOT NULL,
  total_net_profit DECIMAL(15,2) NOT NULL,
  reinvest_amount DECIMAL(15,2) NOT NULL,
  distributed_amount DECIMAL(15,2) NOT NULL,
  per_unit_amount DECIMAL(15,4) NOT NULL,
  status TEXT DEFAULT 'DECLARED',
  approved_by UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dividend_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dividend_id UUID REFERENCES dividends(id),
  member_id UUID REFERENCES members(id),
  units FLOAT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  status TEXT DEFAULT 'PENDING',
  paid_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS withdrawals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID UNIQUE REFERENCES members(id),
  notice_date DATE DEFAULT CURRENT_DATE,
  notice_end_date DATE NOT NULL,
  status TEXT DEFAULT 'NOTICE_PERIOD',
  exit_valuation_date DATE,
  total_units FLOAT,
  unit_value_at_exit DECIMAL(15,4),
  total_amount DECIMAL(15,2),
  deductions DECIMAL(15,2),
  net_payable DECIMAL(15,2),
  installment_1 DECIMAL(15,2), installment_1_date DATE, installment_1_paid BOOLEAN DEFAULT FALSE,
  installment_2 DECIMAL(15,2), installment_2_date DATE, installment_2_paid BOOLEAN DEFAULT FALSE,
  installment_3 DECIMAL(15,2), installment_3_date DATE, installment_3_paid BOOLEAN DEFAULT FALSE,
  reason TEXT,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS share_transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_member_id UUID REFERENCES members(id),
  to_member_id UUID REFERENCES members(id),
  units FLOAT NOT NULL,
  price_per_unit DECIMAL(15,4) NOT NULL,
  total_amount DECIMAL(15,2) NOT NULL,
  is_external BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'PENDING',
  processing_fee DECIMAL(15,2) DEFAULT 20000,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Investments ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS investment_proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_number TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  proposed_by UUID REFERENCES members(id),
  target_asset TEXT NOT NULL,
  location TEXT,
  description TEXT NOT NULL,
  capital_required DECIMAL(15,2) NOT NULL,
  acquisition_costs DECIMAL(15,2),
  projected_roi FLOAT,
  payout_frequency TEXT,
  funding_source TEXT,
  primary_risk TEXT,
  mitigation_strategy TEXT,
  liquidation_date DATE,
  worst_case_scenario TEXT,
  status TEXT DEFAULT 'SUBMITTED',
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  screening_status TEXT,
  screening_notes TEXT,
  screened_by UUID,
  screened_at TIMESTAMPTZ,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS investments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES investment_proposals(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  acquisition_date DATE NOT NULL,
  acquisition_cost DECIMAL(15,2) NOT NULL,
  current_value DECIMAL(15,2),
  last_valuation_date DATE,
  status TEXT DEFAULT 'ACTIVE',
  nav_allocation FLOAT,
  actual_roi FLOAT,
  total_return DECIMAL(15,2),
  exit_date DATE,
  exit_value DECIMAL(15,2),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Compliance ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS conflicts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID REFERENCES members(id),
  matter TEXT NOT NULL,
  description TEXT NOT NULL,
  relationship TEXT,
  declared_at TIMESTAMPTZ DEFAULT NOW(),
  meeting_id UUID REFERENCES meetings(id),
  status TEXT DEFAULT 'DECLARED',
  resolution TEXT,
  reviewed_by UUID,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS disciplinary_cases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_number TEXT UNIQUE NOT NULL,
  member_id UUID REFERENCES members(id),
  complainant_id UUID,
  allegation TEXT NOT NULL,
  details TEXT,
  status TEXT DEFAULT 'COMPLAINT_RECEIVED',
  hearing_date TIMESTAMPTZ,
  determination TEXT,
  sanction TEXT,
  appeal_deadline DATE,
  appeal_filed BOOLEAN DEFAULT FALSE,
  appeal_status TEXT,
  appeal_outcome TEXT,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Documents ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  category TEXT,
  description TEXT,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  version INTEGER DEFAULT 1,
  parent_id UUID REFERENCES documents(id),
  is_public BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  uploaded_by UUID REFERENCES users(id),
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  status TEXT DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Audit Logs ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  device_info TEXT,
  "timestamp" TIMESTAMPTZ DEFAULT NOW(),
  hash TEXT
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_module ON audit_logs(module);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs("timestamp" DESC);

-- ── Notifications ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  channels TEXT[] DEFAULT '{}',
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- ── Sync ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sync_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id TEXT NOT NULL,
  user_id UUID,
  sync_type TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING',
  record_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  conflicts INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  error_log TEXT
);

CREATE TABLE IF NOT EXISTS offline_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id TEXT NOT NULL,
  user_id UUID,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  payload JSONB NOT NULL,
  status TEXT DEFAULT 'PENDING',
  attempts INTEGER DEFAULT 0,
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- ── Row Level Security ────────────────────────────────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read members
CREATE POLICY "Members visible to authenticated users" ON members
  FOR SELECT TO authenticated USING (true);

-- Users can only see their own votes
CREATE POLICY "Votes are private" ON votes
  FOR SELECT TO authenticated USING (voter_id = auth.uid());

-- Audit logs readable by auditors and admins (enforced at app level too)
CREATE POLICY "Audit logs readable" ON audit_logs
  FOR SELECT TO authenticated USING (true);

-- ── Updated_at trigger ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE tname TEXT;
BEGIN
  FOREACH tname IN ARRAY ARRAY['users','members','member_kyc','committees','meetings','elections','contributions','penalties','transactions','units','withdrawals','share_transfers','investment_proposals','investments','disciplinary_cases','documents','resolutions','share_transfers']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON %I; CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at();', tname, tname);
  END LOOP;
END $$;

-- ── Seed default data ─────────────────────────────────────────────
INSERT INTO bank_accounts (account_name, account_number, bank_name, branch, is_primary, balance) VALUES
  ('Apex Syndicate — Main Account', 'XXXX-XXXX-4521', 'Stanbic Bank Uganda', 'Kampala Main', TRUE, 14500000),
  ('Apex Syndicate — Investment Reserve', 'XXXX-XXXX-8823', 'Equity Bank Uganda', 'Kampala Road', FALSE, 7500000),
  ('Apex Syndicate — Emergency Fund', 'XXXX-XXXX-2104', 'Centenary Bank', 'Nakasero', FALSE, 500000)
ON CONFLICT DO NOTHING;

INSERT INTO committees (name, type, description, is_active) VALUES
  ('Executive Committee', 'EXECUTIVE', 'Governing executive body', TRUE),
  ('Investment Sub-Committee', 'INVESTMENT', 'Reviews and recommends investments', TRUE),
  ('Audit & Finance Committee', 'AUDIT_FINANCE', 'Oversees financial controls and audit', TRUE),
  ('Membership & Admissions Committee', 'MEMBERSHIP_ADMISSIONS', 'Reviews membership applications', TRUE),
  ('Disciplinary Committee', 'DISCIPLINARY', 'Handles disciplinary matters', TRUE)
ON CONFLICT DO NOTHING;

SELECT 'Apex Investment Syndicate Platform database initialized successfully.' AS status;
