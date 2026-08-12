import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateMemberNumber } from '@/utils/calculations';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search')?.trim().substring(0, 200);
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.max(1, Math.min(500, parseInt(searchParams.get('limit') ?? '50')));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { memberNumber: { contains: search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.member.findMany({
        where, skip, take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, memberNumber: true, fullName: true, email: true,
          phone: true, status: true, memberCategory: true,
          goodStanding: true, joinDate: true, createdAt: true,
        },
      }),
      prisma.member.count({ where }),
    ]);

    return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Members GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const count = await prisma.member.count();
    const memberNumber = generateMemberNumber(count + 1);
    const probationEnd = new Date();
    probationEnd.setMonth(probationEnd.getMonth() + 3);

    const member = await prisma.member.create({
      data: {
        id: generateId(),
        memberNumber,
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        whatsapp: body.whatsapp,
        nationality: body.nationality ?? 'Ugandan',
        occupation: body.occupation,
        employer: body.employer,
        address: body.address,
        district: body.district,
        status: 'PROBATIONARY',
        memberCategory: 'PROBATIONARY',
        goodStanding: false,
        votingRightsActive: false,
        canHoldOffice: false,
        probationEndDate: probationEnd,
        joinDate: new Date(),
        notes: body.notes,
      },
    });

    return NextResponse.json({ data: member }, { status: 201 });
  } catch (err) {
    console.error('Members POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
