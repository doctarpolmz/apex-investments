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
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// Mock member data — in prod fetched from API
const MOCK_MEMBER = {
  id: '1', memberNumber: 'AIS-0001', fullName: 'David Kamya', email: 'dkamya@apex.ug',
  phone: '+256700000001', whatsapp: '+256700000001', occupation: 'Civil Engineer',
  employer: 'Uganda National Roads Authority', address: '12 Ntinda View Close',
  district: 'Kampala', lc1Area: 'Ntinda', nin: 'CM9XXXXXXXXXXXXXXXXXXX',
  tin: '1000000001', memberCategory: 'FOUNDING', status: 'ACTIVE',
  joinDate: '2026-01-15', probationEndDate: '2026-04-15', goodStanding: true,
  votingRightsActive: true, canHoldOffice: true, kycStatus: 'VERIFIED',
  totalUnits: 52, totalContributed: 5200000, outstandingPenalties: 0,
};

const MOCK_CONTRIBUTIONS = [
  { id: '1', period: '2026-05', amount: 100000, status: 'CONFIRMED', paymentDate: '2026-05-02' },
  { id: '2', period: '2026-04', amount: 100000, status: 'CONFIRMED', paymentDate: '2026-04-03' },
  { id: '3', period: '2026-03', amount: 100000, status: 'CONFIRMED', paymentDate: '2026-03-05' },
  { id: '4', period: '2026-02', amount: 100000, status: 'CONFIRMED', paymentDate: '2026-02-04' },
  { id: '5', period: '2026-01', amount: 200000, status: 'CONFIRMED', paymentDate: '2026-01-20', type: 'REGISTRATION_FEE' },
];

const CONTRIBUTION_TREND = [
  { month: 'Jan', amount: 200000 },
  { month: 'Feb', amount: 100000 },
  { month: 'Mar', amount: 100000 },
  { month: 'Apr', amount: 100000 },
  { month: 'May', amount: 100000 },
];

export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'finance' | 'documents' | 'history'>('overview');
  const [suspendOpen, setSuspendOpen] = useState(false);
  const member = MOCK_MEMBER;

  const handleSuspend = () => {
    toast.success(`${member.fullName} has been suspended`);
    setSuspendOpen(false);
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'finance', label: 'Finance & Units' },
    { id: 'documents', label: 'Documents' },
    { id: 'history', label: 'Activity History' },
  ] as const;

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
            <Link href={`/members/${params.id}/edit`}>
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
              <span className="text-apex-gold text-2xl font-black">{member.fullName.charAt(0)}</span>
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="text-xl font-bold">{member.fullName}</h1>
                <StatusBadge status={member.status} />
                <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{member.memberNumber}</span>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{member.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{member.phone}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{member.district}</span>
                <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />{member.occupation}</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={cn('flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', member.goodStanding ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500')}>
                  {member.goodStanding ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                  {member.goodStanding ? 'Good Standing' : 'Not in Good Standing'}
                </span>
                <span className={cn('flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', member.votingRightsActive ? 'bg-blue-500/10 text-blue-500' : 'bg-muted text-muted-foreground')}>
                  <CheckCircle className="h-3 w-3" />
                  {member.votingRightsActive ? 'Voting Rights Active' : 'No Voting Rights'}
                </span>
                <StatusBadge status={member.kycStatus} showIcon />
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0">
              {member.status === 'ACTIVE' && (
                <button onClick={() => setSuspendOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-red-500 border border-red-500/30 hover:bg-red-500/10">
                  <XCircle className="h-3.5 w-3.5" /> Suspend
                </button>
              )}
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t">
            {[
              { label: 'Units Held', value: `${member.totalUnits} units`, icon: Layers, color: 'text-apex-gold' },
              { label: 'Total Contributed', value: formatCompactCurrency(member.totalContributed), icon: DollarSign, color: 'text-emerald-500' },
              { label: 'Outstanding Penalties', value: formatCurrency(member.outstandingPenalties), icon: AlertTriangle, color: member.outstandingPenalties > 0 ? 'text-red-500' : 'text-muted-foreground' },
              { label: 'Member Since', value: formatDate(member.joinDate), icon: Calendar, color: 'text-blue-500' },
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
                ['NIN', member.nin ?? '—'],
                ['TIN', member.tin ?? '—'],
                ['Category', member.memberCategory],
                ['Occupation', member.occupation ?? '—'],
                ['Employer', member.employer ?? '—'],
                ['Address', member.address ?? '—'],
                ['District', member.district ?? '—'],
                ['LC1 Area', member.lc1Area ?? '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b last:border-0 text-sm">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
            <div className="apex-card p-5 space-y-4">
              <h3 className="font-semibold">Membership Details</h3>
              {[
                ['Member Number', member.memberNumber],
                ['Join Date', formatDate(member.joinDate)],
                ['Probation Ended', member.probationEndDate ? formatDate(member.probationEndDate) : '—'],
                ['Good Standing', member.goodStanding ? '✓ Yes' : '✗ No'],
                ['Voting Rights', member.votingRightsActive ? 'Active' : 'Inactive'],
                ['Can Hold Office', member.canHoldOffice ? 'Yes' : 'No'],
                ['KYC Status', member.kycStatus],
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
                { label: 'Units Held', value: `${member.totalUnits}`, sub: `${((member.totalUnits / 365) * 100).toFixed(2)}% ownership`, color: 'text-apex-gold' },
                { label: 'Current Value', value: formatCompactCurrency(member.totalUnits * 100000), sub: 'At UGX 100,000/unit', color: 'text-emerald-500' },
                { label: 'Total Contributed', value: formatCompactCurrency(member.totalContributed), sub: 'All time', color: 'text-blue-500' },
                { label: 'Penalties', value: formatCurrency(member.outstandingPenalties), sub: 'Outstanding', color: member.outstandingPenalties > 0 ? 'text-red-500' : 'text-emerald-500' },
              ].map(s => (
                <div key={s.label} className="apex-card p-4 text-center">
                  <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
                  <div className="text-xs font-medium mt-0.5">{s.label}</div>
                  <div className="text-[10px] text-muted-foreground">{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="apex-card p-5">
              <h3 className="font-semibold mb-4">Contribution History</h3>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={CONTRIBUTION_TREND}>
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

            <div className="apex-card overflow-hidden">
              <div className="p-4 border-b font-semibold">Contribution Records</div>
              <table className="apex-table">
                <thead><tr><th>Period</th><th>Amount</th><th>Status</th><th>Payment Date</th></tr></thead>
                <tbody>
                  {MOCK_CONTRIBUTIONS.map(c => (
                    <tr key={c.id}>
                      <td className="text-sm">{c.period ?? 'Registration'}</td>
                      <td className="font-medium">{formatCurrency(c.amount)}</td>
                      <td><StatusBadge status={c.status} size="xs" /></td>
                      <td className="text-sm text-muted-foreground">{c.paymentDate ? formatDate(c.paymentDate) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Documents */}
        {activeTab === 'documents' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">KYC & Member Documents</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { name: 'National ID Scan', status: 'VERIFIED', icon: Shield },
                { name: 'Signed Membership Agreement', status: 'VERIFIED', icon: FileText },
                { name: 'Constitution Acknowledgment', status: 'VERIFIED', icon: FileText },
                { name: 'Passport Photo', status: 'VERIFIED', icon: Users },
                { name: 'Share Certificate AIS-0001', status: 'ACTIVE', icon: FileText },
                { name: 'TIN Certificate', status: 'VERIFIED', icon: Shield },
              ].map(doc => (
                <div key={doc.name} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50">
                  <div className="flex items-center gap-3">
                    <doc.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{doc.name}</span>
                  </div>
                  <StatusBadge status={doc.status} size="xs" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {activeTab === 'history' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Activity Timeline</h3>
            <div className="space-y-4">
              {[
                { event: 'Member registered as Founding Member', date: '2026-01-15', type: 'join' },
                { event: 'KYC documents verified', date: '2026-01-20', type: 'kyc' },
                { event: 'Registration fee UGX 200,000 confirmed', date: '2026-01-20', type: 'payment' },
                { event: 'Probation period ended — status upgraded to Active', date: '2026-04-15', type: 'status' },
                { event: 'Voted in Q1 Investment Approval election', date: '2026-04-10', type: 'vote' },
                { event: 'May 2026 contribution UGX 100,000 confirmed', date: '2026-05-02', type: 'payment' },
              ].map((item, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="text-sm font-medium">{item.event}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{formatDate(item.date)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={suspendOpen}
        onClose={() => setSuspendOpen(false)}
        onConfirm={handleSuspend}
        title={`Suspend ${member.fullName}?`}
        description="The member will lose voting rights and access to the platform. This action should be reviewed by the Disciplinary Committee."
        confirmLabel="Suspend Member"
        variant="danger"
      />
    </AppLayout>
  );
}
