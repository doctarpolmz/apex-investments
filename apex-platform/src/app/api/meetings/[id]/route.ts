import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';
import { isQuorumMet } from '@/utils/calculations';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id: params.id },
      include: {
        agendaItems: { orderBy: { order: 'asc' } },
        attendance: {
          include: { member: { select: { fullName: true, memberNumber: true } } },
          orderBy: { createdAt: 'asc' },
        },
        resolutions: true,
        _count: { select: { attendance: true } },
      },
    });
    if (!meeting) return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });

    const presentCount = meeting.attendance.filter(a => a.status === 'PRESENT' || a.status === 'VIRTUAL').length;
    const totalMembers = await prisma.member.count({ where: { status: 'ACTIVE', votingRightsActive: true } });
    const quorum = isQuorumMet(presentCount, totalMembers);

    return NextResponse.json({ data: { ...meeting, presentCount, totalEligible: totalMembers, quorum } });
  } catch (err) {
    console.error('Meeting GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { action, ...data } = body;

    if (action === 'update-status') {
      const meeting = await prisma.meeting.update({
        where: { id: params.id },
        data: { status: data.status },
      });
      return NextResponse.json({ data: meeting });
    }

    if (action === 'save-minutes') {
      const meeting = await prisma.meeting.update({
        where: { id: params.id },
        data: { minutes: data.minutes, minutesStatus: data.status ?? 'DRAFT' },
      });
      return NextResponse.json({ data: meeting });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('Meeting PATCH error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
