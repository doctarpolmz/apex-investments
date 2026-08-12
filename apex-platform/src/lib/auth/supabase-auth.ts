/**
 * Local JWT authentication — replaces Supabase Auth.
 * Calls /api/auth/login which validates against MySQL via Prisma.
 */

import type { AuthUser } from '@/types';

export type LocalAuthResponse = {
  user: AuthUser;
  token: string;
};

export async function signInWithSupabaseAuth(
  email: string,
  password: string
): Promise<LocalAuthResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Login failed');
  }

  return data as LocalAuthResponse;
}

export async function fetchAppUserFromSession(): Promise<LocalAuthResponse | null> {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('apex_token');
  if (!token) return null;

  try {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return { user: data.user, token };
  } catch {
    return null;
  }
}

export async function signOutFromSupabase(): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('apex_token');
  }
}

export async function getSupabaseSession() {
  return null;
}

export async function validateSupabaseToken(token: string): Promise<any> {
  try {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user;
  } catch {
    return null;
  }
}
