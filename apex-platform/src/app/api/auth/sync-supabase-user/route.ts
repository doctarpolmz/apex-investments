import { NextResponse } from 'next/server';

/**
 * This endpoint is no longer used.
 * Supabase Auth has been replaced with local JWT authentication.
 * Auth is now handled by POST /api/auth/login.
 */
export async function POST() {
  return NextResponse.json(
    { error: 'Supabase sync is disabled. Use POST /api/auth/login instead.' },
    { status: 410 }
  );
}
