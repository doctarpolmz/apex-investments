'use client';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import { generateId } from '@/lib/utils';

interface AuditLog {
  id: string;
  userId?: string;
  userEmail?: string;
  action: string;
  module: string;
  entityType?: string;
  entityId?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ipAddress?: string;
  timestamp: string;
  hash?: string;
}

// Immutable audit log writer
export async function writeAuditLog(data: {
  action: string;
  module: string;
  entityType?: string;
  entityId?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  userId?: string;
}) {
  const timestamp = new Date().toISOString();
  // Create a simple tamper-evident hash of the log entry
  const content = JSON.stringify({ ...data, timestamp });
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content))
    .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));

  await supabase.from('audit_logs').insert({
    id: generateId(),
    user_id: data.userId,
    action: data.action,
    module: data.module,
    entity_type: data.entityType,
    entity_id: data.entityId,
    old_values: data.oldValues,
    new_values: data.newValues,
    timestamp,
    hash: `sha256:${hash}`,
  });
}

export function useAuditLogs(filters?: {
  module?: string;
  action?: string;
  userId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async (): Promise<AuditLog[]> => {
      let query = supabase
        .from('audit_logs')
        .select('*, user:users(email, full_name)')
        .order('timestamp', { ascending: false })
        .limit(filters?.limit ?? 100);

      if (filters?.module) query = query.eq('module', filters.module);
      if (filters?.action) query = query.eq('action', filters.action);
      if (filters?.userId) query = query.eq('user_id', filters.userId);
      if (filters?.dateFrom) query = query.gte('timestamp', filters.dateFrom);
      if (filters?.dateTo) query = query.lte('timestamp', filters.dateTo);

      const { data } = await query;
      return (data ?? []).map((log: Record<string, unknown>) => ({
        ...log,
        userEmail: (log.user as { email: string })?.email,
      })) as AuditLog[];
    },
    staleTime: 30_000,
  });
}

// Verify audit log integrity (tamper detection)
export async function verifyAuditLogIntegrity(log: AuditLog): Promise<boolean> {
  if (!log.hash) return false;
  const { hash: _, ...data } = log;
  const content = JSON.stringify({ ...data, timestamp: log.timestamp });
  const expectedHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content))
    .then(buf => `sha256:${Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')}`);
  return log.hash === expectedHash;
}
