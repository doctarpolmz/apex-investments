import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ data: [] });

    const data = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error('Notifications GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const inserts = (body.userIds as string[]).map((userId: string) => ({
      id: generateId(),
      userId,
      type: body.type,
      title: body.title,
      message: body.message,
      data: body.data ?? null,
      isRead: false,
      channels: body.channels ?? ['PUSH'],
    }));

    await prisma.notification.createMany({ data: inserts });
    return NextResponse.json({ count: inserts.length }, { status: 201 });
  } catch (err) {
    console.error('Notifications POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
