import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { ROLE_PERMISSIONS } from '@/lib/auth';
import type { UserRole } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { email, password, mfaToken } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
        member: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: 'Account is inactive. Contact your administrator.' }, { status: 403 });
    }

    if (!user.passwordHash) {
      return NextResponse.json({ error: 'Account has no password set. Contact your administrator.' }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    // MFA check
    if (user.mfaEnabled) {
      if (!mfaToken) {
        return NextResponse.json({ error: 'MFA_REQUIRED' }, { status: 428 });
      }
      try {
        const OTPAuth = require('otpauth');
        const totp = new OTPAuth.TOTP({ issuer: 'APEX', label: user.email, secret: user.mfaSecret, period: 30 });
        if (totp.validate({ token: mfaToken, window: 1 }) === null) {
          return NextResponse.json({ error: 'Invalid or expired MFA token.' }, { status: 401 });
        }
      } catch {
        return NextResponse.json({ error: 'MFA validation failed.' }, { status: 500 });
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), lastLoginIp: req.headers.get('x-forwarded-for') ?? 'unknown' },
    });

    const role = (user.role.name ?? 'VIEWER') as UserRole;
    const permissions = user.role.permissions.map(rp => `${rp.permission.module}:${rp.permission.action}`);

    const token = jwt.sign(
      { sub: user.id, email: user.email, role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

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
      token,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
