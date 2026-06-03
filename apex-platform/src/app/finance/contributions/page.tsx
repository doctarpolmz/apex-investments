'use client';
import { useState } from 'react';
import { DollarSign, Plus, Download, Search, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency, formatPeriod, statusColor } from '@/utils/formatters';
import { getCurrentPeriod } from '@/utils/calculations';
import { toast } from 'sonner';

const MOCK_CONTRIBUTIONS = [
  { id: '1', memberName: 'David Kamya', memberNumber: 'AIS-0001', type: 'MONTHLY', amount: 100000, period: '2026-05', status: 'CONFIRMED', paymentDate: '2026-05-02', paymentMethod: 'Bank Transfer', reference: 'STB-20260502-001' },
  { id: '2', memberName: 'Sarah Nakato', memberNumber: 'AIS-0002', type: 'MONTHLY', amount: 100000, period: '2026-05', status: 'CONFIRMED', paymentDate: '2026-05-03', paymentMethod: 'Mobile Money', reference: 'MTN-20260503-447' },
  { id: '3', memberName: 'Robert Ssemakula', memberNumber: 'AIS-0003', type: 'MONTHLY', amount: 100000, period: '2026-05', status: 'CONFIRMED', paymentDate: '2026-05-05', paymentMethod: 'Bank Transfer', reference: 'EQB-20260505-012' },
  { id: '4', memberName: 'Grace Achieng', memberNumber: 'AIS-0004', type: 'MONTHLY', amount: 100000, period: '2026-05', status: 'PENDING', paymentDate: null, paymentMethod: null, reference: null },
  { id: '5', memberName: 'Michael Okello', memberNumber: 'AIS-0005', type: 'MONTHLY', amount: 100000, period: '2026-05', status: 'PENDING', paymentDate: null, paymentMethod: null, reference: null },
  { id: '6', memberName: 'David Kamya', memberNumber: 'AIS-0001', type: 'REGISTRATION_FEE', amount: 200000, period: null, status: 'CONFIRMED', paymentDate: '2026-01-15', paymentMethod: 'Bank Transfer', reference: 'STB-20260115-001' },
];

const PAYMENT_METHODS = ['Bank Transfer', 'Mobile Money (MTN)', 'Mobile Money (Airtel)', 'Cash', 'Cheque'];

export default function ContributionsPage() {
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState(getCurrentPeriod());
  const [statusFilter, setStatusFilter] = useState('');
  const [recordOpen, setRecordOpen] = useState(false);
  const [form, setForm] = useState({ memberId: '', type: 'MONTHLY', amount: '100000', period: getCurrentPeriod(), method: 'Bank Transfer', reference: '', notes: '' });

  const filtered = MOCK_CONTRIBUTIONS.filter(c => {
    const q = search.toLowerCase();
    return (
      (!search || c.memberName.toLowerCase().includes(q) || c.memberNumber.includes(q)) &&
      (!period || c.period === period || c.type === 'REGISTRATION_FEE') &&
      (!statusFilter || c.status === statusFilter)
    );
  });

  const stats = {
    confirmed: filtered.filter(c => c.status === 'CONFIRMED').reduce((s, c) => s + c.amount, 0),
    pending: filtered.filter(c => c.status === 'PENDING').length,
    total: filtered.length,
  };

  const handleRecord = () => {
    toast.success('Contribution recorded successfully');
    setRecordOpen(false);
  };

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-apex-gold" /> Contributions
          </h1>
          <p className="text-muted-foreground text-sm">Track and manage member contribution payments</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
            <Download className="h-4 w-4" /> Export
          </button>
          <button
            onClick={() => setRecordOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"
          >
            <Plus className="h-4 w-4" /> Record Payment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="apex-card p-4 text-center">
          <div className="text-xl font-bold text-emerald-500">{formatCurrency(stats.confirmed)}</div>
          <div className="text-xs text-muted-foreground">Confirmed ({formatPeriod(period)})</div>
        </div>
        <div className="apex-card p-4 text-center">
          <div className="text-xl font-bold text-amber-500">{stats.pending}</div>
          <div className="text-xs text-muted-foreground">Pending Payments</div>
        </div>
        <div className="apex-card p-4 text-center">
          <div className="text-xl font-bold">{stats.total}</div>
          <div className="text-xs text-muted-foreground">Total Records</div>
        </div>
      </div>

      {/* Filters */}
      <div className="apex-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search member..." className="w-full pl-9 pr-4 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <input type="month" value={period} onChange={e => setPeriod(e.target.value)}
            className="px-3 py-2 rounded-lg border bg-background text-sm" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border bg-background text-sm">
            <option value="">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="apex-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="apex-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Type</th>
                <th className="hidden md:table-cell">Period</th>
                <th>Amount</th>
                <th>Status</th>
                <th className="hidden lg:table-cell">Payment Date</th>
                <th className="hidden lg:table-cell">Method</th>
                <th className="hidden xl:table-cell">Reference</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="font-medium text-sm">{c.memberName}</div>
                    <div className="text-xs font-mono text-muted-foreground">{c.memberNumber}</div>
                  </td>
                  <td>
                    <span className="text-xs text-muted-foreground">{c.type.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="hidden md:table-cell text-sm text-muted-foreground">
                    {c.period ? formatPeriod(c.period) : '—'}
                  </td>
                  <td className="font-semibold text-sm">{formatCurrency(c.amount)}</td>
                  <td>
                    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', statusColor(c.status))}>
                      {c.status === 'CONFIRMED' ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {c.status}
                    </span>
                  </td>
                  <td className="hidden lg:table-cell text-sm text-muted-foreground">
                    {c.paymentDate ? formatDate(c.paymentDate) : <span className="text-amber-500 flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Awaiting</span>}
                  </td>
                  <td className="hidden lg:table-cell text-sm text-muted-foreground">{c.paymentMethod ?? '—'}</td>
                  <td className="hidden xl:table-cell font-mono text-xs text-muted-foreground">{c.reference ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {recordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setRecordOpen(false)} />
          <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2"><DollarSign className="h-4 w-4 text-apex-gold" /> Record Payment</h3>
              <button onClick={() => setRecordOpen(false)} className="text-muted-foreground hover:text-foreground text-xl">×</button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Contribution Type', field: 'type', type: 'select', options: [{ v: 'MONTHLY', l: 'Monthly Contribution' }, { v: 'REGISTRATION_FEE', l: 'Registration Fee' }, { v: 'TOPUP', l: 'Top-up' }, { v: 'PENALTY_PAYMENT', l: 'Penalty Payment' }] },
                { label: 'Amount (UGX)', field: 'amount', type: 'number' },
                { label: 'Payment Period', field: 'period', type: 'month' },
                { label: 'Payment Method', field: 'method', type: 'select', options: PAYMENT_METHODS.map(m => ({ v: m, l: m })) },
                { label: 'Bank/Mobile Reference', field: 'reference', type: 'text' },
              ].map(f => (
                <div key={f.field}>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">{f.label}</label>
                  {f.type === 'select' ? (
                    <select value={form[f.field as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.field]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border bg-background text-sm">
                      {f.options?.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                    </select>
                  ) : (
                    <input type={f.type} value={form[f.field as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.field]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setRecordOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
              <button onClick={handleRecord} className="flex-1 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                Record Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
