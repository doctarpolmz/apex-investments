import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.max(1, Math.min(200, parseInt(searchParams.get('limit') ?? '50')));
    const skip = (page - 1) * limit;
    const module = searchParams.get('module');
    const userId = searchParams.get('userId');

    const where: Record<string, unknown> = {};
    if (module) where.module = module;
    if (userId) where.userId = userId;

    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({
        where, skip, take: limit,
        orderBy: { timestamp: 'desc' },
        include: { user: { select: { fullName: true, email: true } } },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Audit GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
