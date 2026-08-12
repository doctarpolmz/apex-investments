import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentPeriod } from '@/utils/calculations';
import type { DashboardMetrics } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const currentPeriod = getCurrentPeriod();
    const now = new Date();

    const [
      totalMembers,
      activeMembers,
      navRec,
      navHistory,
      contributions,
      penalties,
      pendingProposals,
      upcomingMeetings,
      openElections,
    ] = await Promise.all([
      prisma.member.count(),
      prisma.member.count({ where: { status: 'ACTIVE' } }),
      prisma.navRecord.findFirst({ orderBy: { recordDate: 'desc' } }),
      prisma.navRecord.findMany({ orderBy: { recordDate: 'desc' }, take: 6 }),
      prisma.contribution.findMany({ where: { period: currentPeriod, status: 'CONFIRMED' } }),
      prisma.penalty.findMany({ where: { status: 'OUTSTANDING' } }),
      prisma.investmentProposal.count({ where: { status: { in: ['SUBMITTED', 'UNDER_TECHNICAL_SCREENING', 'UNDER_DUE_DILIGENCE', 'PENDING_VOTE'] } } }),
      prisma.meeting.count({ where: { status: 'SCHEDULED', scheduledDate: { gte: now } } }),
      prisma.election.count({ where: { status: { in: ['VOTING_OPEN', 'NOMINATIONS_OPEN'] } } }),
    ]);

    const totalNAV = Number(navRec?.totalNav ?? 0);
    const currentUnitValue = Number(navRec?.unitValue ?? 100000);
    const totalUnitsIssued = Number(navRec?.totalUnitsIssued ?? 0);
    const totalContributionsThisMonth = contributions.reduce((s, c) => s + Number(c.amount), 0);
    const pendingPenalties = penalties.reduce((s, p) => s + Number(p.amount), 0);

    let portfolioGrowth = 0;
    if (navHistory.length >= 2) {
      const current = Number(navHistory[0]?.totalNav ?? 0);
      const previous = Number(navHistory[navHistory.length - 1]?.totalNav ?? 0);
      portfolioGrowth = previous > 0 ? ((current - previous) / previous) * 100 : 0;
    }

    const metrics: DashboardMetrics = {
      totalMembers,
      activeMembers,
      totalNAV,
      totalUnitsIssued,
      currentUnitValue,
      totalContributionsThisMonth,
      pendingPenalties,
      pendingInvestmentProposals: pendingProposals,
      upcomingMeetings,
      openElections,
      portfolioGrowth,
      membershipGrowth: 0,
    };

    const navTrend = navHistory.slice(0, 5).reverse().map(n => ({
      month: new Date(n.recordDate).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      nav: Number(n.totalNav),
      unitValue: Number(n.unitValue),
    }));

    return NextResponse.json({ data: metrics, navTrend });
  } catch (err) {
    console.error('Dashboard error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
