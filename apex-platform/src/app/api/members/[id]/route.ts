import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const member = await prisma.member.findFirst({
      where: { OR: [{ id: params.id }, { memberNumber: params.id }] },
      include: {
        contributions: { orderBy: { createdAt: 'desc' }, take: 24 },
        penalties: { orderBy: { createdAt: 'desc' } },
        unitHoldings: true,
        kyc: true,
      },
    });
    if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

    const totalContributed = member.contributions
      .filter(c => c.status === 'CONFIRMED')
      .reduce((s, c) => s + Number(c.amount), 0);
    const outstandingPenalties = member.penalties
      .filter(p => p.status === 'OUTSTANDING')
      .reduce((s, p) => s + Number(p.amount), 0);
    const totalUnits = member.unitHoldings.reduce((s, u) => s + u.units, 0);

    return NextResponse.json({
      data: {
        ...member,
        totalContributed,
        outstandingPenalties,
        totalUnits,
        kycStatus: member.kyc?.status ?? 'NOT_SUBMITTED',
      }
    });
  } catch (err) {
    console.error('Member GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { action, ...data } = body;

    if (action === 'suspend') {
      const member = await prisma.member.update({
        where: { id: params.id },
        data: { status: 'SUSPENDED', goodStanding: false, votingRightsActive: false },
      });
      return NextResponse.json({ data: member });
    }

    if (action === 'activate') {
      const member = await prisma.member.update({
        where: { id: params.id },
        data: { status: 'ACTIVE', goodStanding: true, votingRightsActive: true },
      });
      return NextResponse.json({ data: member });
    }

    if (action === 'approve-probation') {
      const member = await prisma.member.update({
        where: { id: params.id },
        data: {
          status: 'ACTIVE',
          memberCategory: 'ACTIVE',
          goodStanding: true,
          votingRightsActive: true,
          canHoldOffice: true,
        },
      });
      return NextResponse.json({ data: member });
    }

    // General update
    const allowed = ['fullName','email','phone','whatsapp','occupation','employer',
      'address','district','lc1Area','nin','tin','passportNumber','notes'];
    const updateData: Record<string, unknown> = {};
    for (const key of allowed) {
      if (data[key] !== undefined) updateData[key] = data[key];
    }

    const member = await prisma.member.update({
      where: { id: params.id },
      data: updateData,
    });
    return NextResponse.json({ data: member });
  } catch (err) {
    console.error('Member PATCH error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.member.update({
      where: { id: params.id },
      data: { status: 'EXPELLED' },
    });
    return NextResponse.json({ message: 'Member expelled' });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
