/**
 * API Client — replaces Supabase calls in hooks.
 * All data flows through Next.js API routes → Prisma → MySQL.
 */

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('apex_token');
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed: ${res.status}`);
  return data;
}

// ── Members ───────────────────────────────────────────────────
export const membersApi = {
  list: (params?: { status?: string; search?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.search) q.set('search', params.search);
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    return apiFetch<{ data: unknown[]; total: number }>(`/api/members?${q}`);
  },
  create: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/members', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Finance ───────────────────────────────────────────────────
export const financeApi = {
  summary: () => apiFetch<{ data: unknown }>('/api/finance'),
  nav: () => apiFetch<{ data: unknown[] }>('/api/finance?type=nav'),
  contributions: (params?: { memberId?: string; period?: string; status?: string }) => {
    const q = new URLSearchParams({ type: 'contributions' });
    if (params?.memberId) q.set('memberId', params.memberId);
    if (params?.period) q.set('period', params.period);
    if (params?.status) q.set('status', params.status);
    return apiFetch<{ data: unknown[] }>(`/api/finance?${q}`);
  },
  penalties: (params?: { memberId?: string; status?: string }) => {
    const q = new URLSearchParams({ type: 'penalties' });
    if (params?.memberId) q.set('memberId', params.memberId);
    if (params?.status) q.set('status', params.status);
    return apiFetch<{ data: unknown[] }>(`/api/finance?${q}`);
  },
  transactions: () => apiFetch<{ data: unknown[] }>('/api/finance?type=transactions'),
  accounts: () => apiFetch<{ data: unknown[] }>('/api/finance?type=accounts'),
  dividends: () => apiFetch<{ data: unknown[] }>('/api/finance?type=dividends'),
  units: () => apiFetch<{ data: unknown[] }>('/api/finance?type=units'),
  recordContribution: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown; unitsAllocated: number }>('/api/finance?action=contribution', { method: 'POST', body: JSON.stringify(body) }),
  recordNav: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/finance?action=nav', { method: 'POST', body: JSON.stringify(body) }),
  recordPenalty: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/finance?action=penalty', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Investments ───────────────────────────────────────────────
export const investmentsApi = {
  list: (status?: string) => {
    const q = new URLSearchParams();
    if (status) q.set('status', status);
    return apiFetch<{ data: unknown[]; summary: unknown }>(`/api/investments?${q}`);
  },
  proposals: (status?: string) => {
    const q = new URLSearchParams({ type: 'proposals' });
    if (status) q.set('status', status);
    return apiFetch<{ data: unknown[] }>(`/api/investments?${q}`);
  },
  submitProposal: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/investments', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Meetings ──────────────────────────────────────────────────
export const meetingsApi = {
  list: (params?: { status?: string; upcoming?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.upcoming) q.set('upcoming', 'true');
    return apiFetch<{ data: unknown[] }>(`/api/meetings?${q}`);
  },
  create: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/meetings', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Elections ─────────────────────────────────────────────────
export const electionsApi = {
  list: (status?: string) => {
    const q = new URLSearchParams();
    if (status) q.set('status', status);
    return apiFetch<{ data: unknown[] }>(`/api/elections?${q}`);
  },
  create: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/elections', { method: 'POST', body: JSON.stringify(body) }),
  castVote: (id: string, body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>(`/api/elections/${id}/vote`, { method: 'POST', body: JSON.stringify(body) }),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardApi = {
  metrics: () => apiFetch<{ data: unknown; navTrend: unknown[] }>('/api/dashboard'),
};

// ── Documents ─────────────────────────────────────────────────
export const documentsApi = {
  list: (params?: { type?: string; category?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.type) q.set('type', params.type);
    if (params?.category) q.set('category', params.category);
    if (params?.search) q.set('search', params.search);
    return apiFetch<{ data: unknown[] }>(`/api/documents?${q}`);
  },
  create: (body: Record<string, unknown>) =>
    apiFetch<{ data: unknown }>('/api/documents', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Compliance ────────────────────────────────────────────────
export const complianceApi = {
  conflicts: () => apiFetch<{ data: unknown[] }>('/api/compliance?type=conflicts'),
  disciplinary: () => apiFetch<{ data: unknown[] }>('/api/compliance?type=disciplinary'),
};

// ── Audit ─────────────────────────────────────────────────────
export const auditApi = {
  logs: (params?: { page?: number; module?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.module) q.set('module', params.module);
    return apiFetch<{ data: unknown[]; total: number }>(`/api/audit?${q}`);
  },
};
