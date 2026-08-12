'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft, Edit, Download, Shield, CheckCircle, XCircle,
  Phone, Mail, MapPin, Briefcase, Users, DollarSign,
  FileText, AlertTriangle, Calendar, Layers, UserCheck, UserX
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency, formatCompactCurrency, memberStatusLabel } from '@/utils/formatters';
import { StatusBadge, ConfirmDialog } from '@/components/shared';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function useMemberDetail(id: string) {
  return useQuery({
    queryKey: ['member-detail', id],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/members/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Member not found');
      return (await res.json()).data;
    },
    enabled: !!id,
  });
}

export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const qc = useQueryClient();
  const id = params.id as string;
  const [activeTab, setActiveTab] = useState<'overview' | 'finance' | 'documents' | 'history'>('overview');
  const [suspendOpen, setSuspendOpen] = useState(false);

  const { data: member, isLoading } = useMemberDetail(id);

  const suspendMutation = useMutation({
    mutationFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: 'suspend' }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['member-detail', id] });
      toast.success(`${member?.fullName} has been suspended`);
      setSuspendOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const activateMutation = useMutation({
    mutationFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: 'activate' }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['member-detail', id] });
      toast.success(`${member?.fullName} reactivated`);
    },
  });

  const approveProbationMutation = useMutation({
    mutationFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: 'approve-probation' }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['member-detail', id] });
      toast.success('Member approved — status upgraded to Active');
    },
  });

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'finance', label: 'Finance & Units' },
    { id: 'documents', label: 'Documents' },
    { id: 'history', label: 'Activity History' },
  ] as const;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 border-2 border-apex-gold border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!member) {
    return (
      <AppLayout>
        <div className="text-center py-16">
          <h2 className="text-xl font-bold mb-2">Member not found</h2>
          <button onClick={() => router.push('/members')} className="text-apex-gold hover:underline">
            ← Back to Members
          </button>
        </div>
      </AppLayout>
    );
  }

  const contributions = member.contributions ?? [];
  const contributionTrend = contributions.slice(0, 6).reverse().map((c: any) => ({
    month: c.period ?? formatDate(c.createdAt),
    amount: Number(c.amount),
  }));

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto pb-8 space-y-6">
        {/* Back + actions */}
        <div className="flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All Members
          </button>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
              <Download className="h-4 w-4" /> Statement
            </button>
            <Link href={`/members/${id}/edit`}>
              <span className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted cursor-pointer">
                <Edit className="h-4 w-4" /> Edit
              </span>
            </Link>
          </div>
        </div>

        {/* Profile header */}
        <div className="apex-card p-6">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="h-16 w-16 rounded-2xl bg-apex-gold/20 border-2 border-apex-gold/40 flex items-center justify-center flex-shrink-0">
              <span className="text-apex-gold text-2xl font-black">{member.fullName?.charAt(0)}</span>
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="text-xl font-bold">{member.fullName}</h1>
                <StatusBadge status={member.status} />
                <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{member.memberNumber}</span>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">
                {member.email && <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{member.email}</span>}
                {member.phone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{member.phone}</span>}
                {member.district && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{member.district}</span>}
                {member.occupation && <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />{member.occupation}</span>}
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={cn('flex items-center gap-1 text-xs px-2 py-0.5 rounded-full',
                  member.goodStanding ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500')}>
                  {member.goodStanding ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                  {member.goodStanding ? 'Good Standing' : 'Not in Good Standing'}
                </span>
                <span className={cn('flex items-center gap-1 text-xs px-2 py-0.5 rounded-full',
                  member.votingRightsActive ? 'bg-blue-500/10 text-blue-500' : 'bg-muted text-muted-foreground')}>
                  <CheckCircle className="h-3 w-3" />
                  {member.votingRightsActive ? 'Voting Rights Active' : 'No Voting Rights'}
                </span>
                {member.kycStatus && <StatusBadge status={member.kycStatus} showIcon />}
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0">
              {member.status === 'ACTIVE' && (
                <button onClick={() => setSuspendOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-red-500 border border-red-500/30 hover:bg-red-500/10">
                  <XCircle className="h-3.5 w-3.5" /> Suspend
                </button>
              )}
              {member.status === 'SUSPENDED' && (
                <button onClick={() => activateMutation.mutate()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/10">
                  <CheckCircle className="h-3.5 w-3.5" /> Reactivate
                </button>
              )}
              {member.status === 'PROBATIONARY' && (
                <button onClick={() => approveProbationMutation.mutate()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-apex-gold border border-apex-gold/30 hover:bg-apex-gold/10">
                  <UserCheck className="h-3.5 w-3.5" /> Approve to Active
                </button>
              )}
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t">
            {[
              { label: 'Units Held', value: `${member.totalUnits ?? 0} units`, icon: Layers, color: 'text-apex-gold' },
              { label: 'Total Contributed', value: formatCompactCurrency(member.totalContributed ?? 0), icon: DollarSign, color: 'text-emerald-500' },
              { label: 'Outstanding Penalties', value: formatCurrency(member.outstandingPenalties ?? 0), icon: AlertTriangle, color: (member.outstandingPenalties ?? 0) > 0 ? 'text-red-500' : 'text-muted-foreground' },
              { label: 'Member Since', value: member.joinDate ? formatDate(member.joinDate) : '—', icon: Calendar, color: 'text-blue-500' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <s.icon className={cn('h-4 w-4 mx-auto mb-1', s.color)} />
                <div className={cn('font-bold text-sm', s.color)}>{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={cn('px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
                activeTab === t.id ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground')}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="apex-card p-5 space-y-4">
              <h3 className="font-semibold">Personal Details</h3>
              {[
                ['Full Name', member.fullName],
                ['Email', member.email ?? '—'],
                ['Phone', member.phone ?? '—'],
                ['WhatsApp', member.whatsapp ?? '—'],
                ['NIN', member.nin ?? '—'],
                ['TIN', member.tin ?? '—'],
                ['Passport', member.passportNumber ?? '—'],
                ['Occupation', member.occupation ?? '—'],
                ['Employer', member.employer ?? '—'],
                ['Address', member.address ?? '—'],
                ['District', member.district ?? '—'],
                ['LC1 Area', member.lc1Area ?? '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b last:border-0 text-sm">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium text-right max-w-[200px] truncate">{v}</span>
                </div>
              ))}
            </div>
            <div className="apex-card p-5 space-y-4">
              <h3 className="font-semibold">Membership Details</h3>
              {[
                ['Member Number', member.memberNumber],
                ['Category', member.memberCategory],
                ['Status', member.status],
                ['Join Date', member.joinDate ? formatDate(member.joinDate) : '—'],
                ['Probation End', member.probationEndDate ? formatDate(member.probationEndDate) : '—'],
                ['Good Standing', member.goodStanding ? '✓ Yes' : '✗ No'],
                ['Voting Rights', member.votingRightsActive ? 'Active' : 'Inactive'],
                ['Can Hold Office', member.canHoldOffice ? 'Yes' : 'No'],
                ['KYC Status', member.kycStatus ?? 'NOT_SUBMITTED'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b last:border-0 text-sm">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Finance */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Units Held', value: `${member.totalUnits ?? 0}`, sub: `at UGX 100,000/unit`, color: 'text-apex-gold' },
                { label: 'Current Value', value: formatCompactCurrency((member.totalUnits ?? 0) * 100000), sub: 'Estimated value', color: 'text-emerald-500' },
                { label: 'Total Contributed', value: formatCompactCurrency(member.totalContributed ?? 0), sub: 'All time confirmed', color: 'text-blue-500' },
                { label: 'Penalties', value: formatCurrency(member.outstandingPenalties ?? 0), sub: 'Outstanding', color: (member.outstandingPenalties ?? 0) > 0 ? 'text-red-500' : 'text-emerald-500' },
              ].map(s => (
                <div key={s.label} className="apex-card p-4 text-center">
                  <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
                  <div className="text-xs font-medium mt-0.5">{s.label}</div>
                  <div className="text-[10px] text-muted-foreground">{s.sub}</div>
                </div>
              ))}
            </div>

            {contributionTrend.length > 0 && (
              <div className="apex-card p-5">
                <h3 className="font-semibold mb-4">Contribution Trend</h3>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={contributionTrend}>
                    <defs>
                      <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="text-border" stroke="currentColor" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={v => `${(v/1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Area type="monotone" dataKey="amount" stroke="#C9A84C" strokeWidth={2} fill="url(#cg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="apex-card overflow-hidden">
              <div className="p-4 border-b font-semibold">Contribution Records ({contributions.length})</div>
              {contributions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">No contributions recorded yet</div>
              ) : (
                <table className="apex-table">
                  <thead><tr><th>Period</th><th>Type</th><th>Amount</th><th>Status</th><th>Payment Date</th></tr></thead>
                  <tbody>
                    {contributions.map((c: any) => (
                      <tr key={c.id}>
                        <td className="text-sm font-mono">{c.period ?? '—'}</td>
                        <td className="text-xs text-muted-foreground">{c.type ?? 'MONTHLY'}</td>
                        <td className="font-medium">{formatCurrency(Number(c.amount))}</td>
                        <td><StatusBadge status={c.status} size="xs" /></td>
                        <td className="text-sm text-muted-foreground">{c.paymentDate ? formatDate(c.paymentDate) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Documents */}
        {activeTab === 'documents' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">KYC & Member Documents</h3>
            {(member.kyc) ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { name: 'National ID Scan', status: member.kyc.ninDoc ? 'VERIFIED' : 'PENDING' },
                  { name: 'Passport Photo', status: member.kyc.photo ? 'VERIFIED' : 'PENDING' },
                  { name: 'Signed Membership Agreement', status: member.kyc.signedAgreement ? 'VERIFIED' : 'PENDING' },
                  { name: 'Constitution Acknowledgment', status: member.kyc.constitutionAck ? 'VERIFIED' : 'PENDING' },
                ].map(doc => (
                  <div key={doc.name} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{doc.name}</span>
                    </div>
                    <StatusBadge status={doc.status} size="xs" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <Shield className="h-8 w-8 mx-auto mb-2 opacity-30" />
                KYC not yet submitted for this member.
              </div>
            )}
          </div>
        )}

        {/* History */}
        {activeTab === 'history' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Activity Timeline</h3>
            <div className="space-y-4">
              {[
                { event: `Member registered — ${member.memberCategory} member`, date: member.joinDate ?? member.createdAt },
                member.probationEndDate && { event: 'Probation period ends', date: member.probationEndDate },
                ...contributions.slice(0, 5).map((c: any) => ({
                  event: `Contribution of ${formatCurrency(Number(c.amount))} (${c.period ?? c.type}) — ${c.status}`,
                  date: c.paymentDate ?? c.createdAt,
                })),
              ].filter(Boolean).map((item: any, i: number) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-1.5 h-2 w-2 rounded-full bg-apex-gold flex-shrink-0" />
                  <div>
                    <div className="text-sm font-medium">{item.event}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{item.date ? formatDate(item.date) : '—'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={suspendOpen}
        onClose={() => setSuspendOpen(false)}
        onConfirm={() => suspendMutation.mutate()}
        title={`Suspend ${member?.fullName}?`}
        description="The member will lose voting rights and access to the platform. This action should be reviewed by the Disciplinary Committee."
        confirmLabel="Suspend Member"
        variant="danger"
      />
    </AppLayout>
  );
}
