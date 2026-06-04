'use client';
import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import { signOutFromSupabase, fetchAppUserFromSession } from '@/lib/auth/supabase-auth';
import { hasPermission } from '@/lib/auth';

export function useAuth() {
  const { user, token, isLoading, setUser, setToken, setLoading, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    /**
     * Initialize auth state from Supabase session on mount.
     * This restores the user if they were previously logged in.
     */
    const initializeAuth = async () => {
      setLoading(true);
      try {
        const sessionUser = await fetchAppUserFromSession();
        if (isMounted && sessionUser) {
          setUser(sessionUser.user);
          setToken(sessionUser.token);
        } else if (isMounted) {
          logout();
        }
      } catch (err) {
        console.error('[v0] Auth initialization failed:', err);
        if (isMounted) logout();
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeAuth();

    /**
     * Listen for Supabase auth state changes (login, logout, token refresh).
     * This ensures the app stays in sync with Supabase Auth.
     */
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMounted) return;

        console.log('[v0] Auth state change event:', event);

        // User signed out, or session ended
        if (!session || event === 'SIGNED_OUT' || event === 'USER_DELETED') {
          console.log('[v0] User logged out or deleted');
          logout();
          return;
        }

        // User session is still valid, sync with app database
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          try {
            const sessionUser = await fetchAppUserFromSession();
            if (sessionUser) {
              setUser(sessionUser.user);
              setToken(sessionUser.token);
            } else {
              logout();
            }
          } catch (err) {
            console.error('[v0] Failed to sync session:', err);
            logout();
          }
        }
      }
    );

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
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
    try {
      await signOutFromSupabase();
    } catch (err) {
      console.error('[v0] Sign out error:', err);
    } finally {
      logout();
      router.push('/auth/login');
    }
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
