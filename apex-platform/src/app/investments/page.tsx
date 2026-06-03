'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp, Plus, Filter, Building2, Landmark, Wheat,
  BarChart3, Download, Eye, ArrowUpRight, ArrowDownRight,
  DollarSign, Target, PieChart
} from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell, Tooltip, Legend
} from 'recharts';
import { cn } from '@/lib/utils';
import { formatCompactCurrency, formatPercent, investmentCategoryLabel, categoryColor, formatDate } from '@/utils/formatters';
import { calculateROI } from '@/utils/calculations';
import { AppLayout } from '@/components/layout/AppLayout';
import type { Investment } from '@/types';

const MOCK_INVESTMENTS: Investment[] = [
  {
    id: '1', name: 'Uganda Treasury Bonds (2-Year)',
    category: 'TREASURY_BOND', acquisitionDate: '2026-01-15',
    acquisitionCost: 15000000, currentValue: 15750000,
    lastValuationDate: '2026-05-01', status: 'ACTIVE',
    navAllocation: 43.1, actualROI: 5.0,
    description: 'Government of Uganda 2-year treasury bonds at 14% p.a.',
  },
  {
    id: '2', name: 'Centenary Bank Fixed Deposit',
    category: 'FIXED_DEPOSIT', acquisitionDate: '2026-02-01',
    acquisitionCost: 8000000, currentValue: 8320000,
    lastValuationDate: '2026-05-01', status: 'ACTIVE',
    navAllocation: 22.8, actualROI: 4.0,
    description: '12-month fixed deposit at 16% p.a.',
  },
  {
    id: '3', name: 'Namugongo Commercial Plot',
    category: 'REAL_ESTATE_URBAN', acquisitionDate: '2026-03-20',
    acquisitionCost: 7500000, currentValue: 8100000,
    lastValuationDate: '2026-04-30', status: 'ACTIVE',
    navAllocation: 22.2, actualROI: 8.0,
    description: '50×100 ft commercial plot on Namugongo Road.',
  },
  {
    id: '4', name: 'Mubende Poultry Farm Partnership',
    category: 'AGRIBUSINESS', acquisitionDate: '2026-04-01',
    acquisitionCost: 4000000, currentValue: 4120000,
    lastValuationDate: '2026-05-01', status: 'ACTIVE',
    navAllocation: 11.3, actualROI: 3.0,
    description: '25% equity stake in Mubende Poultry Farm Ltd.',
  },
  {
    id: '5', name: 'Uganda Treasury Bills (91-day)',
    category: 'TREASURY_BILL', acquisitionDate: '2026-04-15',
    acquisitionCost: 2000000, currentValue: 2060000,
    lastValuationDate: '2026-05-01', status: 'ACTIVE',
    navAllocation: 5.6, actualROI: 3.0,
    description: 'Rolling 91-day treasury bills.',
  },
];

const DIVERSIFICATION_LIMITS = [
  { category: 'Govt Securities', max: 50, icon: Landmark },
  { category: 'Real Estate', max: 40, icon: Building2 },
  { category: 'Agribusiness', max: 30, icon: Wheat },
  { category: 'Private Equity', max: 20, icon: TrendingUp },
];

export default function InvestmentsPage() {
  const [filter, setFilter] = useState('');

  const totalNav = MOCK_INVESTMENTS.reduce((s, i) => s + (i.currentValue ?? 0), 0);
  const totalCost = MOCK_INVESTMENTS.reduce((s, i) => s + i.acquisitionCost, 0);
  const totalReturn = totalNav - totalCost;
  const overallROI = calculateROI(totalNav, totalCost);

  const allocationData = MOCK_INVESTMENTS.map(i => ({
    name: investmentCategoryLabel(i.category).replace(/\s+/g, '\n'),
    value: i.currentValue ?? 0,
  }));

  const filtered = MOCK_INVESTMENTS.filter(i =>
    !filter || i.category === filter
  );

  const categories = [...new Set(MOCK_INVESTMENTS.map(i => i.category))];

  const STATUS_ICON: Record<string, React.ElementType> = {
    TREASURY_BOND: Landmark,
    TREASURY_BILL: Landmark,
    FIXED_DEPOSIT: DollarSign,
    REAL_ESTATE_URBAN: Building2,
    REAL_ESTATE_PERI_URBAN: Building2,
    AGRIBUSINESS: Wheat,
    PRIVATE_EQUITY: BarChart3,
    STARTUP_EQUITY: TrendingUp,
    JOINT_VENTURE: Target,
    OTHER: BarChart3,
  };

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-apex-gold" /> Investment Portfolio
            </h1>
            <p className="text-muted-foreground text-sm">Manage assets, proposals, and performance tracking</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
              <Download className="h-4 w-4" /> Report
            </button>
            <Link href="/investments/proposals/create">
              <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light cursor-pointer">
                <Plus className="h-4 w-4" /> Submit Proposal
              </span>
            </Link>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Portfolio Value', value: formatCompactCurrency(totalNav), sub: 'Current market value', color: 'text-apex-gold', up: true },
            { label: 'Total Invested', value: formatCompactCurrency(totalCost), sub: 'Acquisition cost', color: 'text-foreground', up: null },
            { label: 'Total Return', value: formatCompactCurrency(totalReturn), sub: 'Unrealised gain', color: 'text-emerald-500', up: true },
            { label: 'Overall ROI', value: formatPercent(overallROI), sub: 'Since inception', color: overallROI >= 0 ? 'text-emerald-500' : 'text-red-500', up: overallROI >= 0 },
          ].map(s => (
            <div key={s.label} className="apex-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-muted-foreground font-medium">{s.label}</div>
                  <div className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
                </div>
                {s.up !== null && (
                  s.up
                    ? <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                    : <ArrowDownRight className="h-4 w-4 text-red-500" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Allocation pie */}
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-1">Asset Allocation</h3>
            <p className="text-xs text-muted-foreground mb-3">By category (% of portfolio)</p>
            <ResponsiveContainer width="100%" height={160}>
              <RechartsPie data={allocationData}>
                <Pie data={allocationData} dataKey="value" cx="50%" cy="50%" outerRadius={65} strokeWidth={0}>
                  {allocationData.map((_, i) => (
                    <Cell key={i} fill={categoryColor(MOCK_INVESTMENTS[i].category)} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatCompactCurrency(v)} />
              </RechartsPie>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {MOCK_INVESTMENTS.map(inv => (
                <div key={inv.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor(inv.category) }} />
                    <span className="text-muted-foreground truncate max-w-[130px]">{investmentCategoryLabel(inv.category)}</span>
                  </div>
                  <span className="font-medium">{inv.navAllocation?.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Diversification compliance */}
          <div className="apex-card p-5 lg:col-span-2">
            <h3 className="font-semibold mb-1">Diversification Limits</h3>
            <p className="text-xs text-muted-foreground mb-4">Constitutional allocation caps (per Article on Investments)</p>
            <div className="space-y-4">
              {[
                { label: 'Government Securities', current: 48.7, max: 50, color: 'bg-blue-500' },
                { label: 'Real Estate', current: 22.2, max: 40, color: 'bg-amber-500' },
                { label: 'Agribusiness', current: 11.3, max: 30, color: 'bg-emerald-500' },
                { label: 'Private / Startup Equity', current: 0, max: 20, color: 'bg-purple-500' },
              ].map(item => {
                const pct = (item.current / item.max) * 100;
                const warning = pct > 85;
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className={warning ? 'text-amber-500 font-medium' : 'text-muted-foreground'}>
                        {item.label} {warning ? '⚠' : ''}
                      </span>
                      <span className="font-medium">
                        {item.current.toFixed(1)}% / {item.max}% max
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-muted overflow-hidden relative">
                      <div
                        className={cn('h-full rounded-full transition-all', item.color, warning && 'animate-pulse')}
                        style={{ width: `${Math.min(100, (item.current / item.max) * 100)}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-px bg-red-500/50"
                        style={{ left: '100%' }}
                        title="Maximum limit"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <button
            onClick={() => setFilter('')}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', !filter ? 'bg-apex-gold text-apex-navy' : 'border hover:bg-muted')}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', filter === cat ? 'bg-apex-gold text-apex-navy' : 'border hover:bg-muted')}
            >
              {investmentCategoryLabel(cat)}
            </button>
          ))}
        </div>

        {/* Investment cards */}
        <div className="grid lg:grid-cols-2 gap-4">
          {filtered.map(inv => {
            const Icon = STATUS_ICON[inv.category] ?? TrendingUp;
            const roi = calculateROI(inv.currentValue ?? inv.acquisitionCost, inv.acquisitionCost);
            const gain = (inv.currentValue ?? inv.acquisitionCost) - inv.acquisitionCost;
            return (
              <div key={inv.id} className="apex-card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: categoryColor(inv.category) + '20' }}>
                    <Icon className="h-5 w-5" style={{ color: categoryColor(inv.category) }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-sm">{inv.name}</h3>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: categoryColor(inv.category) + '20', color: categoryColor(inv.category) }}>
                          {investmentCategoryLabel(inv.category)}
                        </span>
                      </div>
                      <span className="text-xs text-emerald-500 px-2 py-0.5 rounded bg-emerald-500/10 font-medium">
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-1">{inv.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t">
                  <div>
                    <div className="text-[10px] text-muted-foreground">Invested</div>
                    <div className="text-sm font-bold">{formatCompactCurrency(inv.acquisitionCost)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">Current Value</div>
                    <div className="text-sm font-bold text-apex-gold">{formatCompactCurrency(inv.currentValue ?? 0)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">ROI</div>
                    <div className={cn('text-sm font-bold flex items-center gap-0.5', roi >= 0 ? 'text-emerald-500' : 'text-red-500')}>
                      {roi >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                      {formatPercent(roi, 1)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">
                    Acquired {formatDate(inv.acquisitionDate)} · {inv.navAllocation?.toFixed(1)}% of NAV
                  </span>
                  <Link href={`/investments/${inv.id}`}>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground hover:text-apex-gold transition-colors cursor-pointer">
                      <Eye className="h-3 w-3" /> Details
                    </span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
