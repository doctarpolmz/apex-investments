import type { AuthUser, LoginCredentials, UserRole } from '@/types';

// ── Permission map ────────────────────────────────────────────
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

export function hasPermission(user: AuthUser, permission: string): boolean {
  if (user.permissions.includes('*')) return true;
  if (user.permissions.includes(permission)) return true;
  // Check wildcard module permission e.g. "finance:*"
  const [module] = permission.split(':');
  return user.permissions.includes(`${module}:*`);
}

export function requirePermission(user: AuthUser | null, permission: string): void {
  if (!user) throw new Error('Unauthenticated');
  if (!hasPermission(user, permission)) {
    throw new Error(`Insufficient permissions: ${permission} required`);
  }
}

// ── Legacy: Client-side auth actions (DEPRECATED) ────────────────
// ⚠️  Use signInWithSupabaseAuth() from lib/auth/supabase-auth.ts instead
// This function is kept for backward compatibility only.
// It bypasses Supabase Auth and uses custom JWT + Prisma.
export async function signIn(credentials: LoginCredentials): Promise<{ user: AuthUser; token: string }> {
  console.warn('⚠️  signIn() is deprecated. Use signInWithSupabaseAuth() instead.');
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Login failed');
  }

  return res.json();
}

export async function signOut(): Promise<void> {
  // JWT is stateless, clear on client
  localStorage.removeItem('apex-auth');
}

export async function getSessionUser(): Promise<AuthUser | null> {
  // This would be implemented if you store user in localStorage/session
  return null;
}

// ── Demo / offline auth ───────────────────────────────────────
export const DEMO_USERS: AuthUser[] = [
  {
    id: 'demo-1', email: 'chairperson@apex.ug', fullName: 'David Kamya',
    role: 'CHAIRPERSON', mfaEnabled: false,
    permissions: ROLE_PERMISSIONS.CHAIRPERSON,
  },
  {
    id: 'demo-2', email: 'treasurer@apex.ug', fullName: 'Sarah Nakato',
    role: 'TREASURER', mfaEnabled: false,
    permissions: ROLE_PERMISSIONS.TREASURER,
  },
  {
    id: 'demo-3', email: 'member@apex.ug', fullName: 'Robert Ssemakula',
    role: 'ACTIVE_MEMBER', mfaEnabled: false,
    permissions: ROLE_PERMISSIONS.ACTIVE_MEMBER,
  },
  {
    id: 'demo-4', email: 'auditor@apex.ug', fullName: 'Grace Achieng',
    role: 'AUDITOR', mfaEnabled: false,
    permissions: ROLE_PERMISSIONS.AUDITOR,
  },
];

export function demoSignIn(email: string, password: string): AuthUser | null {
  if (password !== 'demo1234') return null;
  return DEMO_USERS.find(u => u.email === email) ?? null;
}
