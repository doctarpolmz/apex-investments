/**
 * Supabase Authentication Utility
 * Uses Supabase Auth as the single source of truth for login.
 * Syncs authenticated users to the app database via /api/auth/sync-supabase-user.
 */

import { supabase } from '@/lib/supabase/client';
import type { LoginCredentials } from '@/types';

export interface SupabaseAuthResponse {
  user: {
    id: string;
    email: string;
    fullName?: string;
    role?: string;
    memberId?: string | null;
    avatarUrl?: string | null;
    mfaEnabled?: boolean;
    permissions: string[];
    supabaseId?: string;
  };
  token: string;
  error?: string;
}

async function syncUserWithAppDatabase(
  supabaseUserId: string,
  email: string,
  accessToken: string
): Promise<SupabaseAuthResponse> {
  const response = await fetch('/api/auth/sync-supabase-user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ supabaseUserId, email, accessToken }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.error || `Login sync failed (${response.status})`;
    throw new Error(message);
  }

  return response.json();
}

export async function signInWithSupabaseAuth(
  email: string,
  password: string
): Promise<SupabaseAuthResponse> {
  console.log('🔐 Attempting Supabase Auth login for:', email);

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const errorMessage = error.message || 'Authentication failed';
    console.error('❌ Supabase Auth error:', {
      message: errorMessage,
      status: error.status,
      name: error.name,
    });
    throw new Error(errorMessage);
  }

  const session = data.session;
  if (!session || !session.user) {
    console.error('❌ Supabase Auth: No session returned after login');
    throw new Error('Login failed: no session created');
  }

  console.log('✅ Supabase Auth success, syncing user...');
  return syncUserWithAppDatabase(session.user.id, session.user.email ?? '', session.access_token);
}

export async function fetchAppUserFromSession(): Promise<SupabaseAuthResponse | null> {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session || !data.session.user?.email) {
      return null;
    }

    const session = data.session;
    return syncUserWithAppDatabase(
      session.user.id,
      session.user.email,
      session.access_token
    );
  } catch (err) {
    console.error('❌ Failed to fetch current Supabase session:', err);
    return null;
  }
}

export async function getSupabaseSession() {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session;
  } catch (err) {
    console.error('Error getting Supabase session:', err);
    return null;
  }
}

export async function signOutFromSupabase() {
  console.log('🔓 Signing out from Supabase Auth...');
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error('❌ Supabase sign-out error:', error.message);
    throw new Error(error.message);
  }
  console.log('✅ Signed out successfully');
}

export async function validateSupabaseToken(token: string): Promise<any> {
  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error) throw new Error(error.message);
    return data.user;
  } catch (err) {
    console.error('❌ Token validation failed:', err);
    return null;
  }
}
