import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { z } from 'zod';

const reportRequestSchema = z.object({
  type: z.enum([
    'member_statement', 'nav_report', 'contribution_report', 'dividend_report',
    'audit_pack', 'agm_pack', 'investment_report', 'member_register',
  ]),
  format: z.enum(['pdf', 'excel', 'csv']),
  filters: z.object({
    memberId: z.string().uuid().optional(),
    period: z.string().optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
    financialYear: z.number().optional(),
  }).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reportRequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const { type, format, filters } = parsed.data;

    await supabase.from('audit_logs').insert({
      action: 'EXPORT',
      module: 'REPORTS',
      entity_type: type,
      new_values: { format, filters },
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      reportType: type,
      format,
      generatedAt: new Date().toISOString(),
      message: 'Report queued for generation. Download will begin client-side.',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/reports/dashboard — aggregated dashboard metrics
export async function GET() {
  try {
    const [
      { count: totalMembers },
      { count: activeMembers },
      latestNavRes,
      { data: thisMonthContribs },
      { data: pendingPenalties },
      { count: openElections },
      { count: upcomingMeetings },
      { count: recentActiveMembers },
      { count: pendingInvestmentProposals },
    ] = await Promise.all([
      supabase.from('members').select('id', { count: 'exact', head: true }),
      supabase.from('members').select('id', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
      supabase.from('nav_records').select('total_nav, unit_value, total_units_issued').order('record_date', { ascending: false }).limit(2),
      supabase.from('contributions').select('amount').eq('status', 'CONFIRMED').gte('payment_date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
      supabase.from('penalties').select('amount').eq('status', 'OUTSTANDING'),
      supabase.from('elections').select('id', { count: 'exact', head: true }).eq('status', 'VOTING_OPEN'),
      supabase.from('meetings').select('id', { count: 'exact', head: true }).eq('status', 'SCHEDULED').gte('scheduled_date', new Date().toISOString()),
      supabase.from('members').select('id', { count: 'exact', head: true }).eq('status', 'ACTIVE').gte('joinDate', new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString()),
      supabase.from('investment_proposals').select('id', { count: 'exact', head: true }).eq('status', 'SUBMITTED'),
    ]);

    const latestNav = latestNavRes.data?.[0] ?? { total_nav: 0, unit_value: 100000, total_units_issued: 0 };
    const previousNav = latestNavRes.data?.[1] ?? null;
    const monthlyTotal = (thisMonthContribs ?? []).reduce((s: number, c: { amount: number }) => s + c.amount, 0);
    const pendingTotal = (pendingPenalties ?? []).reduce((s: number, p: { amount: number }) => s + p.amount, 0);

    const portfolioGrowth = previousNav && previousNav.total_nav
      ? ((latestNav.total_nav - previousNav.total_nav) / previousNav.total_nav) * 100
      : 0;

    const membershipGrowth = activeMembers
      ? ((recentActiveMembers ?? 0) / activeMembers) * 100
      : 0;

    return NextResponse.json({
      totalMembers: totalMembers ?? 0,
      activeMembers: activeMembers ?? 0,
      totalNAV: latestNav.total_nav,
      currentUnitValue: latestNav.unit_value,
      totalUnitsIssued: latestNav.total_units_issued,
      totalContributionsThisMonth: monthlyTotal,
      pendingPenalties: pendingTotal,
      openElections: openElections ?? 0,
      upcomingMeetings: upcomingMeetings ?? 0,
      pendingInvestmentProposals: pendingInvestmentProposals ?? 0,
      portfolioGrowth: parseFloat(portfolioGrowth.toFixed(1)),
      membershipGrowth: parseFloat(membershipGrowth.toFixed(1)),
    });
  } catch (err) {
    console.error('Dashboard metrics error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
