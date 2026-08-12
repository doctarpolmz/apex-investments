import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateNAV, calculateUnitValue, calculateUnitsFromContribution, getCurrentPeriod } from '@/utils/calculations';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'summary';
    const memberId = searchParams.get('memberId');
    const period = searchParams.get('period');
    const status = searchParams.get('status');

    if (type === 'nav') {
      const data = await prisma.navRecord.findMany({ orderBy: { recordDate: 'desc' } });
      return NextResponse.json({ data });
    }

    if (type === 'contributions') {
      const where: Record<string, unknown> = {};
      if (memberId) where.memberId = memberId;
      if (period) where.period = period;
      if (status) where.status = status;
      const data = await prisma.contribution.findMany({
        where, orderBy: { createdAt: 'desc' },
        include: { member: { select: { fullName: true, memberNumber: true } } },
      });
      return NextResponse.json({ data });
    }

    if (type === 'penalties') {
      const where: Record<string, unknown> = {};
      if (memberId) where.memberId = memberId;
      if (status) where.status = status;
      const data = await prisma.penalty.findMany({
        where, orderBy: { createdAt: 'desc' },
        include: { member: { select: { fullName: true, memberNumber: true } } },
      });
      return NextResponse.json({ data });
    }

    if (type === 'transactions') {
      const data = await prisma.transaction.findMany({
        orderBy: { createdAt: 'desc' }, take: 100,
      });
      return NextResponse.json({ data });
    }

    if (type === 'accounts') {
      const data = await prisma.bankAccount.findMany({ orderBy: { isPrimary: 'desc' } });
      return NextResponse.json({ data });
    }

    if (type === 'dividends') {
      const data = await prisma.dividend.findMany({ orderBy: { declaredDate: 'desc' } });
      return NextResponse.json({ data });
    }

    if (type === 'units') {
      const data = await prisma.unitHolding.findMany({
        include: { member: { select: { fullName: true, memberNumber: true, status: true } } },
        orderBy: { units: 'desc' },
      });
      return NextResponse.json({ data });
    }

    // Default: summary
    const currentPeriod = getCurrentPeriod();
    const [navRec, contribs, penalties, units] = await Promise.all([
      prisma.navRecord.findFirst({ orderBy: { recordDate: 'desc' } }),
      prisma.contribution.findMany({ where: { period: currentPeriod, status: 'CONFIRMED' } }),
      prisma.penalty.findMany({ where: { status: 'OUTSTANDING' } }),
      prisma.unitHolding.findMany(),
    ]);

    const monthlyTotal = contribs.reduce((s, c) => s + Number(c.amount), 0);
    const penaltyTotal = penalties.reduce((s, p) => s + Number(p.amount), 0);
    const totalUnits = units.reduce((s, u) => s + u.units, 0);

    return NextResponse.json({
      data: {
        totalNAV: Number(navRec?.totalNav ?? 0),
        unitValue: Number(navRec?.unitValue ?? 100000),
        totalUnits: Number(navRec?.totalUnitsIssued ?? totalUnits),
        monthlyContributions: monthlyTotal,
        outstandingPenalties: penaltyTotal,
        currentPeriod,
      },
    });
  } catch (err) {
    console.error('Finance GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    const body = await req.json();

    if (action === 'contribution') {
      const latestNav = await prisma.navRecord.findFirst({ orderBy: { recordDate: 'desc' } });
      const unitValue = Number(latestNav?.unitValue ?? 100000);
      const unitsAllocated = calculateUnitsFromContribution(body.amount, unitValue);

      const contribution = await prisma.contribution.create({
        data: {
          id: generateId(),
          memberId: body.memberId,
          type: body.type,
          amount: body.amount,
          currency: 'UGX',
          period: body.period ?? (body.type === 'MONTHLY' ? getCurrentPeriod() : null),
          paymentDate: body.paymentDate ? new Date(body.paymentDate) : new Date(),
          status: 'CONFIRMED',
          paymentMethod: body.paymentMethod,
          reference: body.reference,
          notes: body.notes,
          unitsAllocated,
          unitValueAtTime: unitValue,
        },
      });

      // Upsert unit holding
      const existing = await prisma.unitHolding.findFirst({ where: { memberId: body.memberId } });
      if (existing) {
        await prisma.unitHolding.update({
          where: { id: existing.id },
          data: { units: { increment: unitsAllocated } },
        });
      } else {
        await prisma.unitHolding.create({
          data: { id: generateId(), memberId: body.memberId, units: unitsAllocated },
        });
      }

      return NextResponse.json({ data: contribution, unitsAllocated }, { status: 201 });
    }

    if (action === 'nav') {
      const totalNav = calculateNAV({
        bankBalance: body.totalBankBalance,
        sovereignBondValue: body.sovereignBondValue ?? 0,
        propertyValue: body.propertyValue ?? 0,
        otherAssets: body.otherAssetValue ?? 0,
        totalLiabilities: body.totalLiabilities ?? 0,
      });
      const unitValue = calculateUnitValue(totalNav, body.totalUnitsIssued);

      const record = await prisma.navRecord.create({
        data: {
          id: generateId(),
          recordDate: new Date(body.recordDate ?? new Date()),
          quarter: body.quarter,
          totalBankBalance: body.totalBankBalance,
          sovereignBondValue: body.sovereignBondValue ?? 0,
          propertyValue: body.propertyValue ?? 0,
          otherAssetValue: body.otherAssetValue ?? 0,
          totalLiabilities: body.totalLiabilities ?? 0,
          totalNav,
          totalUnitsIssued: body.totalUnitsIssued,
          unitValue,
          calculatedBy: body.calculatedBy,
          notes: body.notes,
        },
      });

      return NextResponse.json({ data: record, totalNav, unitValue }, { status: 201 });
    }

    if (action === 'penalty') {
      const penalty = await prisma.penalty.create({
        data: {
          id: generateId(),
          memberId: body.memberId,
          type: body.type,
          amount: body.amount,
          currency: 'UGX',
          reason: body.reason,
          period: body.period,
          status: 'OUTSTANDING',
          dueDate: body.dueDate ? new Date(body.dueDate) : null,
        },
      });
      return NextResponse.json({ data: penalty }, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid action. Use ?action=contribution|nav|penalty' }, { status: 400 });
  } catch (err) {
    console.error('Finance POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
