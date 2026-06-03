'use client';
import { useState } from 'react';
import { BarChart3, Download, FileText, DollarSign, TrendingUp, Users, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatCompactCurrency } from '@/utils/formatters';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line
} from 'recharts';
import { AppLayout } from '@/components/layout/AppLayout';
import { exportMembersToExcel, exportContributionsToExcel, exportNAVToExcel } from '@/lib/excel/exporter';
import { toast } from 'sonner';

const INCOME_STATEMENT = [
  { category: 'Investment Income', items: [
    { label: 'Treasury Bond Interest', amount: 1800000 },
    { label: 'Fixed Deposit Interest', amount: 960000 },
    { label: 'Rental Income', amount: 0 },
    { label: 'Capital Gains', amount: 0 },
  ]},
  { category: 'Operating Income', items: [
    { label: 'Registration Fees', amount: 200000 },
    { label: 'Penalty Collections', amount: 150000 },
  ]},
];

const EXPENSES = [
  { label: 'Administrative Expenses', amount: 380000 },
  { label: 'Meeting Costs', amount: 120000 },
  { label: 'Legal & Compliance', amount: 200000 },
  { label: 'Bank Charges', amount: 45000 },
];

const NAV_GROWTH = [
  { quarter: 'Q1 2025', nav: 0, units: 0 },
  { quarter: 'Q2 2025', nav: 8000000, units: 80 },
  { quarter: 'Q3 2025', nav: 14500000, units: 145 },
  { quarter: 'Q4 2025', nav: 22000000, units: 220 },
  { quarter: 'Q1 2026', nav: 36500000, units: 365 },
];

const CONTRIBUTION_TREND = [
  { month: 'Jan', collected: 1400000, target: 2000000, rate: 70 },
  { month: 'Feb', collected: 1800000, target: 2000000, rate: 90 },
  { month: 'Mar', collected: 1600000, target: 2000000, rate: 80 },
  { month: 'Apr', collected: 1900000, target: 2000000, rate: 95 },
  { month: 'May', collected: 1700000, target: 2000000, rate: 85 },
];

const REPORTS_LIST = [
  { id: 'financial', label: 'Financial Statements', icon: DollarSign, desc: 'Balance sheet, income statement, cash flow', action: () => toast.success('Generating financial statements PDF...') },
  { id: 'members', label: 'Member Register', icon: Users, desc: 'Full member database with status and units', action: () => exportMembersToExcel([]) },
  { id: 'nav', label: 'NAV Report', icon: TrendingUp, desc: 'Quarterly NAV calculations and unit values', action: () => exportNAVToExcel([]) },
  { id: 'contributions', label: 'Contribution Report', icon: BarChart3, desc: 'Monthly collection records and compliance', action: () => exportContributionsToExcel([]) },
  { id: 'dividends', label: 'Dividend Report', icon: DollarSign, desc: 'Per-member dividend allocations', action: () => toast.success('Generating dividend report...') },
  { id: 'agm', label: 'AGM Report Pack', icon: Calendar, desc: 'Annual general meeting full pack', action: () => toast.success('Compiling AGM report pack...') },
  { id: 'audit', label: 'Audit Pack', icon: FileText, desc: 'Full audit-grade financial evidence pack', action: () => toast.success('Generating audit pack...') },
  { id: 'investments', label: 'Investment Report', icon: TrendingUp, desc: 'Portfolio performance and ROI analysis', action: () => toast.success('Generating investment report...') },
];

const totalIncome = INCOME_STATEMENT.flatMap(g => g.items).reduce((s, i) => s + i.amount, 0);
const totalExpenses = EXPENSES.reduce((s, e) => s + e.amount, 0);
const netProfit = totalIncome - totalExpenses;

export default function FinancialReportsPage() {
  const [section, setSection] = useState<'overview' | 'income' | 'nav' | 'contributions'>('overview');

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-apex-gold" /> Reports & Analytics
            </h1>
            <p className="text-muted-foreground text-sm">Generate and export financial, member, and governance reports</p>
          </div>
        </div>

        {/* Quick export grid */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Quick Exports</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {REPORTS_LIST.map(r => (
              <button key={r.id} onClick={r.action}
                className="apex-card p-4 text-left hover:shadow-md hover:border-apex-gold/30 transition-all group">
                <r.icon className="h-5 w-5 text-apex-gold mb-2" />
                <div className="font-medium text-sm">{r.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
                <div className="flex items-center gap-1 text-xs text-apex-gold mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Download className="h-3 w-3" /> Export
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Section tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {(['overview', 'income', 'nav', 'contributions'] as const).map(t => (
            <button key={t} onClick={() => setSection(t)}
              className={cn('px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
                section === t ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground')}>
              {t === 'nav' ? 'NAV Growth' : t === 'income' ? 'Income Statement' : t === 'contributions' ? 'Contributions' : 'Overview'}
            </button>
          ))}
        </div>

        {/* Overview */}
        {section === 'overview' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="apex-card p-5 lg:col-span-2">
              <h3 className="font-semibold mb-4">NAV Growth Trend</h3>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={NAV_GROWTH}>
                  <defs>
                    <linearGradient id="navGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="text-border" stroke="currentColor" />
                  <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => `${(v/1e6).toFixed(0)}M`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => formatCompactCurrency(v)} />
                  <Area type="monotone" dataKey="nav" name="NAV" stroke="#C9A84C" strokeWidth={2} fill="url(#navGrad2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* P&L summary */}
            <div className="apex-card p-5">
              <h3 className="font-semibold mb-4">P&L Summary (2026)</h3>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-xs text-emerald-500 font-medium">Total Income</div>
                  <div className="text-xl font-bold text-emerald-500">{formatCompactCurrency(totalIncome)}</div>
                </div>
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="text-xs text-red-500 font-medium">Total Expenses</div>
                  <div className="text-xl font-bold text-red-500">{formatCompactCurrency(totalExpenses)}</div>
                </div>
                <div className="p-3 rounded-lg bg-apex-gold/10 border border-apex-gold/20">
                  <div className="text-xs text-apex-gold font-medium">Net Profit</div>
                  <div className="text-xl font-bold text-apex-gold">{formatCompactCurrency(netProfit)}</div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Margin: {((netProfit / totalIncome) * 100).toFixed(1)}% | 30% to be reinvested
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Income Statement */}
        {section === 'income' && (
          <div className="apex-card overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="font-semibold">Income Statement — Year to Date 2026</h3>
              <button className="flex items-center gap-1.5 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted" onClick={() => toast.success('Generating income statement PDF...')}>
                <Download className="h-3.5 w-3.5" /> Export PDF
              </button>
            </div>
            <div className="p-5 space-y-6">
              {INCOME_STATEMENT.map(group => (
                <div key={group.category}>
                  <h4 className="text-sm font-semibold text-apex-gold mb-3 apex-accent">{group.category}</h4>
                  <div className="space-y-2">
                    {group.items.map(item => (
                      <div key={item.label} className="flex justify-between py-2 border-b text-sm">
                        <span className="text-muted-foreground pl-4">{item.label}</span>
                        <span className={cn('font-medium', item.amount > 0 ? 'text-emerald-500' : 'text-muted-foreground')}>{formatCurrency(item.amount)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between py-2 font-semibold text-sm">
                      <span>Sub-total</span>
                      <span className="text-emerald-500">{formatCurrency(group.items.reduce((s,i) => s+i.amount, 0))}</span>
                    </div>
                  </div>
                </div>
              ))}

              <div>
                <h4 className="text-sm font-semibold text-red-500 mb-3 apex-accent">Expenses</h4>
                <div className="space-y-2">
                  {EXPENSES.map(e => (
                    <div key={e.label} className="flex justify-between py-2 border-b text-sm">
                      <span className="text-muted-foreground pl-4">{e.label}</span>
                      <span className="font-medium text-red-500">({formatCurrency(e.amount)})</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-2 font-semibold text-sm">
                    <span>Total Expenses</span>
                    <span className="text-red-500">({formatCurrency(totalExpenses)})</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between py-4 border-t-2 font-bold text-lg">
                <span>Net Profit</span>
                <span className="text-apex-gold">{formatCurrency(netProfit)}</span>
              </div>
            </div>
          </div>
        )}

        {/* NAV Growth */}
        {section === 'nav' && (
          <div className="space-y-6">
            <div className="apex-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">NAV & Unit Value Growth</h3>
                <button className="flex items-center gap-1.5 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted" onClick={() => exportNAVToExcel([])}>
                  <Download className="h-3.5 w-3.5" /> Export Excel
                </button>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={NAV_GROWTH}>
                  <CartesianGrid strokeDasharray="3 3" className="text-border" stroke="currentColor" />
                  <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="nav" tickFormatter={v => `${(v/1e6).toFixed(0)}M`} tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="units" orientation="right" tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number, name) => name === 'nav' ? formatCompactCurrency(v) : v.toString()} />
                  <Legend />
                  <Line yAxisId="nav" type="monotone" dataKey="nav" name="NAV (UGX)" stroke="#C9A84C" strokeWidth={2} dot={{ r: 5 }} />
                  <Line yAxisId="units" type="monotone" dataKey="units" name="Units Issued" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="apex-card overflow-hidden">
              <div className="p-4 border-b"><h3 className="font-semibold">NAV Calculation History</h3></div>
              <table className="apex-table">
                <thead><tr><th>Quarter</th><th>Total NAV</th><th>Units Issued</th><th>Unit Value</th><th>Growth</th></tr></thead>
                <tbody>
                  {NAV_GROWTH.filter(n => n.nav > 0).map((n, i, arr) => {
                    const prev = i > 0 ? arr[i-1].nav : 0;
                    const growth = prev > 0 ? ((n.nav - prev) / prev * 100).toFixed(1) : '—';
                    return (
                      <tr key={n.quarter}>
                        <td className="font-medium">{n.quarter}</td>
                        <td className="text-apex-gold font-semibold">{formatCompactCurrency(n.nav)}</td>
                        <td>{n.units}</td>
                        <td>{formatCurrency(n.nav / n.units)}</td>
                        <td className={cn('font-medium', typeof growth === 'string' && growth !== '—' && parseFloat(growth) >= 0 ? 'text-emerald-500' : 'text-muted-foreground')}>
                          {growth !== '—' ? `+${growth}%` : growth}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Contributions */}
        {section === 'contributions' && (
          <div className="apex-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Monthly Contribution Analytics</h3>
              <button className="flex items-center gap-1.5 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted" onClick={() => exportContributionsToExcel([])}>
                <Download className="h-3.5 w-3.5" /> Export
              </button>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={CONTRIBUTION_TREND} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" className="text-border" stroke="currentColor" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="amount" tickFormatter={v => `${(v/1e6).toFixed(1)}M`} tick={{ fontSize: 10 }} />
                <YAxis yAxisId="rate" orientation="right" unit="%" tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="amount" dataKey="target" name="Target" fill="#1E3A5F" radius={[3,3,0,0]} />
                <Bar yAxisId="amount" dataKey="collected" name="Collected" fill="#C9A84C" radius={[3,3,0,0]} />
                <Line yAxisId="rate" type="monotone" dataKey="rate" name="Collection Rate %" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
              </BarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t text-center">
              <div>
                <div className="text-lg font-bold text-apex-gold">{formatCompactCurrency(CONTRIBUTION_TREND.reduce((s,c) => s+c.collected, 0))}</div>
                <div className="text-xs text-muted-foreground">Total Collected YTD</div>
              </div>
              <div>
                <div className="text-lg font-bold">{(CONTRIBUTION_TREND.reduce((s,c) => s+c.rate, 0) / CONTRIBUTION_TREND.length).toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground">Avg Collection Rate</div>
              </div>
              <div>
                <div className="text-lg font-bold text-emerald-500">{formatCompactCurrency(CONTRIBUTION_TREND.reduce((s,c) => s+c.target, 0) - CONTRIBUTION_TREND.reduce((s,c) => s+c.collected, 0))}</div>
                <div className="text-xs text-muted-foreground">Total Shortfall</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
