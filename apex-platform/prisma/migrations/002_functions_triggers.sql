-- ============================================================
-- APEX INVESTMENT SYNDICATE PLATFORM
-- Supabase SQL Functions & Stored Procedures
-- Run in Supabase SQL Editor after initial schema
-- ============================================================

-- ── Increment candidate votes (atomic) ───────────────────────
CREATE OR REPLACE FUNCTION increment_candidate_votes(candidate_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE candidates
  SET votes_received = votes_received + 1
  WHERE id = candidate_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Add member units (atomic) ─────────────────────────────────
CREATE OR REPLACE FUNCTION add_member_units(p_member_id UUID, p_units FLOAT)
RETURNS void AS $$
BEGIN
  INSERT INTO units (member_id, units, acquisition_date)
  VALUES (p_member_id, p_units, CURRENT_DATE)
  ON CONFLICT (member_id)
  DO UPDATE SET units = units.units + EXCLUDED.units, updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Generic increment ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION increment(row_id UUID)
RETURNS INTEGER AS $$
  SELECT 1;
$$ LANGUAGE sql;

-- ── Get member summary stats ──────────────────────────────────
CREATE OR REPLACE FUNCTION get_member_summary(p_member_id UUID)
RETURNS TABLE (
  total_contributed DECIMAL,
  total_confirmed DECIMAL,
  outstanding_penalties DECIMAL,
  total_units FLOAT,
  current_value DECIMAL
) AS $$
DECLARE
  v_unit_value DECIMAL := 100000;
BEGIN
  SELECT unit_value INTO v_unit_value
  FROM nav_records
  ORDER BY record_date DESC
  LIMIT 1;

  RETURN QUERY
  SELECT
    COALESCE(SUM(c.amount), 0)::DECIMAL AS total_contributed,
    COALESCE(SUM(CASE WHEN c.status = 'CONFIRMED' THEN c.amount ELSE 0 END), 0)::DECIMAL AS total_confirmed,
    COALESCE((SELECT SUM(p.amount) FROM penalties p WHERE p.member_id = p_member_id AND p.status = 'OUTSTANDING'), 0)::DECIMAL AS outstanding_penalties,
    COALESCE((SELECT u.units FROM units u WHERE u.member_id = p_member_id), 0)::FLOAT AS total_units,
    COALESCE((SELECT u.units * v_unit_value FROM units u WHERE u.member_id = p_member_id), 0)::DECIMAL AS current_value
  FROM contributions c
  WHERE c.member_id = p_member_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Calculate portfolio NAV breakdown ────────────────────────
CREATE OR REPLACE FUNCTION get_portfolio_nav()
RETURNS TABLE (
  category TEXT,
  total_value DECIMAL,
  percentage FLOAT,
  count INTEGER
) AS $$
DECLARE
  total DECIMAL;
BEGIN
  SELECT COALESCE(SUM(current_value), 0) INTO total FROM investments WHERE status = 'ACTIVE';

  RETURN QUERY
  SELECT
    i.category::TEXT,
    COALESCE(SUM(i.current_value), 0)::DECIMAL AS total_value,
    CASE WHEN total > 0 THEN (COALESCE(SUM(i.current_value), 0) / total * 100)::FLOAT ELSE 0 END AS percentage,
    COUNT(*)::INTEGER AS count
  FROM investments i
  WHERE i.status = 'ACTIVE'
  GROUP BY i.category
  ORDER BY total_value DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Check quorum for a meeting ────────────────────────────────
CREATE OR REPLACE FUNCTION check_meeting_quorum(p_meeting_id UUID)
RETURNS TABLE (
  present_count INTEGER,
  total_eligible INTEGER,
  percentage FLOAT,
  quorum_met BOOLEAN
) AS $$
DECLARE
  v_eligible INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_eligible FROM members WHERE status = 'ACTIVE' AND voting_rights_active = true;

  RETURN QUERY
  SELECT
    COUNT(a.id)::INTEGER AS present_count,
    v_eligible AS total_eligible,
    (COUNT(a.id)::FLOAT / NULLIF(v_eligible, 0) * 100)::FLOAT AS percentage,
    (COUNT(a.id)::FLOAT / NULLIF(v_eligible, 0) >= 0.6) AS quorum_met
  FROM attendance a
  WHERE a.meeting_id = p_meeting_id
    AND a.status IN ('PRESENT', 'VIRTUAL', 'PROXY');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Generate monthly penalty for defaulters ───────────────────
CREATE OR REPLACE FUNCTION generate_monthly_penalties(p_period TEXT)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER := 0;
  v_member RECORD;
BEGIN
  FOR v_member IN
    SELECT m.id, m.member_number
    FROM members m
    WHERE m.status = 'ACTIVE'
    AND m.id NOT IN (
      SELECT c.member_id FROM contributions c
      WHERE c.period = p_period
      AND c.type = 'MONTHLY'
      AND c.status = 'CONFIRMED'
    )
  LOOP
    INSERT INTO penalties (id, member_id, type, amount, currency, reason, period, status, due_date)
    VALUES (
      gen_random_uuid(), v_member.id, 'LATE_PAYMENT', 10000, 'UGX',
      'Late payment penalty for ' || p_period, p_period, 'OUTSTANDING',
      (DATE_TRUNC('month', TO_DATE(p_period, 'YYYY-MM')) + INTERVAL '1 month' + INTERVAL '5 days')::DATE
    )
    ON CONFLICT DO NOTHING;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Get member good standing status ──────────────────────────
CREATE OR REPLACE FUNCTION update_member_good_standing()
RETURNS INTEGER AS $$
DECLARE
  v_updated INTEGER := 0;
  v_member RECORD;
  v_penalties DECIMAL;
  v_missed_months INTEGER;
BEGIN
  FOR v_member IN SELECT id FROM members WHERE status = 'ACTIVE'
  LOOP
    -- Check outstanding penalties
    SELECT COALESCE(SUM(amount), 0) INTO v_penalties
    FROM penalties WHERE member_id = v_member.id AND status = 'OUTSTANDING';

    -- Check missed payments in last 3 months
    SELECT 3 - COUNT(DISTINCT period) INTO v_missed_months
    FROM contributions
    WHERE member_id = v_member.id
    AND type = 'MONTHLY'
    AND status = 'CONFIRMED'
    AND period IN (
      TO_CHAR(NOW() - INTERVAL '1 month', 'YYYY-MM'),
      TO_CHAR(NOW() - INTERVAL '2 months', 'YYYY-MM'),
      TO_CHAR(NOW() - INTERVAL '3 months', 'YYYY-MM')
    );

    UPDATE members
    SET good_standing = (v_penalties = 0 AND v_missed_months = 0)
    WHERE id = v_member.id;

    v_updated := v_updated + 1;
  END LOOP;
  RETURN v_updated;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Trigger: auto-update member good standing on contribution ─
CREATE OR REPLACE FUNCTION trigger_update_good_standing()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM update_member_good_standing();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_contribution_confirmed ON contributions;
CREATE TRIGGER on_contribution_confirmed
  AFTER INSERT OR UPDATE OF status ON contributions
  FOR EACH ROW
  WHEN (NEW.status = 'CONFIRMED')
  EXECUTE FUNCTION trigger_update_good_standing();

-- ── Trigger: auto-log to audit on sensitive table changes ─────
CREATE OR REPLACE FUNCTION trigger_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (id, action, module, entity_type, entity_id, old_values, new_values, timestamp)
  VALUES (
    gen_random_uuid(),
    TG_OP,
    UPPER(TG_TABLE_NAME),
    TG_TABLE_NAME,
    COALESCE(NEW.id::TEXT, OLD.id::TEXT),
    CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) ELSE NULL END,
    NOW()
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit triggers to sensitive tables
DO $$
DECLARE tname TEXT;
BEGIN
  FOREACH tname IN ARRAY ARRAY[
    'members', 'contributions', 'elections', 'votes',
    'investments', 'withdrawals', 'share_transfers', 'penalties'
  ]
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS audit_%I ON %I;
       CREATE TRIGGER audit_%I AFTER INSERT OR UPDATE OR DELETE ON %I
       FOR EACH ROW EXECUTE FUNCTION trigger_audit_log();',
      tname, tname, tname, tname
    );
  END LOOP;
END $$;

-- ── Realtime: enable for critical tables ──────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE elections;
ALTER PUBLICATION supabase_realtime ADD TABLE votes;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE contributions;
ALTER PUBLICATION supabase_realtime ADD TABLE meetings;

SELECT 'Apex functions and triggers created successfully.' AS status;
