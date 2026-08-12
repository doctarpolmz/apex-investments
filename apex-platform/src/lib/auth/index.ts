import type { AuthUser, UserRole } from '@/types';
import { signOutFromSupabase } from './supabase-auth';

/**
 * Sign out the current user — clears local token
 */
export async function signOut(): Promise<void> {
  await signOutFromSupabase();
}

/**
 * Re-export auth helpers for convenience
 */
export { signInWithSupabaseAuth, fetchAppUserFromSession } from './supabase-auth';
/**
 * Role-based Permission System
 * Defines which permissions are granted to each user role.
 * Used by hasPermission() to check access control.
 */
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN: ['*'],
  CHAIRPERSON: [
    'members:read', 'members:write', 'finance:read', 'finance:approve',
    'elections:manage', 'governance:manage', 'investments:approve',
    'reports:read', 'documents:manage', 'compliance:manage',
    'meetings:manage', 'notifications:send',
  ],
  VICE_CHAIRPERSON: [
    'members:read', 'members:write', 'finance:read',
    'elections:manage', 'governance:read', 'investments:read',
    'reports:read', 'documents:read', 'meetings:manage',
  ],
  SECRETARY: [
    'members:read', 'members:write', 'documents:manage',
    'meetings:manage', 'governance:read', 'reports:read',
    'notifications:send',
  ],
  ASSISTANT_SECRETARY: [
    'members:read', 'documents:read', 'meetings:read',
    'governance:read',
  ],
  TREASURER: [
    'finance:read', 'finance:write', 'finance:approve',
    'members:read', 'reports:read', 'reports:generate',
    'documents:read', 'investments:read',
  ],
  INVESTMENT_OFFICER: [
    'investments:read', 'investments:write', 'investments:propose',
    'finance:read', 'reports:read', 'documents:read',
  ],
  COMPLIANCE_OFFICER: [
    'compliance:read', 'compliance:write', 'members:read',
    'governance:read', 'documents:read', 'reports:read',
    'audit:read',
  ],
  AUDITOR: [
    'audit:read', 'finance:read', 'members:read',
    'reports:read', 'documents:read', 'transactions:read',
  ],
  COMMITTEE_MEMBER: [
    'members:read', 'finance:read', 'reports:read',
    'documents:read', 'meetings:read',
  ],
  PROBATIONARY_MEMBER: [
    'members:self', 'finance:self', 'documents:public',
  ],
  ACTIVE_MEMBER: [
    'members:read', 'finance:self', 'elections:vote',
    'documents:read', 'meetings:read', 'reports:self',
  ],
  VIEWER: ['members:read', 'reports:read', 'documents:public'],
};

/**
 * Check if a user has a specific permission
 * @param user - The authenticated user
 * @param permission - Permission string to check (e.g. "members:read", "finance:*")
 * @returns true if the user has the permission, false otherwise
 */
export function hasPermission(user: AuthUser, permission: string): boolean {
  if (user.permissions.includes('*')) return true;
  if (user.permissions.includes(permission)) return true;
  // Check wildcard module permission e.g. "finance:*"
  const [module] = permission.split(':');
  return user.permissions.includes(`${module}:*`);
}

/**
 * Guard function: throws if user lacks a permission
 * @param user - The authenticated user (or null)
 * @param permission - Permission string to require
 * @throws Error if user is not authenticated or lacks permission
 */
export function requirePermission(user: AuthUser | null, permission: string): void {
  if (!user) throw new Error('Unauthenticated');
  if (!hasPermission(user, permission)) {
    throw new Error(`Insufficient permissions: ${permission} required`);
  }
}
