/**
 * POST /api/auth/sync-supabase-user
 * 
 * Synchronizes Supabase Auth user with the app database.
 * 
 * This endpoint:
 * 1. Receives authenticated user from Supabase + JWT token
 * 2. Finds or creates user in PostgreSQL via Prisma
 * 3. Returns user profile + permissions for session management
 * 
 * Called automatically after successful Supabase Auth login.
 * 
 * Request Body:
 * {
 *   "supabaseUserId": "uuid",
 *   "email": "user@example.com",
 *   "fullName": "User Name" (optional),
 *   "accessToken": "jwt_token_from_supabase"
 * }
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ROLE_PERMISSIONS } from '@/lib/auth';
import type { UserRole, AuthUser } from '@/types';

interface SyncRequest {
  supabaseUserId: string;
  email: string;
  fullName?: string;
  accessToken: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SyncRequest;
    const { supabaseUserId, email, fullName, accessToken } = body;

    // Validate required fields
    if (!supabaseUserId || !email || !accessToken) {
      console.error('[v0] Sync: Missing required fields', { supabaseUserId, email });
      return NextResponse.json(
        { error: 'Missing required fields: supabaseUserId, email, accessToken' },
        { status: 400 }
      );
    }

    console.log('[v0] Syncing Supabase user:', email);

    // Step 1: Try to find existing user by email
    let user = await prisma.user.findUnique({
      where: { email },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });

    if (!user) {
      console.log('[v0] User not found, creating new user:', email);

      // Get default role
      const defaultRole = await prisma.role.findFirst({
        where: { name: 'ACTIVE_MEMBER' },
      });

      if (!defaultRole) {
        console.error('[v0] Default role ACTIVE_MEMBER not found. Database may not be seeded.');
        return NextResponse.json(
          { error: 'System configuration error: default role not found' },
          { status: 500 }
        );
      }

      // Create new user
      user = await prisma.user.create({
        data: {
          email,
          supabaseId: supabaseUserId,
          fullName: fullName || email.split('@')[0],
          isActive: true,
          lastLoginAt: new Date(),
          lastLoginIp: req.headers.get('x-forwarded-for') || 'unknown',
          roleId: defaultRole.id,
        },
        include: { role: { include: { permissions: { include: { permission: true } } } } },
      });

      console.log('[v0] User created:', { id: user.id, email });
    } else {
      console.log('[v0] User found, updating last login:', email);

      // Update existing user's login info and ensure supabaseId is set
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          supabaseId: supabaseUserId,
          lastLoginAt: new Date(),
          lastLoginIp: req.headers.get('x-forwarded-for') || 'unknown',
        },
        include: { role: { include: { permissions: { include: { permission: true } } } } },
      });
    }

    // Step 2: Build permissions array from role
    const userPermissions = user.role.permissions.map(rp => {
      const { module, action } = rp.permission;
      return `${module}:${action}`;
    });

    const userRole = (user.role?.name ?? 'VIEWER') as UserRole;

    // Step 3: Build AuthUser response
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: userRole,
      mfaEnabled: user.mfaEnabled,
      permissions: userPermissions,
      supabaseId: supabaseUserId,
      memberId: user.memberId || undefined,
    };

    console.log('[v0] Sync complete for user:', email);

    return NextResponse.json({
      user: authUser,
      token: accessToken, // Return Supabase token for session storage
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('[v0] Sync error:', errorMsg);

    // Provide helpful error messages for common issues
    if (errorMsg.includes('Connection refused') || errorMsg.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { error: 'Database connection failed. Check DATABASE_URL in .env.local' },
        { status: 503 }
      );
    }

    if (errorMsg.includes('SSL') || errorMsg.includes('certificate')) {
      return NextResponse.json(
        { error: 'SSL connection error. Ensure ?sslmode=require in DATABASE_URL' },
        { status: 503 }
      );
    }

    if (errorMsg.includes('ENOTFOUND') || errorMsg.includes('getaddrinfo')) {
      return NextResponse.json(
        { error: 'Cannot resolve database host. Check DATABASE_URL hostname' },
        { status: 503 }
      );
    }

    // Generic error
    return NextResponse.json(
      { error: 'Failed to sync user. Please try again.' },
      { status: 500 }
    );
  }
}
