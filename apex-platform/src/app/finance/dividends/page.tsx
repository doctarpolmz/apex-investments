'use client';
import { useState } from 'react';
import { DollarSign, Plus, Download, CheckCircle, Clock, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency, formatCompactCurrency } from '@/utils/formatters';
import { calculateDistributableProfit, calculatePerUnitDividend } from '@/utils/calculations';
import { PageHeader } from '@/components/shared';
import { toast } from 'sonner';

const MOCK_DIVIDENDS = [
  {
    id: '1', financialYear: 2025, declaredDate: '2026-04-30',
    totalNetProfit: 3200000, reinvestAmount: 960000, distributedAmount: 2240000,
    perUnitAmount: 6137, status: 'DISTRIBUTED',
    payments: [
      { memberName: 'David Kamya', memberNumber: 'AIS-0001', units: 52, amount: 319124, status: 'PAID', paidAt: '2026-05-15' },
      { memberName: 'Sarah Nakato', memberNumber: 'AIS-0002', units: 45, amount: 276165, status: 'PAID', paidAt: '2026-05-15' },
      { memberName: 'Robert Ssemakula', memberNumber: 'AIS-0003', units: 48, amount: 294576, status: 'PAID', paidAt: '2026-05-15' },
    ],
  },
];

export default function DividendsPage() {
  const [calcOpen, setCalcOpen] = useState(false);
  const [netProfit, setNetProfit] = useState('');
  const [totalUnits, setTotalUnits] = useState('365');
  const [expanded, setExpanded] = useState(null as string | null);

  const calc = netProfit ? calculateDistributableProfit(+netProfit) : null;
  const perUnit = calc && +totalUnits > 0 ? calculatePerUnitDividend(calc.distributedAmount, +totalUnits) : 0;

  return (
    <div className="space-y-6 pb-6">
      <PageHeader title="Dividends" subtitle="Declare, calculate, and distribute member dividends" icon={DollarSign}
        actions={
          <div className="flex gap-2">
            <button onClick={() => setCalcOpen(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
              <Calculator className="h-4 w-4" /> Calculator
            </button>
            <button onClick={() => toast.info('Complete a financial year first')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
              <Plus className="h-4 w-4" /> Declare Dividend
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Net Profit FY2025', value: formatCompactCurrency(3200000), color: 'text-apex-gold' },
          { label: 'Distributed (70%)', value: formatCompactCurrency(2240000), color: 'text-emerald-500' },
          { label: 'Reinvested (30%)', value: formatCompactCurrency(960000), color: 'text-blue-500' },
          { label: 'Per-Unit FY2025', value: formatCurrency(6137), color: 'text-purple-500' },
        ].map(s => (
          <div key={s.label} className="apex-card p-4 text-center">
            <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sm text-blue-400">
        Constitution: <strong>30% of net profit is reinvested</strong> into the fund, 70% distributed pro-rata by unit holdings.
      </div>

      {MOCK_DIVIDENDS.map(div => (
        <div key={div.id} className="apex-card overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b">
            <div>
              <h3 className="font-semibold">FY {div.financialYear} Dividend Declaration</h3>
              <div className="text-xs text-muted-foreground mt-0.5">Declared {formatDate(div.declaredDate)}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-emerald-500/10 text-emerald-500">{div.status}</span>
              <button className="p-1.5 rounded hover:bg-muted text-muted-foreground"><Download className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-3 divide-x">
            {[
              { label: 'Net Profit', value: formatCompactCurrency(div.totalNetProfit) },
              { label: 'Distributed', value: formatCompactCurrency(div.distributedAmount) },
              { label: 'Per Unit', value: formatCurrency(div.perUnitAmount) },
            ].map(s => (
              <div key={s.label} className="p-4 text-center">
                <div className="font-bold text-lg text-apex-gold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
          <button onClick={() => setExpanded(expanded === div.id ? null : div.id)}
            className="w-full p-3 text-xs text-muted-foreground hover:bg-muted/50 border-t">
            {expanded === div.id ? 'Hide' : 'Show'} payment records
          </button>
          {expanded === div.id && (
            <table className="apex-table">
              <thead><tr><th>Member</th><th>Units</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {div.payments.map(p => (
                  <tr key={p.memberNumber}>
                    <td><div className="font-medium text-sm">{p.memberName}</div><div className="text-xs font-mono text-muted-foreground">{p.memberNumber}</div></td>
                    <td>{p.units}</td>
                    <td className="font-semibold text-apex-gold">{formatCurrency(p.amount)}</td>
                    <td><span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full">{p.status}</span></td>
                    <td className="text-sm text-muted-foreground">{p.paidAt ? formatDate(p.paidAt) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}

      {calcOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setCalcOpen(false)} />
          <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Dividend Calculator</h3>
              <button onClick={() => setCalcOpen(false)} className="text-muted-foreground text-xl">x</button>
            </div>
            {[
              { label: 'Net Profit (UGX)', val: netProfit, set: setNetProfit },
              { label: 'Total Units Issued', val: totalUnits, set: setTotalUnits },
            ].map(f => (
              <div key={f.label}>
                <label className="block text-xs text-muted-foreground mb-1">{f.label}</label>
                <input type="number" value={f.val} onChange={e => f.set(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
              </div>
            ))}
            {calc && (
              <div className="p-4 rounded-xl bg-muted/50 space-y-2">
                {[
                  { label: 'Reinvested (30%)', value: formatCurrency(calc.reinvestAmount), color: 'text-blue-500' },
                  { label: 'Distributed (70%)', value: formatCurrency(calc.distributedAmount), color: 'text-emerald-500' },
                  { label: 'Per Unit Amount', value: formatCurrency(perUnit), color: 'text-apex-gold' },
                ].map(r => (
                  <div key={r.label} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{r.label}</span>
                    <span className={cn('font-bold', r.color)}>{r.value}</span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setCalcOpen(false)} className="w-full py-2 rounded-lg border text-sm hover:bg-muted">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
