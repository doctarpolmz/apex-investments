import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { records } = await req.json();

    // Upsert attendance records
    for (const r of records as Array<{ memberId: string; status: string; notes?: string }>) {
      const existing = await prisma.attendance.findFirst({
        where: { meetingId: params.id, memberId: r.memberId },
      });
      if (existing) {
        await prisma.attendance.update({
          where: { id: existing.id },
          data: { status: r.status, notes: r.notes },
        });
      } else {
        await prisma.attendance.create({
          data: {
            id: generateId(),
            meetingId: params.id,
            memberId: r.memberId,
            status: r.status,
            notes: r.notes,
          },
        });
      }
    }

    const presentCount = records.filter((r: any) =>
      r.status === 'PRESENT' || r.status === 'VIRTUAL'
    ).length;

    await prisma.meeting.update({
      where: { id: params.id },
      data: { attendanceCount: presentCount },
    });

    return NextResponse.json({ message: 'Attendance saved', presentCount });
  } catch (err) {
    console.error('Attendance POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
