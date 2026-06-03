'use client';
import { Building2, Users, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const COMMITTEES = [
  { name: 'Executive Committee', type: 'EXECUTIVE', members: 5, isActive: true, description: 'Governing executive body of the syndicate' },
  { name: 'Investment Sub-Committee', type: 'INVESTMENT', members: 4, isActive: true, description: 'Reviews and recommends investment proposals' },
  { name: 'Audit & Finance Committee', type: 'AUDIT_FINANCE', members: 3, isActive: true, description: 'Oversees financial controls and audit functions' },
  { name: 'Membership & Admissions', type: 'MEMBERSHIP_ADMISSIONS', members: 3, isActive: true, description: 'Reviews and approves membership applications' },
  { name: 'Disciplinary Committee', type: 'DISCIPLINARY', members: 3, isActive: true, description: 'Handles disciplinary and ethics matters' },
];

const RECENT_RESOLUTIONS = [
  { id: '1', title: 'Approval of Q1 2026 Financial Statements', type: 'FINANCIAL', result: 'PASSED', votesFor: 17, votesAgainst: 1, date: '2026-04-26' },
  { id: '2', title: 'Investment in Mubende Poultry Farm', type: 'INVESTMENT', result: 'PASSED', votesFor: 15, votesAgainst: 3, date: '2026-04-26' },
  { id: '3', title: 'Amendment to Penalty Policy', type: 'ADMINISTRATIVE', result: 'PASSED', votesFor: 18, votesAgainst: 0, date: '2026-03-28' },
];

export default function GovernancePage() {
  return (
    <div className="space-y-6 pb-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Building2 className="h-6 w-6 text-apex-gold" /> Governance
        </h1>
        <p className="text-muted-foreground text-sm">Committees, resolutions, and constitutional management</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Committees', value: COMMITTEES.length, color: 'text-apex-gold' },
          { label: 'Active Members', value: 5, color: 'text-emerald-500' },
          { label: 'Resolutions (YTD)', value: RECENT_RESOLUTIONS.length, color: 'text-blue-500' },
          { label: 'Constitution Version', value: 'v1.0', color: 'text-purple-500' },
        ].map(s => (
          <div key={s.label} className="apex-card p-4 text-center">
            <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="apex-card p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Users className="h-4 w-4 text-apex-gold" /> Committees</h3>
          <div className="space-y-3">
            {COMMITTEES.map(c => (
              <div key={c.name} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <div>
                  <div className="font-medium text-sm">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.description}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{c.members} members</div>
                </div>
                <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
        <div className="apex-card p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><FileText className="h-4 w-4 text-apex-gold" /> Recent Resolutions</h3>
          <div className="space-y-3">
            {RECENT_RESOLUTIONS.map(r => (
              <div key={r.id} className="p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-medium text-sm">{r.title}</div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full flex-shrink-0', r.result === 'PASSED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500')}>{r.result}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">{r.votesFor} for · {r.votesAgainst} against · {r.date}</div>
              </div>
            ))}
          </div>
          <Link href="/governance/resolutions">
            <span className="block text-center text-xs text-muted-foreground hover:text-foreground mt-3 cursor-pointer">View all resolutions →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
