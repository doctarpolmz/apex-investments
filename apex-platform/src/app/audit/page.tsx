'use client';
import { useState } from 'react';
import { Search, Download, Shield, Activity, Filter, Eye, Lock, AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/utils/formatters';
import { useAuditLogs } from '@/hooks';

const MODULE_COLORS: Record<string, string> = {
  AUTH: 'bg-blue-500/10 text-blue-500',
  MEMBER: 'bg-purple-500/10 text-purple-500',
  FINANCE: 'bg-emerald-500/10 text-emerald-500',
  ELECTION: 'bg-apex-gold/10 text-apex-gold',
  INVESTMENT: 'bg-cyan-500/10 text-cyan-500',
  GOVERNANCE: 'bg-orange-500/10 text-orange-500',
  COMPLIANCE: 'bg-red-500/10 text-red-500',
  DOCUMENT: 'bg-slate-500/10 text-slate-400',
  SYSTEM: 'bg-gray-500/10 text-gray-400',
};

const ACTION_ICONS: Record<string, React.ElementType> = {
  LOGIN: Shield,
  LOGOUT: Shield,
  CREATE: CheckCircle,
  UPDATE: Activity,
  DELETE: AlertTriangle,
  APPROVE: CheckCircle,
  REJECT: AlertTriangle,
  EXPORT: Download,
  VIEW: Eye,
};

export default function AuditPage() {
  const { data: logs = [], isLoading } = useAuditLogs();
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const filtered = logs.filter((l: any) => {
    const q = search.toLowerCase();
    const matchSearch = !search || (l.user_email || '').toLowerCase().includes(q) || (l.action || '').includes(q.toUpperCase()) || (l.entity_type || '').toLowerCase().includes(q);
    const matchModule = !moduleFilter || l.module === moduleFilter;
    const matchAction = !actionFilter || l.action === actionFilter;
    return matchSearch && matchModule && matchAction;
  });

  const modules = [...new Set(logs.map((l: any) => l.module))];
  const actions = [...new Set(logs.map((l: any) => l.action))];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Search className="h-6 w-6 text-apex-gold" /> Audit Logs
          </h1>
          <p className="text-muted-foreground text-sm">Immutable tamper-proof activity logs for all platform actions</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted w-fit">
          <Download className="h-4 w-4" /> Export Logs
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: logs.length, color: 'text-foreground' },
          { label: 'Today', value: logs.filter((l: any) => {
            const date = new Date(l.created_at).toISOString().split('T')[0];
            const today = new Date().toISOString().split('T')[0];
            return date === today;
          }).length, color: 'text-apex-gold' },
          { label: 'High-Risk Actions', value: logs.filter((l: any) => ['DELETE', 'APPROVE', 'REJECT'].includes(l.action)).length, color: 'text-red-500' },
          { label: 'Modules Covered', value: modules.length, color: 'text-emerald-500' },
        ].map(s => (
          <div key={s.label} className="apex-card p-4 text-center">
            <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="apex-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by user, action, entity..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <select value={moduleFilter} onChange={e => setModuleFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring">
            <option value="">All Modules</option>
            {modules.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={actionFilter} onChange={e => setActionFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring">
            <option value="">All Actions</option>
            {actions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </div>

      {/* Log table */}
      <div className="apex-card overflow-hidden">
        <div className="p-4 border-b flex items-center gap-2">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">All logs are cryptographically hashed and tamper-evident</span>
        </div>
        <div className="overflow-x-auto">
          <table className="apex-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Module</th>
                <th>Entity</th>
                <th>IP Address</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(log => {
                const ActionIcon = ACTION_ICONS[log.action] ?? Activity;
                return (
                  <tr key={log.id}>
                    <td>
                      <div className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                        {formatDateTime(log.created_at)}
                      </div>
                    </td>
                    <td>
                      <div className="text-sm">{log.user_email}</div>
                    </td>
                    <td>
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
                        log.action === 'DELETE' ? 'bg-red-500/10 text-red-500'
                          : log.action === 'APPROVE' ? 'bg-emerald-500/10 text-emerald-500'
                          : log.action === 'CREATE' ? 'bg-blue-500/10 text-blue-500'
                          : log.action === 'UPDATE' ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-muted text-muted-foreground'
                      )}>
                        <ActionIcon className="h-3 w-3" />
                        {log.action}
                      </span>
                    </td>
                    <td>
                      <span className={cn('px-2 py-0.5 rounded text-xs font-medium', MODULE_COLORS[log.module] ?? 'bg-muted text-muted-foreground')}>
                        {log.module}
                      </span>
                    </td>
                    <td>
                      <div className="text-sm">{log.entity_type}</div>
                      {log.entity_id && <div className="text-xs font-mono text-muted-foreground">{log.entity_id}</div>}
                    </td>
                    <td>
                      <span className="text-xs font-mono text-muted-foreground">{log.ip_address}</span>
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedLog(null)} />
          <div className="relative apex-card p-6 max-w-lg w-full z-10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Shield className="h-4 w-4 text-apex-gold" /> Audit Log Detail
              </h3>
              <button onClick={() => setSelectedLog(null)} className="text-muted-foreground hover:text-foreground text-xl leading-none">×</button>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ['Timestamp', formatDateTime(selectedLog.created_at)],
                ['User', selectedLog.user_email],
                ['Action', selectedLog.action],
                ['Module', selectedLog.module],
                ['Entity Type', selectedLog.entity_type],
                ['Entity ID', selectedLog.entity_id ?? '—'],
                ['IP Address', selectedLog.ip_address],
                ['Hash', selectedLog.hash],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b pb-2 last:border-0">
                  <span className="text-muted-foreground">{k}</span>
                  <span className={cn('font-medium text-right max-w-xs truncate font-mono text-xs')}>{v}</span>
                </div>
              ))}
              {selectedLog.old_values && (
                <div>
                  <div className="text-muted-foreground mb-1">Before</div>
                  <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto max-h-32">{JSON.stringify(selectedLog.old_values, null, 2)}</pre>
                </div>
              )}
              {selectedLog.new_values && (
                <div>
                  <div className="text-muted-foreground mb-1">After</div>
                  <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto max-h-32">{JSON.stringify(selectedLog.new_values, null, 2)}</pre>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-500">
              <Lock className="h-3.5 w-3.5" />
              This record is cryptographically sealed and cannot be modified
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
