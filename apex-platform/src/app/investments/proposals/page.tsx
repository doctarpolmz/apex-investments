'use client';
import { useState } from 'react';
import { ClipboardList, Plus, Eye, CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { formatDate, formatCompactCurrency, investmentCategoryLabel, categoryColor } from '@/utils/formatters';
import { AppLayout } from '@/components/layout/AppLayout';
import type { ProposalStatus } from '@/types';

const STATUS_CONFIG: Record<ProposalStatus, { color: string; icon: React.ElementType; label: string }> = {
  SUBMITTED: { color: 'bg-blue-500/10 text-blue-500', icon: Clock, label: 'Submitted' },
  UNDER_TECHNICAL_SCREENING: { color: 'bg-purple-500/10 text-purple-500', icon: Clock, label: 'Screening' },
  UNDER_DUE_DILIGENCE: { color: 'bg-amber-500/10 text-amber-500', icon: Clock, label: 'Due Diligence' },
  PENDING_VOTE: { color: 'bg-apex-gold/10 text-apex-gold', icon: Clock, label: 'Pending Vote' },
  APPROVED: { color: 'bg-emerald-500/10 text-emerald-500', icon: CheckCircle, label: 'Approved' },
  REJECTED: { color: 'bg-red-500/10 text-red-500', icon: XCircle, label: 'Rejected' },
  WITHDRAWN: { color: 'bg-gray-500/10 text-gray-400', icon: XCircle, label: 'Withdrawn' },
  DEFERRED: { color: 'bg-yellow-500/10 text-yellow-500', icon: Clock, label: 'Deferred' },
};

const MOCK_PROPOSALS = [
  { id: '1', proposalNumber: 'AIS-INV-001', title: 'Namugongo Commercial Plot', category: 'REAL_ESTATE_URBAN', proposedBy: 'David Kamya', location: 'Namugongo, Wakiso', capitalRequired: 7500000, projectedROI: 15, status: 'APPROVED' as ProposalStatus, submittedAt: '2026-02-10' },
  { id: '2', proposalNumber: 'AIS-INV-002', title: 'Mubende Poultry Farm Partnership', category: 'AGRIBUSINESS', proposedBy: 'Sarah Nakato', location: 'Mubende District', capitalRequired: 4000000, projectedROI: 22, status: 'APPROVED' as ProposalStatus, submittedAt: '2026-03-01' },
  { id: '3', proposalNumber: 'AIS-INV-003', title: 'Kyebando Residential Complex', category: 'REAL_ESTATE_URBAN', proposedBy: 'Robert Ssemakula', location: 'Kyebando, Kampala', capitalRequired: 12000000, projectedROI: 18, status: 'UNDER_DUE_DILIGENCE' as ProposalStatus, submittedAt: '2026-04-15' },
  { id: '4', proposalNumber: 'AIS-INV-004', title: 'Lira Grain Storage Facility', category: 'AGRIBUSINESS', proposedBy: 'Grace Achieng', location: 'Lira District', capitalRequired: 6000000, projectedROI: 20, status: 'UNDER_TECHNICAL_SCREENING' as ProposalStatus, submittedAt: '2026-05-01' },
  { id: '5', proposalNumber: 'AIS-INV-005', title: 'DFCU Bank Fixed Deposit', category: 'FIXED_DEPOSIT', proposedBy: 'Treasurer', location: 'Kampala', capitalRequired: 5000000, projectedROI: 16, status: 'PENDING_VOTE' as ProposalStatus, submittedAt: '2026-05-20' },
];

const PIPELINE_STAGES: ProposalStatus[] = ['SUBMITTED', 'UNDER_TECHNICAL_SCREENING', 'UNDER_DUE_DILIGENCE', 'PENDING_VOTE', 'APPROVED'];

export default function ProposalsPage() {
  const [filter, setFilter] = useState<ProposalStatus | ''>('');

  const filtered = MOCK_PROPOSALS.filter(p => !filter || p.status === filter);

  const pipelineCounts = PIPELINE_STAGES.reduce<Record<string, number>>((acc, s) => {
    acc[s] = MOCK_PROPOSALS.filter(p => p.status === s).length;
    return acc;
  }, {});

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardList className="h-6 w-6 text-apex-gold" /> Investment Proposals
            </h1>
            <p className="text-muted-foreground text-sm">Submit, track, and manage investment proposals through the approval pipeline</p>
          </div>
          <Link href="/investments/proposals/create">
            <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light cursor-pointer">
              <Plus className="h-4 w-4" /> Submit Proposal
            </span>
          </Link>
        </div>

        {/* Pipeline visualization */}
        <div className="apex-card p-5">
          <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wide">Investment Pipeline</h3>
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {PIPELINE_STAGES.map((stage, i) => {
              const config = STATUS_CONFIG[stage];
              const count = pipelineCounts[stage] ?? 0;
              return (
                <div key={stage} className="flex items-center flex-shrink-0">
                  <button
                    onClick={() => setFilter(filter === stage ? '' : stage)}
                    className={cn(
                      'flex flex-col items-center px-4 py-3 rounded-xl border-2 transition-all min-w-[100px]',
                      filter === stage ? 'border-apex-gold bg-apex-gold/10' : 'border-border hover:border-muted-foreground/50'
                    )}
                  >
                    <config.icon className={cn('h-5 w-5 mb-1', config.color.split(' ')[1])} />
                    <div className="text-lg font-bold">{count}</div>
                    <div className="text-[10px] text-muted-foreground text-center">{config.label}</div>
                  </button>
                  {i < PIPELINE_STAGES.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Proposals list */}
        <div className="space-y-4">
          {filtered.map(proposal => {
            const config = STATUS_CONFIG[proposal.status];
            return (
              <div key={proposal.id} className="apex-card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: categoryColor(proposal.category) + '20' }}>
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: categoryColor(proposal.category) }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-muted-foreground">{proposal.proposalNumber}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                        style={{ backgroundColor: categoryColor(proposal.category) + '20', color: categoryColor(proposal.category) }}>
                        {investmentCategoryLabel(proposal.category)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-sm">{proposal.title}</h3>
                    <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                      <span>by {proposal.proposedBy}</span>
                      <span>📍 {proposal.location}</span>
                      <span>Capital: <strong>{formatCompactCurrency(proposal.capitalRequired)}</strong></span>
                      <span>Projected ROI: <strong className="text-emerald-500">{proposal.projectedROI}%</strong></span>
                      <span>Submitted: {formatDate(proposal.submittedAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', config.color)}>
                      <config.icon className="h-3 w-3" />
                      {config.label}
                    </span>
                    <Link href={`/investments/proposals/${proposal.id}`}>
                      <span className="flex items-center gap-1 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted cursor-pointer">
                        <Eye className="h-3.5 w-3.5" /> Review
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Progress bar for pipeline stage */}
                <div className="mt-4 pt-4 border-t">
                  <div className="flex gap-1">
                    {PIPELINE_STAGES.map(stage => {
                      const idx = PIPELINE_STAGES.indexOf(stage);
                      const currentIdx = PIPELINE_STAGES.indexOf(proposal.status as ProposalStatus);
                      return (
                        <div key={stage} className={cn('flex-1 h-1.5 rounded-full transition-colors',
                          idx <= currentIdx ? 'bg-apex-gold' : 'bg-muted')} />
                      );
                    })}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    Stage {Math.min(PIPELINE_STAGES.indexOf(proposal.status as ProposalStatus) + 1, PIPELINE_STAGES.length)} of {PIPELINE_STAGES.length}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
