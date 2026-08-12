import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'investments';
    const status = searchParams.get('status');

    if (type === 'proposals') {
      const where: Record<string, unknown> = {};
      if (status) where.status = status;
      const data = await prisma.investmentProposal.findMany({
        where,
        orderBy: { submittedAt: 'desc' },
        include: { member: { select: { fullName: true, memberNumber: true } } },
      });
      return NextResponse.json({ data });
    }

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    const data = await prisma.investment.findMany({
      where,
      orderBy: { acquisitionDate: 'desc' },
    });

    const totalCost = data.reduce((s, i) => s + Number(i.acquisitionCost), 0);
    const totalValue = data.reduce((s, i) => s + Number(i.currentValue ?? i.acquisitionCost), 0);

    return NextResponse.json({
      data,
      summary: { totalCost, totalValue, totalReturn: totalValue - totalCost, count: data.length },
    });
  } catch (err) {
    console.error('Investments GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const count = await prisma.investmentProposal.count();
    const proposalNumber = `AIS-INV-${String(count + 1).padStart(3, '0')}`;

    const proposal = await prisma.investmentProposal.create({
      data: {
        id: generateId(),
        proposalNumber,
        title: body.title,
        category: body.category,
        proposedBy: body.proposedBy,
        targetAsset: body.targetAsset,
        location: body.location,
        description: body.description,
        capitalRequired: body.capitalRequired,
        projectedROI: body.projectedROI,
        primaryRisk: body.primaryRisk,
        mitigationStrategy: body.mitigationStrategy,
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
    });

    return NextResponse.json({ data: proposal, proposalNumber }, { status: 201 });
  } catch (err) {
    console.error('Investments POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
