import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const data = await prisma.election.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        positions: {
          include: {
            candidates: {
              include: {
                member: { select: { fullName: true, memberNumber: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ data });
  } catch (err) {
    console.error('Elections GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const election = await prisma.election.create({
      data: {
        id: generateId(),
        title: body.title,
        type: body.type,
        status: 'DRAFT',
        description: body.description,
        nominationStart: body.nominationStart ? new Date(body.nominationStart) : null,
        nominationEnd: body.nominationEnd ? new Date(body.nominationEnd) : null,
        votingStart: body.votingStart ? new Date(body.votingStart) : null,
        votingEnd: body.votingEnd ? new Date(body.votingEnd) : null,
        votingMethod: body.votingMethod ?? 'SECRET_BALLOT',
        isAnonymous: body.isAnonymous ?? true,
        allowProxy: body.allowProxy ?? false,
        totalVotesCast: 0,
        createdBy: body.createdBy ?? null,
      },
    });

    return NextResponse.json({ data: election }, { status: 201 });
  } catch (err) {
    console.error('Elections POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
