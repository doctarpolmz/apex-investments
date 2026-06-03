'use client';
import { useState } from 'react';
import { FileText, Plus, CheckCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader, StatusBadge, ConfirmDialog } from '@/components/shared';
import { formatDate } from '@/utils/formatters';
import { toast } from 'sonner';

const RESOLUTIONS = [
  { id:'1', number:'RES-2026-001', title:'Approval of Q1 2026 Financial Statements', type:'FINANCIAL', status:'PASSED', votesFor:17, votesAgainst:1, votesAbstain:0, date:'2026-04-26', meetingTitle:'April 2026 MGM' },
  { id:'2', number:'RES-2026-002', title:'Investment in Kyebando Residential Complex', type:'INVESTMENT', status:'PASSED', votesFor:15, votesAgainst:3, votesAbstain:0, date:'2026-04-26', meetingTitle:'April 2026 MGM' },
  { id:'3', number:'RES-2026-003', title:'FY2025 Dividend Declaration — UGX 6,137/unit', type:'FINANCIAL', status:'PASSED', votesFor:17, votesAgainst:0, votesAbstain:1, date:'2026-04-26', meetingTitle:'April 2026 MGM' },
  { id:'4', number:'RES-2026-004', title:'Amendment to Late Penalty Rate', type:'ADMINISTRATIVE', status:'FAILED', votesFor:6, votesAgainst:12, votesAbstain:0, date:'2026-03-28', meetingTitle:'March 2026 MGM' },
  { id:'5', number:'RES-2026-005', title:'Appointment of External Auditor for FY2026', type:'ADMINISTRATIVE', status:'PASSED', votesFor:18, votesAgainst:0, votesAbstain:0, date:'2026-04-26', meetingTitle:'April 2026 MGM' },
];

const TYPE_COLORS: Record<string,string> = {
  FINANCIAL:'bg-emerald-500/10 text-emerald-500', INVESTMENT:'bg-apex-gold/10 text-apex-gold',
  ADMINISTRATIVE:'bg-blue-500/10 text-blue-500', CONSTITUTIONAL:'bg-purple-500/10 text-purple-500',
  MEMBERSHIP:'bg-cyan-500/10 text-cyan-500', DISCIPLINARY:'bg-red-500/10 text-red-500',
};

export default function ResolutionsPage() {
  const [filter, setFilter] = useState('');
  const filtered = RESOLUTIONS.filter(r => !filter || r.status === filter);
  const stats = { total:RESOLUTIONS.length, passed:RESOLUTIONS.filter(r=>r.status==='PASSED').length, failed:RESOLUTIONS.filter(r=>r.status==='FAILED').length };

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Resolutions" subtitle="All resolutions passed or rejected at meetings" icon={FileText}
          actions={<button onClick={()=>toast.info('Open meeting to record resolution')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"><Plus className="h-4 w-4"/>Record Resolution</button>}
        />
        <div className="grid grid-cols-3 gap-4">
          {[{l:'Total',v:stats.total,c:'text-foreground'},{l:'Passed',v:stats.passed,c:'text-emerald-500'},{l:'Failed',v:stats.failed,c:'text-red-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="flex gap-2">
          {['','PASSED','FAILED','PROPOSED'].map(s=>(
            <button key={s} onClick={()=>setFilter(s)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border',filter===s?'bg-apex-gold text-apex-navy border-apex-gold':'hover:bg-muted')}>{s||'All'}</button>
          ))}
        </div>
        <div className="apex-card overflow-hidden">
          <table className="apex-table">
            <thead><tr><th>Number</th><th>Resolution</th><th>Type</th><th>Votes</th><th>Result</th><th>Meeting</th><th>Date</th></tr></thead>
            <tbody>
              {filtered.map(r=>(
                <tr key={r.id}>
                  <td className="font-mono text-xs">{r.number}</td>
                  <td className="text-sm max-w-xs"><div className="line-clamp-2">{r.title}</div></td>
                  <td><span className={cn('text-xs px-2 py-0.5 rounded-full font-medium',TYPE_COLORS[r.type]??'bg-muted')}>{r.type}</span></td>
                  <td className="text-xs text-muted-foreground">{r.votesFor}✓ {r.votesAgainst}✗ {r.votesAbstain}−</td>
                  <td>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 w-fit',
                      r.status==='PASSED'?'bg-emerald-500/10 text-emerald-500':'bg-red-500/10 text-red-500')}>
                      {r.status==='PASSED'?<CheckCircle className="h-3 w-3"/>:<XCircle className="h-3 w-3"/>}{r.status}
                    </span>
                  </td>
                  <td className="text-xs text-muted-foreground">{r.meetingTitle}</td>
                  <td className="text-xs text-muted-foreground">{formatDate(r.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
