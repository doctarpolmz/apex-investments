'use client';
import { useState } from 'react';
import { TrendingUp, Download, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatDate, formatCompactCurrency, formatPercent, investmentCategoryLabel, categoryColor } from '@/utils/formatters';
import { calculateROI } from '@/utils/calculations';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import { toast } from 'sonner';

const INVESTMENTS = [
  { name: 'Uganda Treasury Bonds', cat: 'TREASURY_BOND', cost: 15000000, value: 15750000, date: '2026-01-15', roi: 5.0 },
  { name: 'Centenary Bank FD', cat: 'FIXED_DEPOSIT', cost: 8000000, value: 8320000, date: '2026-02-01', roi: 4.0 },
  { name: 'Namugongo Plot', cat: 'REAL_ESTATE_URBAN', cost: 7500000, value: 8100000, date: '2026-03-20', roi: 8.0 },
  { name: 'Mubende Poultry', cat: 'AGRIBUSINESS', cost: 4000000, value: 4120000, date: '2026-04-01', roi: 3.0 },
  { name: 'Treasury Bills', cat: 'TREASURY_BILL', cost: 2000000, value: 2060000, date: '2026-04-15', roi: 3.0 },
];

const PERFORMANCE_TREND = [
  { month: 'Jan', portfolio: 23000000 },
  { month: 'Feb', portfolio: 25500000 },
  { month: 'Mar', portfolio: 31000000 },
  { month: 'Apr', portfolio: 35500000 },
  { month: 'May', portfolio: 38350000 },
];

export default function InvestmentReportsPage() {
  const totalCost = INVESTMENTS.reduce((s, i) => s + i.cost, 0);
  const totalValue = INVESTMENTS.reduce((s, i) => s + i.value, 0);
  const totalReturn = totalValue - totalCost;
  const overallROI = ((totalValue - totalCost) / totalCost) * 100;

  const pieData = INVESTMENTS.map(i => ({ name: investmentCategoryLabel(i.cat), value: i.value }));

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Investment Reports" subtitle="Portfolio performance, ROI analysis, and diversification"
          icon={TrendingUp}
          actions={
            <button onClick={() => toast.success('Investment report exported')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
              <Download className="h-4 w-4" /> Export Report
            </button>
          }
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Invested', value: formatCompactCurrency(totalCost), color: 'text-foreground' },
            { label: 'Current Value', value: formatCompactCurrency(totalValue), color: 'text-apex-gold' },
            { label: 'Total Return', value: formatCompactCurrency(totalReturn), color: 'text-emerald-500' },
            { label: 'Overall ROI', value: formatPercent(overallROI), color: 'text-blue-500' },
          ].map(s => (
            <div key={s.label} className="apex-card p-4 text-center">
              <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="apex-card p-5 lg:col-span-2">
            <h3 className="font-semibold mb-4">Portfolio Value Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={PERFORMANCE_TREND}>
                <defs>
                  <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="text-border" stroke="currentColor" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => (v/1e6).toFixed(0)+'M'} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCompactCurrency(v as number)} />
                <Area type="monotone" dataKey="portfolio" name="Portfolio" stroke="#C9A84C" strokeWidth={2} fill="url(#pg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Asset Allocation</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} strokeWidth={0}>
                  {pieData.map((_, i) => <Cell key={i} fill={categoryColor(INVESTMENTS[i].cat)} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCompactCurrency(v as number)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="apex-card overflow-hidden">
          <div className="p-5 border-b font-semibold">Investment Performance Detail</div>
          <table className="apex-table">
            <thead><tr><th>Investment</th><th>Category</th><th>Cost</th><th>Value</th><th>Return</th><th>ROI</th><th>Date</th></tr></thead>
            <tbody>
              {INVESTMENTS.map(inv => {
                const gain = inv.value - inv.cost;
                return (
                  <tr key={inv.name}>
                    <td className="font-medium text-sm">{inv.name}</td>
                    <td><span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: categoryColor(inv.cat)+'20', color: categoryColor(inv.cat) }}>{investmentCategoryLabel(inv.cat)}</span></td>
                    <td className="text-sm">{formatCompactCurrency(inv.cost)}</td>
                    <td className="font-semibold text-apex-gold">{formatCompactCurrency(inv.value)}</td>
                    <td className="text-sm text-emerald-500">+{formatCompactCurrency(gain)}</td>
                    <td className="font-medium text-emerald-500">{formatPercent(inv.roi)}</td>
                    <td className="text-sm text-muted-foreground">{formatDate(inv.date)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-bold bg-muted/30">
                <td colSpan={2} className="p-4">TOTALS</td>
                <td className="p-4">{formatCompactCurrency(totalCost)}</td>
                <td className="p-4 text-apex-gold">{formatCompactCurrency(totalValue)}</td>
                <td className="p-4 text-emerald-500">+{formatCompactCurrency(totalReturn)}</td>
                <td className="p-4 text-emerald-500">{formatPercent(overallROI)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
