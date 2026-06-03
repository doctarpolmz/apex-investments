'use client';
import { useState } from 'react';
import { TrendingUp, Plus, Download, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency, formatCompactCurrency } from '@/utils/formatters';
import { calculateNAV, calculateUnitValue, UNIT_PAR_VALUE } from '@/utils/calculations';
import { toast } from 'sonner';

const MOCK_NAV = [
  { id: '1', quarter: '2026-Q1', recordDate: '2026-03-31', totalBankBalance: 22000000, sovereignBondValue: 15000000, propertyValue: 0, otherAssetValue: 0, totalLiabilities: 500000, totalNav: 36500000, totalUnitsIssued: 365, unitValue: 100000, calculatedBy: 'Treasurer', createdAt: '2026-04-05' },
  { id: '2', quarter: '2025-Q4', recordDate: '2025-12-31', totalBankBalance: 14000000, sovereignBondValue: 8000000, propertyValue: 0, otherAssetValue: 0, totalLiabilities: 0, totalNav: 22000000, totalUnitsIssued: 220, unitValue: 100000, calculatedBy: 'Treasurer', createdAt: '2026-01-10' },
  { id: '3', quarter: '2025-Q3', recordDate: '2025-09-30', totalBankBalance: 9000000, sovereignBondValue: 5500000, propertyValue: 0, otherAssetValue: 0, totalLiabilities: 0, totalNav: 14500000, totalUnitsIssued: 145, unitValue: 100000, calculatedBy: 'Treasurer', createdAt: '2025-10-08' },
];

export default function NAVPage() {
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcForm, setCalcForm] = useState({ bankBalance: '', bonds: '', property: '', other: '', liabilities: '', units: '' });

  const latest = MOCK_NAV[0];
  const prev = MOCK_NAV[1];
  const growth = prev ? ((latest.totalNav - prev.totalNav) / prev.totalNav) * 100 : 0;
  const unitsGrowth = prev ? latest.totalUnitsIssued - prev.totalUnitsIssued : 0;

  const calcNav = calcForm.bankBalance
    ? calculateNAV({ bankBalance: +calcForm.bankBalance, sovereignBondValue: +calcForm.bonds || 0, propertyValue: +calcForm.property || 0, otherAssets: +calcForm.other || 0, totalLiabilities: +calcForm.liabilities || 0 })
    : 0;
  const calcUnitVal = calcNav > 0 && +calcForm.units > 0 ? calculateUnitValue(calcNav, +calcForm.units) : 0;

  const handleSaveNav = () => {
    toast.success('NAV record saved successfully');
    setCalcOpen(false);
  };

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-apex-gold" /> NAV Records
          </h1>
          <p className="text-muted-foreground text-sm">Quarterly Net Asset Value calculations and unit tracking</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
            <Download className="h-4 w-4" /> Export
          </button>
          <button onClick={() => setCalcOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
            <Calculator className="h-4 w-4" /> New NAV Calculation
          </button>
        </div>
      </div>

      {/* Latest NAV highlight */}
      <div className="apex-card p-6 bg-gradient-to-br from-apex-navy-mid to-apex-navy-light border-apex-gold/30">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs text-apex-gold/70 font-medium uppercase tracking-wide">Latest NAV — {latest.quarter}</div>
            <div className="text-4xl font-bold text-white mt-1">{formatCompactCurrency(latest.totalNav)}</div>
            <div className="text-apex-gold/70 text-sm mt-1">as at {formatDate(latest.recordDate)}</div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-right">
            <div>
              <div className="text-apex-gold/60 text-xs">Unit Value</div>
              <div className="text-white font-bold text-xl">{formatCurrency(latest.unitValue)}</div>
            </div>
            <div>
              <div className="text-apex-gold/60 text-xs">Units Issued</div>
              <div className="text-white font-bold text-xl">{latest.totalUnitsIssued}</div>
            </div>
            <div>
              <div className="text-apex-gold/60 text-xs">NAV Growth</div>
              <div className={cn('font-bold text-lg', growth >= 0 ? 'text-emerald-400' : 'text-red-400')}>+{growth.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-apex-gold/60 text-xs">New Units Q/Q</div>
              <div className="text-white font-bold text-lg">+{unitsGrowth}</div>
            </div>
          </div>
        </div>
      </div>

      {/* NAV Breakdown */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="apex-card p-5">
          <h3 className="font-semibold mb-4">Asset Breakdown — {latest.quarter}</h3>
          <div className="space-y-3">
            {[
              { label: 'Cash & Bank Balances', value: latest.totalBankBalance, pct: (latest.totalBankBalance / latest.totalNav) * 100 },
              { label: 'Sovereign Bonds', value: latest.sovereignBondValue, pct: (latest.sovereignBondValue / latest.totalNav) * 100 },
              { label: 'Property & Real Estate', value: latest.propertyValue, pct: (latest.propertyValue / latest.totalNav) * 100 },
              { label: 'Other Assets', value: latest.otherAssetValue, pct: (latest.otherAssetValue / latest.totalNav) * 100 },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium">{formatCompactCurrency(item.value)} ({item.pct.toFixed(1)}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-apex-gold" style={{ width: `${Math.min(100, item.pct)}%` }} />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t flex justify-between text-sm font-semibold">
              <span>Less: Liabilities</span>
              <span className="text-red-500">({formatCompactCurrency(latest.totalLiabilities)})</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>Total NAV</span>
              <span className="text-apex-gold">{formatCompactCurrency(latest.totalNav)}</span>
            </div>
          </div>
        </div>

        <div className="apex-card p-5">
          <h3 className="font-semibold mb-4">Formula Reference</h3>
          <div className="space-y-3 text-sm">
            <div className="p-3 rounded-lg bg-muted/50 font-mono text-xs leading-relaxed">
              NAV = Bank + Bonds + Property + Other − Liabilities<br />
              Unit Value = NAV ÷ Total Units<br />
              Units/Payment = Amount ÷ Unit Value
            </div>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Par Value per Unit', value: formatCurrency(UNIT_PAR_VALUE) },
                { label: 'Current Unit Value', value: formatCurrency(latest.unitValue) },
                { label: 'Premium over Par', value: `${(((latest.unitValue - UNIT_PAR_VALUE) / UNIT_PAR_VALUE) * 100).toFixed(2)}%` },
                { label: 'Calculated By', value: latest.calculatedBy ?? '—' },
                { label: 'Record Date', value: formatDate(latest.recordDate) },
              ].map(r => (
                <div key={r.label} className="flex justify-between py-1.5 border-b last:border-0">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className="font-medium">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* History table */}
      <div className="apex-card overflow-hidden">
        <div className="p-5 border-b"><h3 className="font-semibold">NAV History</h3></div>
        <div className="overflow-x-auto">
          <table className="apex-table">
            <thead>
              <tr>
                <th>Quarter</th>
                <th>Date</th>
                <th>Bank Balance</th>
                <th>Bonds</th>
                <th>Liabilities</th>
                <th className="text-apex-gold">Total NAV</th>
                <th>Units</th>
                <th className="text-apex-gold">Unit Value</th>
                <th className="hidden md:table-cell">Growth</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_NAV.map((n, i) => {
                const prevN = MOCK_NAV[i + 1];
                const g = prevN ? ((n.totalNav - prevN.totalNav) / prevN.totalNav * 100) : null;
                return (
                  <tr key={n.id}>
                    <td className="font-medium">{n.quarter}</td>
                    <td className="text-sm text-muted-foreground">{formatDate(n.recordDate)}</td>
                    <td className="text-sm">{formatCompactCurrency(n.totalBankBalance)}</td>
                    <td className="text-sm">{formatCompactCurrency(n.sovereignBondValue)}</td>
                    <td className="text-sm text-red-500">({formatCompactCurrency(n.totalLiabilities)})</td>
                    <td className="font-bold text-apex-gold">{formatCompactCurrency(n.totalNav)}</td>
                    <td className="text-sm">{n.totalUnitsIssued}</td>
                    <td className="font-semibold">{formatCurrency(n.unitValue)}</td>
                    <td className="hidden md:table-cell">
                      {g !== null ? (
                        <span className={cn('text-sm font-medium', g >= 0 ? 'text-emerald-500' : 'text-red-500')}>
                          {g >= 0 ? '+' : ''}{g.toFixed(1)}%
                        </span>
                      ) : <span className="text-muted-foreground text-sm">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* NAV Calculator Modal */}
      {calcOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setCalcOpen(false)} />
          <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2"><Calculator className="h-4 w-4 text-apex-gold" /> NAV Calculator</h3>
              <button onClick={() => setCalcOpen(false)} className="text-muted-foreground text-xl">×</button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Bank Balance (UGX)', field: 'bankBalance' },
                { label: 'Sovereign Bond Value (UGX)', field: 'bonds' },
                { label: 'Property Value (UGX)', field: 'property' },
                { label: 'Other Assets (UGX)', field: 'other' },
                { label: 'Total Liabilities (UGX)', field: 'liabilities' },
                { label: 'Total Units Issued', field: 'units' },
              ].map(f => (
                <div key={f.field}>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">{f.label}</label>
                  <input type="number" value={calcForm[f.field as keyof typeof calcForm]}
                    onChange={e => setCalcForm(p => ({ ...p, [f.field]: e.target.value }))}
                    placeholder="0" className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              ))}
            </div>
            {calcNav > 0 && (
              <div className="p-4 rounded-lg bg-apex-gold/10 border border-apex-gold/30 space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Calculated NAV</span>
                  <span className="text-apex-gold">{formatCompactCurrency(calcNav)}</span>
                </div>
                {calcUnitVal > 0 && (
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Unit Value</span>
                    <span className="text-apex-gold">{formatCurrency(calcUnitVal)}</span>
                  </div>
                )}
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setCalcOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
              <button onClick={handleSaveNav} disabled={calcNav === 0}
                className="flex-1 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light disabled:opacity-50">
                Save NAV Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
