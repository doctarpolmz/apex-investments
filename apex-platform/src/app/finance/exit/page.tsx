'use client';
import { useState } from 'react';
import { LogOut, ArrowLeftRight, AlertTriangle, Clock, CheckCircle, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency, formatCompactCurrency } from '@/utils/formatters';
import {
  calculateWithdrawalInstallments, calculateWithdrawalDates,
  TRANSFER_PROCESSING_FEE
} from '@/utils/calculations';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader, ConfirmDialog, StatusBadge } from '@/components/shared';
import { toast } from 'sonner';

const MOCK_WITHDRAWALS = [
  {
    id: '1', memberName: 'Former Member A', memberNumber: 'AIS-0011',
    noticeDate: '2026-03-01', noticeEndDate: '2026-05-29',
    status: 'NOTICE_PERIOD', totalUnits: 22, unitValueAtExit: 100000,
    totalAmount: 2200000, netPayable: 2180000, deductions: 20000,
    installment1Paid: false, installment2Paid: false, installment3Paid: false,
    reason: 'Relocation to the United Kingdom',
  },
];

const MOCK_TRANSFERS = [
  {
    id: '1', fromMemberName: 'David Kamya', fromMemberNumber: 'AIS-0001',
    toMemberName: 'Sarah Nakato', toMemberNumber: 'AIS-0002',
    units: 5, pricePerUnit: 100000, totalAmount: 500000,
    processingFee: 20000, isExternal: false,
    status: 'PENDING', createdAt: '2026-05-20',
  },
];

export default function ExitTransferPage() {
  const [tab, setTab] = useState<'withdrawals' | 'transfers'>('withdrawals');
  const [withdrawalForm, setWithdrawalForm] = useState({ memberId: '', reason: '' });
  const [transferForm, setTransferForm] = useState({ fromId: '', toId: '', units: '', reason: '' });
  const [withdrawalOpen, setWithdrawalOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  // Preview withdrawal calculation
  const previewUnits = 22;
  const previewUnitValue = 100000;
  const previewTotal = previewUnits * previewUnitValue;
  const installments = calculateWithdrawalInstallments(previewTotal - TRANSFER_PROCESSING_FEE);
  const dates = calculateWithdrawalDates(new Date());

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader
          title="Exit & Transfers"
          subtitle="Manage member withdrawals, exits, and unit transfers"
          icon={LogOut}
          actions={
            <div className="flex gap-2">
              <button onClick={() => setWithdrawalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted">
                <LogOut className="h-4 w-4" /> Notice of Withdrawal
              </button>
              <button onClick={() => setTransferOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                <ArrowLeftRight className="h-4 w-4" /> New Transfer
              </button>
            </div>
          }
        />

        {/* Info boxes */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm">
            <div className="font-semibold text-amber-500 mb-2 flex items-center gap-2">
              <LogOut className="h-4 w-4" /> Withdrawal Policy
            </div>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• 90-day written notice required before exit</li>
              <li>• Exit valuation at end of notice period</li>
              <li>• Settlement in 3 equal monthly instalments</li>
              <li>• Outstanding penalties deducted from exit value</li>
              <li>• UGX 20,000 processing fee applies</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sm">
            <div className="font-semibold text-blue-500 mb-2 flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4" /> Transfer Policy
            </div>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• Internal transfers: between existing members only</li>
              <li>• Right of first refusal: offer to existing members first</li>
              <li>• External sales require committee approval</li>
              <li>• 20% maximum exposure cap enforced post-transfer</li>
              <li>• UGX 20,000 processing fee per transfer</li>
            </ul>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {['withdrawals', 'transfers'].map(t => (
            <button key={t} onClick={() => setTab(t as typeof tab)}
              className={cn('px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
                tab === t ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground')}>
              {t}
            </button>
          ))}
        </div>

        {/* Withdrawals */}
        {tab === 'withdrawals' && (
          <div className="space-y-4">
            {MOCK_WITHDRAWALS.map(w => {
              const daysLeft = Math.max(0, Math.floor((new Date(w.noticeEndDate).getTime() - Date.now()) / 86400000));
              const inst = calculateWithdrawalInstallments(w.netPayable);
              return (
                <div key={w.id} className="apex-card p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="font-semibold">{w.memberName}</div>
                      <div className="text-xs font-mono text-muted-foreground">{w.memberNumber}</div>
                      <div className="text-xs text-muted-foreground mt-1">Reason: {w.reason}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={w.status} size="sm" />
                      {w.status === 'NOTICE_PERIOD' && (
                        <span className={cn('text-xs font-medium', daysLeft <= 7 ? 'text-red-500' : 'text-amber-500')}>
                          {daysLeft} days remaining
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: 'Units', value: `${w.totalUnits}` },
                      { label: 'Unit Value', value: formatCurrency(w.unitValueAtExit) },
                      { label: 'Gross Value', value: formatCompactCurrency(w.totalAmount) },
                      { label: 'Net Payable', value: formatCompactCurrency(w.netPayable), color: 'text-apex-gold' },
                    ].map(s => (
                      <div key={s.label} className="bg-muted/50 rounded-lg p-3 text-center">
                        <div className={cn('font-bold text-sm', s.color)}>{s.value}</div>
                        <div className="text-xs text-muted-foreground">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground">Payment Schedule</div>
                    {[
                      { label: 'Instalment 1', amount: inst.installment1, date: formatDate(dates.installment1Date.toISOString()), paid: w.installment1Paid },
                      { label: 'Instalment 2', amount: inst.installment2, date: formatDate(dates.installment2Date.toISOString()), paid: w.installment2Paid },
                      { label: 'Instalment 3', amount: inst.installment3, date: formatDate(dates.installment3Date.toISOString()), paid: w.installment3Paid },
                    ].map(inst => (
                      <div key={inst.label} className={cn('flex items-center justify-between p-2 rounded-lg border text-sm',
                        inst.paid ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-border')}>
                        <div className="flex items-center gap-2">
                          {inst.paid
                            ? <CheckCircle className="h-4 w-4 text-emerald-500" />
                            : <Clock className="h-4 w-4 text-muted-foreground" />}
                          <span>{inst.label}</span>
                          <span className="text-muted-foreground text-xs">— due {inst.date}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium">{formatCurrency(inst.amount)}</span>
                          {!inst.paid && (
                            <button onClick={() => toast.success(`${inst.label} marked as paid`)}
                              className="text-xs text-emerald-500 hover:underline">Mark Paid</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {MOCK_WITHDRAWALS.length === 0 && (
              <div className="apex-card p-8 text-center text-muted-foreground">
                <LogOut className="h-10 w-10 mx-auto mb-3 opacity-20" />
                <p>No active withdrawal requests.</p>
              </div>
            )}
          </div>
        )}

        {/* Transfers */}
        {tab === 'transfers' && (
          <div className="space-y-4">
            {MOCK_TRANSFERS.map(t => (
              <div key={t.id} className="apex-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <span className="font-medium text-sm">{t.fromMemberName}</span>
                      <ArrowLeftRight className="h-4 w-4 text-apex-gold" />
                      <span className="font-medium text-sm">{t.toMemberName}</span>
                      {t.isExternal && <span className="text-xs bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded">External</span>}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div><span className="text-muted-foreground">Units: </span><strong>{t.units}</strong></div>
                      <div><span className="text-muted-foreground">Price/Unit: </span><strong>{formatCurrency(t.pricePerUnit)}</strong></div>
                      <div><span className="text-muted-foreground">Total: </span><strong>{formatCompactCurrency(t.totalAmount)}</strong></div>
                      <div><span className="text-muted-foreground">Fee: </span><strong>{formatCurrency(t.processingFee)}</strong></div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Submitted: {formatDate(t.createdAt)}</div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={t.status} />
                    {t.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button onClick={() => toast.success('Transfer approved')}
                          className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-500 flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" /> Approve
                        </button>
                        <button onClick={() => toast.error('Transfer rejected')}
                          className="text-xs border border-red-500/30 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-500/10">
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Withdrawal modal */}
        {withdrawalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setWithdrawalOpen(false)} />
            <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
              <h3 className="font-bold">Lodge Withdrawal Notice</h3>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500">
                <AlertTriangle className="h-4 w-4 inline mr-1" />
                90-day notice period begins from today. Settlement in 3 monthly instalments after valuation.
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Reason for Withdrawal</label>
                <textarea value={withdrawalForm.reason}
                  onChange={e => setWithdrawalForm(f => ({ ...f, reason: e.target.value }))}
                  placeholder="Please provide your reason for withdrawal..."
                  rows={3} className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setWithdrawalOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
                <button onClick={() => { toast.success('Withdrawal notice lodged — 90-day period begins today'); setWithdrawalOpen(false); }}
                  className="flex-1 py-2 rounded-lg bg-amber-600 text-white font-semibold text-sm hover:bg-amber-500">
                  Lodge Notice
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Transfer modal */}
        {transferOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setTransferOpen(false)} />
            <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
              <h3 className="font-bold">Request Unit Transfer</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'From Member (Seller)', field: 'fromId', placeholder: 'Select member...' },
                  { label: 'To Member (Buyer)', field: 'toId', placeholder: 'Select member...' },
                  { label: 'Units to Transfer', field: 'units', placeholder: '0' },
                  { label: 'Reason / Notes', field: 'reason', placeholder: 'Optional notes' },
                ].map(f => (
                  <div key={f.field} className={f.field === 'reason' ? 'col-span-2' : ''}>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">{f.label}</label>
                    <input value={transferForm[f.field as keyof typeof transferForm]}
                      onChange={e => setTransferForm(p => ({ ...p, [f.field]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-blue-500/10 text-xs text-blue-400">
                Processing fee: {formatCurrency(TRANSFER_PROCESSING_FEE)} · 20% exposure cap enforced
              </div>
              <div className="flex gap-3">
                <button onClick={() => setTransferOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
                <button onClick={() => { toast.success('Transfer request submitted for approval'); setTransferOpen(false); }}
                  className="flex-1 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm">
                  Submit Request
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
