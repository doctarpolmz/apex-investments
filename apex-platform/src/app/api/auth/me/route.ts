import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { ROLE_PERMISSIONS } from '@/lib/auth';
import type { UserRole } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization');
    if (!auth?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = auth.slice(7);
    let payload: any;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    } catch {
      return NextResponse.json({ error: 'Invalid or expired token.' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
        member: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'User not found or inactive.' }, { status: 401 });
    }

    const role = (user.role.name ?? 'VIEWER') as UserRole;
    const permissions = user.role.permissions.map(rp => `${rp.permission.module}:${rp.permission.action}`);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role,
        memberId: user.memberId ?? undefined,
        avatarUrl: user.avatarUrl ?? undefined,
        mfaEnabled: user.mfaEnabled,
        permissions: permissions.length ? permissions : (ROLE_PERMISSIONS[role] ?? []),
      },
    });
  } catch (err) {
    console.error('Me error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
