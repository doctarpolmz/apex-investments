import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Try investment first, then proposal
    const investment = await prisma.investment.findUnique({ where: { id: params.id } });
    if (investment) return NextResponse.json({ data: investment, type: 'investment' });

    const proposal = await prisma.investmentProposal.findFirst({
      where: { OR: [{ id: params.id }, { proposalNumber: params.id }] },
      include: {
        member: { select: { fullName: true, memberNumber: true } },
        dueDiligenceReport: true,
        documents: true,
      },
    });
    if (proposal) return NextResponse.json({ data: proposal, type: 'proposal' });

    return NextResponse.json({ error: 'Investment not found' }, { status: 404 });
  } catch (err) {
    console.error('Investment [id] GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { action, ...data } = body;

    if (action === 'advance-status') {
      const proposal = await prisma.investmentProposal.update({
        where: { id: params.id },
        data: { status: data.status, notes: data.notes },
      });
      return NextResponse.json({ data: proposal });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('Investment PATCH error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
