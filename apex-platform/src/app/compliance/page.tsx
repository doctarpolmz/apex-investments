'use client';
import { useState, useMemo } from 'react';
import { Scale, AlertTriangle, Shield, FileText, Plus, Eye, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/formatters';
import { useConflictDeclarations, useDisciplinaryCases } from '@/hooks';

const STATUS_COLORS: Record<string, string> = {
  DECLARED: 'bg-amber-500/10 text-amber-500',
  RESOLVED: 'bg-emerald-500/10 text-emerald-500',
  HEARING_SCHEDULED: 'bg-blue-500/10 text-blue-500',
  CLOSED: 'bg-muted text-muted-foreground',
  UNDER_INVESTIGATION: 'bg-red-500/10 text-red-500',
};

export default function CompliancePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'conflicts' | 'disciplinary'>('overview');
  const { data: conflicts = [], isLoading: conflictsLoading } = useConflictDeclarations();
  const { data: disciplinary = [], isLoading: disciplinaryLoading } = useDisciplinaryCases();

  const stats = useMemo(() => ({
    activeConflicts: conflicts.filter((c: any) => c.status === 'DECLARED').length,
    resolvedConflicts: conflicts.filter((c: any) => c.status === 'RESOLVED').length,
    openCases: disciplinary.filter((d: any) => d.status !== 'CLOSED').length,
    closedCases: disciplinary.filter((d: any) => d.status === 'CLOSED').length,
  }), [conflicts, disciplinary]);

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Scale className="h-6 w-6 text-apex-gold" /> Compliance & Ethics
          </h1>
          <p className="text-muted-foreground text-sm">Conflict of interest, disciplinary cases, and ethics monitoring</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light w-fit">
          <Plus className="h-4 w-4" /> Declare Conflict
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Conflicts', value: stats.activeConflicts, color: 'text-amber-500', icon: AlertTriangle },
          { label: 'Resolved Conflicts', value: stats.resolvedConflicts, color: 'text-emerald-500', icon: CheckCircle },
          { label: 'Open Cases', value: stats.openCases, color: 'text-red-500', icon: Shield },
          { label: 'Closed Cases', value: stats.closedCases, color: 'text-blue-500', icon: FileText },
        ].map(s => (
          <div key={s.label} className="apex-card p-4">
            <div className="flex items-center gap-3">
              <s.icon className={cn('h-5 w-5', s.color)} />
              <div>
                <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        {(['overview', 'conflicts', 'disciplinary'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={cn('px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
              activeTab === t ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground')}
          >{t === 'conflicts' ? 'Conflicts of Interest' : t === 'disciplinary' ? 'Disciplinary Cases' : t}</button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /> Recent Conflict Declarations</h3>
            <div className="space-y-3">
              {conflictsLoading ? (
                <div className="text-xs text-muted-foreground/60">Loading conflicts...</div>
              ) : conflicts.length > 0 ? (
                conflicts.slice(0, 5).map((c: any) => (
                  <div key={c.id} className="p-3 rounded-lg border hover:bg-muted/50">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-sm">{c.member_name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{c.matter}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">{formatDate(c.declared_at)}</div>
                      </div>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[c.status])}>{c.status}</span>
                    </div>
                    {c.resolution && (
                      <div className="mt-2 text-xs text-emerald-500">Resolution: {c.resolution}</div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-xs text-muted-foreground/60">No conflict declarations</div>
              )}
            </div>
          </div>

          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Shield className="h-4 w-4 text-red-500" /> Disciplinary Cases</h3>
            <div className="space-y-3">
              {disciplinaryLoading ? (
                <div className="text-xs text-muted-foreground/60">Loading cases...</div>
              ) : disciplinary.length > 0 ? (
                disciplinary.slice(0, 5).map((d: any) => (
                  <div key={d.id} className="p-3 rounded-lg border hover:bg-muted/50">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-sm">{d.case_number}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{d.member_name} — {d.allegation}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">{formatDate(d.created_at)}</div>
                      </div>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[d.status] || 'bg-muted text-muted-foreground')}>{d.status}</span>
                    </div>
                    {d.hearing_date && (
                      <div className="mt-2 text-xs text-blue-500">Hearing: {formatDate(d.hearing_date)}</div>
                    )}
                    {d.determination && (
                      <div className="mt-2 text-xs text-emerald-500">Determination: {d.determination}</div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-xs text-muted-foreground/60">No disciplinary cases</div>
              )}
            </div>
          </div>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[d.status])}>{d.status.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Conflicts detail */}
      {activeTab === 'conflicts' && (
        <div className="apex-card overflow-hidden">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="font-semibold">Conflict of Interest Register</h3>
            <span className="text-xs text-muted-foreground">Constitution requires all conflicts to be disclosed immediately</span>
          </div>
          <div className="divide-y">
            {MOCK_CONFLICTS.map(c => (
              <div key={c.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{c.memberName}</span>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full', STATUS_COLORS[c.status])}>{c.status}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <strong>Matter:</strong> {c.matter}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      <strong>Relationship:</strong> {c.relationship}
                    </div>
                    {c.resolution && (
                      <div className="text-sm text-emerald-500 mt-1">
                        <strong>Resolution:</strong> {c.resolution}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground/60 mt-2">Declared: {formatDate(c.declaredAt)}</div>
                  </div>
                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground border rounded-lg px-3 py-1.5">
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disciplinary detail */}
      {activeTab === 'disciplinary' && (
        <div className="apex-card overflow-hidden">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="font-semibold">Disciplinary Case Register</h3>
            <button className="flex items-center gap-1.5 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted">
              <Plus className="h-3.5 w-3.5" /> File Case
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="apex-table">
              <thead>
                <tr>
                  <th>Case No.</th>
                  <th>Allegation</th>
                  <th>Status</th>
                  <th>Hearing Date</th>
                  <th>Outcome</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_DISCIPLINARY.map(d => (
                  <tr key={d.id}>
                    <td><span className="font-mono text-xs">{d.caseNumber}</span></td>
                    <td className="max-w-xs"><span className="text-sm line-clamp-2">{d.allegation}</span></td>
                    <td>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[d.status])}>
                        {d.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="text-sm text-muted-foreground">{d.hearingDate ? formatDate(d.hearingDate) : '—'}</td>
                    <td className="text-sm">{d.determination ?? '—'}</td>
                    <td>
                      <button className="p-1.5 rounded hover:bg-muted"><Eye className="h-3.5 w-3.5 text-muted-foreground" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
