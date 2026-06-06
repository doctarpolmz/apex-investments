import { NextRequest, NextResponse } from 'next/server';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { ROLE_PERMISSIONS } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import type { UserRole } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { email, password, mfaToken } = parsed.data;

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true, member: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid login credentials' }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: 'Account is inactive' }, { status: 403 });
    }

    // Validate password
    const passwordValid = user.passwordHash && await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json({ error: 'Invalid login credentials' }, { status: 401 });
    }

    // MFA check
    if (user.mfaEnabled) {
      if (!mfaToken) return NextResponse.json({ error: 'MFA_REQUIRED' }, { status: 428 });
      
      // Validate TOTP token using otpauth
      try {
        const OTPAuth = require('otpauth');
        const totp = new OTPAuth.TOTP({
          issuer: 'APEX',
          label: user.email,
          secret: user.mfaSecret,
          period: 30,
        });
        
        // Validate with 1-step window (±30 seconds)
        const delta = totp.validate({ token: mfaToken, window: 1 });
        if (delta === null) {
          return NextResponse.json({ error: 'Invalid or expired MFA token' }, { status: 401 });
        }
      } catch (err) {
        console.error('MFA validation error:', err);
        return NextResponse.json({ error: 'MFA validation failed' }, { status: 500 });
      }
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        lastLoginIp: req.headers.get('x-forwarded-for') ?? 'unknown',
      },
    });

    // Generate JWT token
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role.name },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    const role = (user.role.name ?? 'VIEWER') as UserRole;
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role,
        memberId: user.memberId,
        avatarUrl: user.avatarUrl,
        mfaEnabled: user.mfaEnabled,
        permissions: ROLE_PERMISSIONS[role] ?? [],
      },
      token,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
