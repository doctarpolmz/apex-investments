'use client';
import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import {
  getSessionUser,
  signOut as signOutFromAuth,
  hasPermission,
} from '@/lib/auth';

export function useAuth() {
  const { user, token, isLoading, setUser, setToken, setLoading, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    const syncSession = async () => {
      try {
        const sessionUser = await getSessionUser();
        if (isMounted && sessionUser) {
          setUser(sessionUser.user);
          setToken(sessionUser.token);
          return;
        }
      } catch (err) {
        console.error('Auth session restoration failed:', err);
      }

      if (isMounted) {
        logout();
      }
    };

    const init = async () => {
      setLoading(true);
      await syncSession();
      if (isMounted) setLoading(false);
    };

    init();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      if (!session || event === 'SIGNED_OUT' || event === 'USER_DELETED') {
        logout();
        return;
      }

      try {
        const sessionUser = await getSessionUser();
        if (sessionUser) {
          setUser(sessionUser.user);
          setToken(sessionUser.token);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Auth state handler failed:', err);
        logout();
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription?.unsubscribe();
    };
  }, [logout, setLoading, setToken, setUser]);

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
    await signOutFromAuth();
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
  }, [auth.isLoading, auth.isAuthenticated, permission, router, auth]);

  return auth;
}
