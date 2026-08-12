import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'committees';
    const meetingId = searchParams.get('meetingId');

    if (type === 'committees') {
      const data = await prisma.committee.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          members: { include: { committee: false } },
        },
      });
      return NextResponse.json({ data });
    }

    if (type === 'resolutions') {
      const where: Record<string, unknown> = {};
      if (meetingId) where.meetingId = meetingId;
      const data = await prisma.resolution.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ data });
    }

    return NextResponse.json({ data: [] });
  } catch (err) {
    console.error('Governance GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'resolutions';
    const body = await req.json();

    if (type === 'resolutions') {
      const resolution = await prisma.resolution.create({
        data: {
          id: generateId(),
          title: body.title,
          description: body.description,
          type: body.type,
          meetingId: body.meetingId ?? null,
          proposedBy: body.proposedBy ?? null,
          secondedBy: body.secondedBy ?? null,
          status: 'PROPOSED',
          votesFor: 0,
          votesAgainst: 0,
          votesAbstain: 0,
        },
      });
      return NextResponse.json({ data: resolution }, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (err) {
    console.error('Governance POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const body = await req.json();
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const status = body.votesFor > body.votesAgainst ? 'PASSED' : 'FAILED';
    const data = await prisma.resolution.update({
      where: { id },
      data: {
        votesFor: body.votesFor,
        votesAgainst: body.votesAgainst,
        votesAbstain: body.votesAbstain,
        status,
        result: body.result,
      },
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error('Governance PATCH error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
