'use client';
import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store';
import { getSessionUser, signOut, hasPermission } from '@/lib/auth';
import type { AuthUser } from '@/types';

export function useAuth() {
  const { user, token, isLoading, setUser, setLoading, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      if (user) { setLoading(false); return; }
      try {
        const sessionUser = await getSessionUser();
        if (sessionUser) setUser(sessionUser);
      } catch {
        // offline / no session
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const can = useCallback(
    (permission: string) => (user ? hasPermission(user, permission) : false),
    [user]
  );

  const requireAuth = useCallback(() => {
    if (!isLoading && !user) {
      router.replace('/auth/login');
    }
  }, [user, isLoading, router]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    logout();
    router.push('/auth/login');
  }, [logout, router]);

  return {
    user,
    token,
    isLoading,
    isAuthenticated: !!user,
    can,
    requireAuth,
    signOut: handleSignOut,
    role: user?.role,
    memberId: user?.memberId,
  };
}

/** Guard hook — redirects to login if not authenticated */
export function useRequireAuth(permission?: string) {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.isLoading) {
      if (!auth.isAuthenticated) {
        router.replace('/auth/login');
      } else if (permission && !auth.can(permission)) {
        router.replace('/dashboard');
      }
    }
  }, [auth.isLoading, auth.isAuthenticated, permission]);

  return auth;
}
