import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const upcoming = searchParams.get('upcoming') === 'true';
    const now = new Date();

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (upcoming) {
      where.status = 'SCHEDULED';
      where.scheduledDate = { gte: now };
    }

    const data = await prisma.meeting.findMany({
      where,
      orderBy: { scheduledDate: upcoming ? 'asc' : 'desc' },
      take: upcoming ? 5 : 100,
      include: {
        _count: { select: { agendaItems: true, attendance: true } },
      },
    });

    return NextResponse.json({ data });
  } catch (err) {
    console.error('Meetings GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { scheduledTime, ...rest } = body;

    const scheduledDate = rest.scheduledDate && scheduledTime
      ? new Date(`${rest.scheduledDate}T${scheduledTime}:00`)
      : new Date(rest.scheduledDate);

    const meeting = await prisma.meeting.create({
      data: {
        id: generateId(),
        title: rest.title,
        type: rest.type,
        status: 'SCHEDULED',
        scheduledDate,
        venue: rest.venue,
        virtualLink: rest.virtualLink,
        isHybrid: rest.isHybrid ?? false,
        committeeId: rest.committeeId ?? null,
        createdBy: rest.createdBy ?? null,
      },
    });

    return NextResponse.json({ data: meeting }, { status: 201 });
  } catch (err) {
    console.error('Meetings POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
