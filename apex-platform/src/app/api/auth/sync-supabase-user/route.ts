/**
 * API Route: Sync Supabase Auth user to app database
 * 
 * This endpoint:
 * 1. Receives a Supabase-authenticated user + token
 * 2. Creates/updates them in the app's user database
 * 3. Returns the user profile + app JWT token
 * 
 * Called from the login page after Supabase Auth succeeds.
 */

import { NextRequest, NextResponse } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { ROLE_PERMISSIONS } from '@/lib/auth';
import type { UserRole } from '@/types';

interface SyncRequest {
  supabaseUserId: string;
  email: string;
  accessToken: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SyncRequest;
    const { supabaseUserId, email, accessToken } = body;

    if (!supabaseUserId || !email || !accessToken) {
      console.error('❌ Sync endpoint: Missing required fields', { supabaseUserId, email });
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    console.log('🔄 Syncing Supabase user:', email);

    // Step 1: Find or create user in app database
    let user = await prisma.user.findUnique({
      where: { email },
      include: { role: true, member: true },
    });

    if (!user) {
      console.log('📝 User not found, creating new user:', email);
      
      // Create new user with Supabase ID and default ACTIVE_MEMBER role
      user = await prisma.user.create({
        data: {
          email,
          supabaseId: supabaseUserId,
          fullName: email.split('@')[0], // Fallback to email prefix
          isActive: true,
          lastLoginAt: new Date(),
          lastLoginIp: req.headers.get('x-forwarded-for') ?? 'unknown',
          // Link to default ACTIVE_MEMBER role (you may need to adjust this)
          role: { connect: { name: 'ACTIVE_MEMBER' } },
        },
        include: { role: true, member: true },
      });
      console.log('✅ User created:', { id: user.id, email });
    } else {
      console.log('✅ User found, updating last login:', email);
      
      // Update last login
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          supabaseId: supabaseUserId, // Ensure Supabase ID is stored
          lastLoginAt: new Date(),
          lastLoginIp: req.headers.get('x-forwarded-for') ?? 'unknown',
        },
        include: { role: true, member: true },
      });
    }

    // Step 2: Generate app JWT token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('❌ JWT_SECRET not configured in environment');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    const appToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        supabaseId: supabaseUserId,
        role: user.role?.name || 'VIEWER',
      },
      jwtSecret,
      { expiresIn: '7d' }
    );

    const userRole = (user.role?.name ?? 'VIEWER') as UserRole;
    const userPermissions = ROLE_PERMISSIONS[userRole] ?? [];

    console.log('✅ Sync complete, returning user profile', {
      id: user.id,
      email: user.email,
      role: userRole,
    });

    // Step 3: Return user profile + app token
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: userRole,
        memberId: user.memberId,
        avatarUrl: user.avatarUrl,
        mfaEnabled: user.mfaEnabled,
        permissions: userPermissions,
        supabaseId: supabaseUserId,
      },
      token: appToken,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('❌ Sync error:', message);

    // Don't expose internal errors to client
    return NextResponse.json(
      { error: 'Login synchronization failed. Please try again.' },
      { status: 500 }
    );
  }
}
