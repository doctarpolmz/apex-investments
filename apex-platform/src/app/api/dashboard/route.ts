import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import type { DashboardMetrics } from '@/types';
import { getCurrentPeriod } from '@/utils/calculations';

/**
 * GET /api/dashboard
 * Fetch aggregated dashboard metrics from real data
 */
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.slice(7);
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !userData.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all required data in parallel
    const [
      { data: members = [], count: memberCount },
      { data: navData },
      { data: contributions = [] },
      { data: penalties = [] },
      { data: investments = [] },
      { data: meetings = [] },
      { data: elections = [] },
    ] = await Promise.all([
      supabase.from('members').select('*', { count: 'exact' }),
      supabase.from('nav_records').select('*').order('record_date', { ascending: false }).limit(1).single(),
      supabase.from('contributions').select('*').eq('period', getCurrentPeriod()),
      supabase.from('penalties').select('*').in('status', ['PENDING', 'APPLIED']),
      supabase.from('investments').select('*').in('status', ['PROPOSED', 'PENDING_APPROVAL']),
      supabase.from('meetings').select('*').gt('scheduled_date', new Date().toISOString()),
      supabase.from('elections').select('*').in('status', ['OPEN', 'VOTING']),
    ]);

    // Calculate metrics
    const activeMembers = (members as any[]).filter((m: any) => m.status === 'ACTIVE').length;
    const totalMembers = memberCount ?? members.length;
    const totalNAV = (navData as any)?.total_value ?? 0;
    const currentUnitValue = (navData as any)?.unit_value ?? 100000;
    const totalUnitsIssued = (navData as any)?.total_units ?? 0;

    const thisMonthContribs = (contributions as any[])
      .filter(c => c.payment_date && new Date(c.payment_date).getMonth() === new Date().getMonth())
      .reduce((sum, c) => sum + (c.amount || 0), 0);

    const pendingPenalties = (penalties as any[]).reduce((sum, p) => sum + (p.amount || 0), 0);
    const pendingInvestmentProposals = (investments as any[]).length;
    const upcomingMeetings = (meetings as any[]).length;
    const openElections = (elections as any[]).length;

    // Calculate growth rates (would need historical data in production)
    let portfolioGrowth = 0;
    let membershipGrowth = 0;

    const metrics: DashboardMetrics = {
      totalMembers,
      activeMembers,
      totalNAV,
      totalUnitsIssued,
      currentUnitValue,
      totalContributionsThisMonth: thisMonthContribs,
      pendingPenalties,
      pendingInvestmentProposals,
      upcomingMeetings,
      openElections,
      portfolioGrowth,
      membershipGrowth,
    };

    return NextResponse.json({ data: metrics });
  } catch (err) {
    console.error('Dashboard metrics error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
