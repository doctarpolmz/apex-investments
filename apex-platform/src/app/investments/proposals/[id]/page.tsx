'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft, TrendingUp, MapPin, DollarSign, BarChart3,
  FileText, CheckCircle, XCircle, Clock, AlertTriangle,
  Download, Shield, Users, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { formatDate, formatCompactCurrency, formatPercent, investmentCategoryLabel, categoryColor } from '@/utils/formatters';
import { StatusBadge, ConfirmDialog } from '@/components/shared';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

function useProposalDetail(id: string) {
  return useQuery({
    queryKey: ['proposal-detail', id],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/investments/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Proposal not found');
      return (await res.json()).data;
    },
    enabled: !!id,
  });
}
  id: '3', proposalNumber: 'AIS-INV-003',
  title: 'Kyebando Residential Complex',
  category: 'REAL_ESTATE_URBAN',
  proposedBy: 'Robert Ssemakula', proposerNumber: 'AIS-0003',
  location: 'Kyebando, Kampala',
  description: 'Acquisition of a 50×100ft plot in Kyebando with planning permission for a 4-unit residential complex. The development will generate rental income estimated at UGX 2.4M per month once fully tenanted, with an expected capital appreciation of 18-22% over 5 years based on recent comparable sales in the area.',
  capitalRequired: 12000000,
  acquisitionCosts: 800000,
  projectedROI: 18,
  payoutFrequency: 'Quarterly',
  fundingSource: 'Syndicate Pooled Funds',
  primaryRisk: 'Construction delays and cost overruns could extend the break-even timeline by 6-12 months.',
  mitigationStrategy: 'Fixed-price contract with a reputable contractor. 15% contingency fund reserved. Project manager assigned from committee.',
  worstCaseScenario: 'If rental market softens by 30%, ROI drops to approximately 12% — still above our minimum 10% threshold.',
  liquidationDate: '2031-12-31',
  status: 'UNDER_DUE_DILIGENCE',
  submittedAt: '2026-04-15',
  screeningStatus: 'PASSED',
  screenedAt: '2026-04-25',
  screenedBy: 'Investment Sub-Committee',
  documents: [
    { name: 'Land Title — Block 214, Plot 18', type: 'Title Deed', verified: true },
    { name: 'Preliminary Valuation Report', type: 'Valuation', verified: true },
    { name: 'Site Survey Photos', type: 'Photos', verified: false },
    { name: 'Structural Engineer Report', type: 'Technical', verified: false },
    { name: 'Physical Asset Verification', type: 'Inspection', verified: false },
  ],
  dueDiligence: {
    titleVerified: true, physicalVerified: false,
    valuationAmount: 11500000, riskScore: 42,
    recommendation: 'PROCEED_WITH_CONDITIONS',
    findings: 'Title is clean. No caveats or encumbrances. Physical verification pending inspector visit scheduled for June 3.',
    conductedBy: 'Investment Sub-Committee',
  },
};

const PIPELINE: { key: string; label: string }[] = [
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'UNDER_TECHNICAL_SCREENING', label: 'Technical Screening' },
  { key: 'UNDER_DUE_DILIGENCE', label: 'Due Diligence' },
  { key: 'PENDING_VOTE', label: 'Member Vote' },
  { key: 'APPROVED', label: 'Approved' },
];

export default function ProposalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const qc = useQueryClient();
  const id = params.id as string;
  const [tab, setTab] = useState<'overview' | 'due-diligence' | 'documents' | 'vote'>('overview');
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const { data: proposal, isLoading } = useProposalDetail(id);

  const advanceMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/investments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: 'advance-status', status: newStatus }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return res.json();
    },
    onSuccess: (_, status) => {
      qc.invalidateQueries({ queryKey: ['proposal-detail', id] });
      qc.invalidateQueries({ queryKey: ['investment-proposals'] });
      toast.success(`Proposal status updated to ${status.replace(/_/g, ' ')}`);
      setApproveOpen(false);
      setRejectOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const tabs = ['overview', 'due-diligence', 'documents', 'vote'] as const;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 border-2 border-apex-gold border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!proposal) {
    return (
      <AppLayout>
        <div className="text-center py-16">
          <h2 className="text-xl font-bold mb-2">Proposal not found</h2>
          <button onClick={() => router.push('/investments/proposals')} className="text-apex-gold hover:underline">← Back to Proposals</button>
        </div>
      </AppLayout>
    );
  }

  const currentStageIndex = PIPELINE.findIndex(s => s.key === proposal.status);
  const catColor = categoryColor(proposal.category ?? 'OTHER');
  const dueDiligence = proposal.dueDiligenceReport ?? proposal.dueDiligence;
  const documents = proposal.documents ?? [];
  const proposedByName = proposal.member?.fullName ?? proposal.proposedBy ?? '—';

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto pb-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All Proposals
          </button>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
              <Download className="h-4 w-4" /> Export
            </button>
          </div>
        </div>

        {/* Proposal header card */}
        <div className="apex-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: catColor + '20' }}>
                <TrendingUp className="h-6 w-6" style={{ color: catColor }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-muted-foreground">{proposal.proposalNumber}</span>
                  <span className="text-xs px-2 py-0.5 rounded font-medium"
                    style={{ backgroundColor: catColor + '20', color: catColor }}>
                    {investmentCategoryLabel(proposal.category)}
                  </span>
                </div>
                <h1 className="text-xl font-bold">{proposal.title}</h1>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{proposal.location}</span>
                  <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />Proposed by {proposedByName}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Submitted {formatDate(proposal.submittedAt)}</span>
                </div>
              </div>
            </div>
            <StatusBadge status={proposal.status} size="md" />
          </div>

          {/* Pipeline progress */}
          <div className="flex items-center gap-0 overflow-x-auto pb-1">
            {PIPELINE.map((stage, i) => {
              const done = i < currentStageIndex;
              const current = i === currentStageIndex;
              return (
                <div key={stage.key} className="flex items-center flex-shrink-0">
                  <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all',
                    done ? 'text-emerald-500' : current ? 'text-apex-gold' : 'text-muted-foreground')}>
                    {done ? <CheckCircle className="h-4 w-4" /> :
                      current ? <Clock className="h-4 w-4" /> :
                      <div className="h-4 w-4 rounded-full border-2 border-current" />}
                    <span className="hidden sm:block">{stage.label}</span>
                  </div>
                  {i < PIPELINE.length - 1 && (
                    <ChevronRight className={cn('h-4 w-4 flex-shrink-0 mx-1', i < currentStageIndex ? 'text-emerald-500' : 'text-muted-foreground/30')} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Key financials */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t">
            {[
              { label: 'Capital Required', value: formatCompactCurrency(proposal.capitalRequired), color: 'text-apex-gold' },
              { label: 'Acquisition Costs', value: formatCompactCurrency(proposal.acquisitionCosts), color: 'text-foreground' },
              { label: 'Projected ROI', value: `${proposal.projectedROI}% p.a.`, color: 'text-emerald-500' },
              { label: 'Payout', value: proposal.payoutFrequency, color: 'text-blue-500' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className={cn('font-bold text-lg', s.color)}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn('px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
                tab === t ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground')}>
              {t.replace('-', ' ')}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="apex-card p-5 space-y-4">
              <h3 className="font-semibold apex-accent">Investment Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{proposal.description}</p>
              <div className="space-y-2 pt-2 border-t">
                {[
                  ['Funding Source', proposal.fundingSource],
                  ['Liquidation Date', formatDate(proposal.liquidationDate)],
                  ['Screened By', proposal.screenedBy ?? '—'],
                  ['Screened On', proposal.screenedAt ? formatDate(proposal.screenedAt) : '—'],
                  ['Screening Result', proposal.screeningStatus ?? '—'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm py-1 border-b last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="apex-card p-5 space-y-4">
              <h3 className="font-semibold apex-accent">Risk Analysis</h3>
              <div>
                <div className="text-xs font-medium text-amber-500 mb-1 flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> Primary Risk
                </div>
                <p className="text-sm text-muted-foreground">{proposal.primaryRisk}</p>
              </div>
              <div>
                <div className="text-xs font-medium text-emerald-500 mb-1 flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5" /> Mitigation Strategy
                </div>
                <p className="text-sm text-muted-foreground">{proposal.mitigationStrategy}</p>
              </div>
              <div>
                <div className="text-xs font-medium text-red-500 mb-1">Worst-Case Scenario</div>
                <p className="text-sm text-muted-foreground">{proposal.worstCaseScenario}</p>
              </div>
              {proposal.dueDiligence && (
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-1">Risk Score</div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                      <div className={cn('h-full rounded-full',
                        proposal.dueDiligence.riskScore < 30 ? 'bg-emerald-500' :
                          proposal.dueDiligence.riskScore < 60 ? 'bg-amber-500' : 'bg-red-500')}
                        style={{ width: `${proposal.dueDiligence.riskScore}%` }} />
                    </div>
                    <span className="text-sm font-bold">{proposal.dueDiligence.riskScore}/100</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {proposal.dueDiligence.riskScore < 30 ? 'Low Risk' :
                      proposal.dueDiligence.riskScore < 60 ? 'Moderate Risk' : 'High Risk'}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Due Diligence Tab */}
        {tab === 'due-diligence' && dueDiligence && (
          <div className="space-y-4">
            <div className={cn('apex-card p-5 border-2',
              proposal.dueDiligence.recommendation === 'PROCEED_WITH_CONDITIONS'
                ? 'border-amber-500/30' : 'border-emerald-500/30')}>
              <div className="flex items-center gap-3 mb-3">
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center',
                  proposal.dueDiligence.recommendation === 'PROCEED_WITH_CONDITIONS'
                    ? 'bg-amber-500/10' : 'bg-emerald-500/10')}>
                  <Shield className={cn('h-5 w-5',
                    proposal.dueDiligence.recommendation === 'PROCEED_WITH_CONDITIONS'
                      ? 'text-amber-500' : 'text-emerald-500')} />
                </div>
                <div>
                  <div className="font-bold">Due Diligence Recommendation</div>
                  <div className={cn('text-sm font-medium',
                    proposal.dueDiligence.recommendation === 'PROCEED_WITH_CONDITIONS'
                      ? 'text-amber-500' : 'text-emerald-500')}>
                    {proposal.dueDiligence.recommendation.replace(/_/g, ' ')}
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{proposal.dueDiligence.findings}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: 'Title Deed Verified', done: proposal.dueDiligence.titleVerified },
                { label: 'Physical Asset Verified', done: proposal.dueDiligence.physicalVerified },
                { label: 'Valuation Completed', done: !!proposal.dueDiligence.valuationAmount },
                { label: 'Legal Opinion Obtained', done: false },
                { label: 'Company Search (if applicable)', done: false },
                { label: 'Financial Statements Reviewed', done: false },
              ].map(item => (
                <div key={item.label} className={cn('flex items-center gap-3 p-3 rounded-xl border',
                  item.done ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-border')}>
                  {item.done
                    ? <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                    : <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                  <span className={cn('text-sm', item.done ? 'text-foreground' : 'text-muted-foreground')}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {proposal.dueDiligence.valuationAmount && (
              <div className="apex-card p-4 flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Valuation Amount</span>
                <span className="font-bold text-apex-gold">{formatCompactCurrency(proposal.dueDiligence.valuationAmount)}</span>
              </div>
            )}
          </div>
        )}

        {/* Documents Tab */}
        {tab === 'documents' && (
          <div className="apex-card overflow-hidden">
            <div className="p-4 border-b font-semibold">Supporting Documents</div>
            <div className="divide-y">
              {proposal.documents.map(doc => (
                <div key={doc.name} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium text-sm">{doc.name}</div>
                      <div className="text-xs text-muted-foreground">{doc.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={doc.verified ? 'VERIFIED' : 'PENDING'} size="xs" />
                    <button className="p-1.5 rounded hover:bg-muted text-muted-foreground">
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vote Tab */}
        {tab === 'vote' && (
          <div className="apex-card p-6 space-y-5">
            <h3 className="font-semibold">Member Approval Vote</h3>
            {proposal.status === 'UNDER_DUE_DILIGENCE' ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-500">
                <AlertTriangle className="h-4 w-4 inline mr-2" />
                Due diligence must be completed before scheduling a member vote.
              </div>
            ) : proposal.status === 'PENDING_VOTE' ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">This proposal is ready for member vote. Cast your vote below.</p>
                <div className="grid grid-cols-3 gap-3">
                  {['FOR', 'AGAINST', 'ABSTAIN'].map(choice => (
                    <button key={choice}
                      onClick={() => toast.success(`Vote "${choice}" cast successfully`)}
                      className={cn('py-4 rounded-xl border-2 font-semibold transition-all hover:shadow-md',
                        choice === 'FOR' ? 'border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10' :
                          choice === 'AGAINST' ? 'border-red-500/50 text-red-500 hover:bg-red-500/10' :
                          'border-muted-foreground/30 text-muted-foreground hover:bg-muted')}>
                      {choice === 'FOR' ? '✓ For' : choice === 'AGAINST' ? '✗ Against' : '— Abstain'}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Vote className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Voting will open once due diligence is complete and the proposal is escalated by the committee.</p>
                <div className="mt-4 flex gap-3 justify-center">
                  <button onClick={() => setApproveOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500">
                    <CheckCircle className="h-4 w-4" /> Escalate to Member Vote
                  </button>
                  <button onClick={() => setRejectOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/30 text-red-500 text-sm font-medium hover:bg-red-500/10">
                    <XCircle className="h-4 w-4" /> Reject Proposal
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog open={approveOpen} onClose={() => setApproveOpen(false)}
        onConfirm={() => { toast.success('Proposal escalated to member vote'); setApproveOpen(false); }}
        title="Escalate to Member Vote?"
        description="This will create a new election for member approval of this investment proposal."
        confirmLabel="Escalate to Vote" />
      <ConfirmDialog open={rejectOpen} onClose={() => setRejectOpen(false)}
        onConfirm={() => { toast.error('Proposal rejected'); setRejectOpen(false); }}
        title="Reject Proposal?"
        description="This investment proposal will be marked as rejected. The proposer will be notified."
        confirmLabel="Reject Proposal" variant="danger" />
    </AppLayout>
  );
}

function Vote({ className }: { className?: string }) {
  return <BarChart3 className={className} />;
}
