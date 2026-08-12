import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const election = await prisma.election.findUnique({
      where: { id: params.id },
      include: {
        positions: {
          include: {
            candidates: {
              include: {
                member: { select: { fullName: true, memberNumber: true } },
                _count: { select: { votes: true } },
              },
            },
          },
        },
      },
    });
    if (!election) return NextResponse.json({ error: 'Election not found' }, { status: 404 });
    return NextResponse.json({ data: election });
  } catch (err) {
    console.error('Election GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const election = await prisma.election.update({
      where: { id: params.id },
      data: { status: body.status },
    });
    return NextResponse.json({ data: election });
  } catch (err) {
    console.error('Election PATCH error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
