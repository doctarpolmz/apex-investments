import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'conflicts';
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') ?? '50')));
    const skip = (page - 1) * limit;

    if (type === 'disciplinary') {
      const [data, total] = await Promise.all([
        prisma.disciplinaryCase.findMany({
          skip, take: limit,
          orderBy: { createdAt: 'desc' },
          include: { member: { select: { fullName: true, memberNumber: true } } },
        }),
        prisma.disciplinaryCase.count(),
      ]);
      return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
    }

    const [data, total] = await Promise.all([
      prisma.conflictDeclaration.findMany({
        skip, take: limit,
        orderBy: { declaredAt: 'desc' },
        include: { member: { select: { fullName: true, memberNumber: true } } },
      }),
      prisma.conflictDeclaration.count(),
    ]);

    return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Compliance GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'conflict';
    const body = await req.json();

    if (type === 'disciplinary') {
      const count = await prisma.disciplinaryCase.count();
      const caseNumber = `DISC-${String(count + 1).padStart(4, '0')}`;
      const data = await prisma.disciplinaryCase.create({
        data: {
          id: generateId(), caseNumber,
          memberId: body.memberId,
          complainantId: body.complainantId ?? null,
          allegation: body.allegation,
          details: body.details,
          status: 'COMPLAINT_RECEIVED',
        },
      });
      return NextResponse.json({ data }, { status: 201 });
    }

    const data = await prisma.conflictDeclaration.create({
      data: {
        id: generateId(),
        memberId: body.memberId,
        matter: body.matter,
        description: body.description,
        relationship: body.relationship,
        meetingId: body.meetingId ?? null,
        status: 'DECLARED',
      },
    });
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    console.error('Compliance POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
