'use client';
import { useEffect, useState } from 'react';
import {
  Users, DollarSign, TrendingUp, Vote, Calendar,
  AlertTriangle, ArrowUpRight, ArrowDownRight, Activity,
  Building2, Shield, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useAuthStore } from '@/store';
import { formatCurrency, formatCompactCurrency, formatPercent } from '@/utils/formatters';
import { categoryColor } from '@/utils/formatters';
import type { DashboardMetrics } from '@/types';
import { cn } from '@/lib/utils';

// Mock data for demo
const MOCK_METRICS: DashboardMetrics = {
  totalMembers: 20,
  activeMembers: 17,
  totalNAV: 36_500_000,
  totalUnitsIssued: 365,
  currentUnitValue: 100_000,
  totalContributionsThisMonth: 1_700_000,
  pendingPenalties: 350_000,
  pendingInvestmentProposals: 3,
  upcomingMeetings: 2,
  openElections: 1,
  portfolioGrowth: 12.4,
  membershipGrowth: 5.3,
};

const MOCK_NAV_TREND = [
  { month: 'Jan', nav: 22000000 },
  { month: 'Feb', nav: 26500000 },
  { month: 'Mar', nav: 29000000 },
  { month: 'Apr', nav: 33000000 },
  { month: 'May', nav: 36500000 },
];

const MOCK_CONTRIBUTIONS = [
  { month: 'Jan', amount: 1400000, target: 2000000 },
  { month: 'Feb', amount: 1800000, target: 2000000 },
  { month: 'Mar', amount: 1600000, target: 2000000 },
  { month: 'Apr', amount: 1900000, target: 2000000 },
  { month: 'May', amount: 1700000, target: 2000000 },
];

const MOCK_PORTFOLIO = [
  { category: 'TREASURY_BOND', value: 15000000 },
  { category: 'FIXED_DEPOSIT', value: 8000000 },
  { category: 'REAL_ESTATE_URBAN', value: 7500000 },
  { category: 'AGRIBUSINESS', value: 4000000 },
  { category: 'TREASURY_BILL', value: 2000000 },
];

const MOCK_RECENT_ACTIVITY = [
  { id: 1, type: 'contribution', text: 'Contribution confirmed for David Kamya — May 2026', time: '2h ago', color: 'text-emerald-500' },
  { id: 2, type: 'election', text: 'Election "2026 Chairperson Election" opened for voting', time: '4h ago', color: 'text-blue-500' },
  { id: 3, type: 'investment', text: 'Investment proposal AIS-INV-003 approved by committee', time: '1d ago', color: 'text-apex-gold' },
  { id: 4, type: 'member', text: 'New member application received from Jane Amara', time: '1d ago', color: 'text-purple-500' },
  { id: 5, type: 'penalty', text: 'Penalty waiver approved for Robert Ssemakula', time: '2d ago', color: 'text-amber-500' },
];

interface MetricCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ElementType;
  iconColor: string;
  href?: string;
}

function MetricCard({ title, value, change, icon: Icon, iconColor }: MetricCardProps) {
  return (
    <div className="apex-card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-sm font-medium text-muted-foreground">{title}</div>
          <div className="text-2xl font-bold mt-1 tracking-tight">{value}</div>
          {change !== undefined && (
            <div className={cn(
              'flex items-center gap-1 text-xs font-medium mt-1',
              change >= 0 ? 'text-emerald-500' : 'text-red-500'
            )}>
              {change >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {Math.abs(change)}% this month
            </div>
          )}
        </div>
        <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', iconColor)}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  );
}

const CUSTOM_TOOLTIP = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-popover p-3 shadow-lg text-sm">
      <div className="font-medium mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="text-muted-foreground">
          {p.name ? `${p.name}: ` : ''}{formatCompactCurrency(p.value)}
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [metrics] = useState<DashboardMetrics>(MOCK_METRICS);

  const totalPortfolio = MOCK_PORTFOLIO.reduce((s, i) => s + i.value, 0);

  return (
    <div className="space-y-6 pb-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="text-apex-gold">{user?.fullName.split(' ')[0]}</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {new Date().toLocaleDateString('en-UG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          <span className="status-dot online" />
          <span>Live data</span>
        </div>
      </div>

      {/* Alert banner */}
      {metrics.openElections > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-apex-gold/10 border border-apex-gold/30">
          <Vote className="h-5 w-5 text-apex-gold flex-shrink-0" />
          <div className="flex-1">
            <span className="text-sm font-semibold text-apex-gold">Active Election</span>
            <span className="text-sm text-muted-foreground ml-2">Voting is currently open. Cast your vote before the deadline.</span>
          </div>
          <a href="/elections/active" className="text-xs text-apex-gold hover:underline font-medium whitespace-nowrap">
            Vote Now →
          </a>
        </div>
      )}

      {/* Metrics grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total NAV" value={formatCompactCurrency(metrics.totalNAV)} change={metrics.portfolioGrowth} icon={TrendingUp} iconColor="bg-apex-gold" />
        <MetricCard title="Active Members" value={`${metrics.activeMembers}/${metrics.totalMembers}`} change={metrics.membershipGrowth} icon={Users} iconColor="bg-blue-500" />
        <MetricCard title="Unit Value" value={formatCurrency(metrics.currentUnitValue)} icon={DollarSign} iconColor="bg-emerald-500" />
        <MetricCard title="This Month" value={formatCompactCurrency(metrics.totalContributionsThisMonth)} icon={BarChart3} iconColor="bg-purple-500" />
      </div>

      {/* Secondary metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Pending Penalties', value: formatCompactCurrency(metrics.pendingPenalties), color: 'text-amber-500', icon: AlertTriangle },
          { label: 'Investment Proposals', value: metrics.pendingInvestmentProposals.toString(), color: 'text-blue-500', icon: Building2 },
          { label: 'Upcoming Meetings', value: metrics.upcomingMeetings.toString(), color: 'text-purple-500', icon: Calendar },
          { label: 'Total Units Issued', value: metrics.totalUnitsIssued.toString(), color: 'text-emerald-500', icon: Activity },
        ].map(m => (
          <div key={m.label} className="apex-card p-4 flex items-center gap-3">
            <m.icon className={cn('h-4 w-4', m.color)} />
            <div>
              <div className="text-xs text-muted-foreground">{m.label}</div>
              <div className={cn('font-bold text-lg', m.color)}>{m.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* NAV trend */}
        <div className="apex-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">NAV Growth Trend</h3>
              <p className="text-xs text-muted-foreground">Total net asset value over time</p>
            </div>
            <span className="text-xs text-emerald-500 font-medium">+{formatPercent(metrics.portfolioGrowth, 1)}</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MOCK_NAV_TREND}>
              <defs>
                <linearGradient id="navGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1_000_000).toFixed(0)}M`} />
              <Tooltip content={<CUSTOM_TOOLTIP />} />
              <Area type="monotone" dataKey="nav" name="NAV" stroke="#C9A84C" strokeWidth={2} fill="url(#navGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Portfolio allocation */}
        <div className="apex-card p-5">
          <h3 className="font-semibold mb-1">Portfolio Allocation</h3>
          <p className="text-xs text-muted-foreground mb-4">By asset category</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={MOCK_PORTFOLIO} dataKey="value" cx="50%" cy="50%" outerRadius={60} strokeWidth={0}>
                {MOCK_PORTFOLIO.map((entry) => (
                  <Cell key={entry.category} fill={categoryColor(entry.category)} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCompactCurrency(v)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {MOCK_PORTFOLIO.map(item => (
              <div key={item.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: categoryColor(item.category) }} />
                  <span className="text-muted-foreground truncate max-w-[120px]">
                    {item.category.replace(/_/g, ' ')}
                  </span>
                </div>
                <span className="font-medium">
                  {((item.value / totalPortfolio) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contributions chart + Recent activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="apex-card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-1">Monthly Contributions</h3>
          <p className="text-xs text-muted-foreground mb-4">Actual vs target</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_CONTRIBUTIONS} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1_000_000).toFixed(1)}M`} />
              <Tooltip content={<CUSTOM_TOOLTIP />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="target" name="Target" fill="#1E3A5F" radius={[3, 3, 0, 0]} />
              <Bar dataKey="amount" name="Actual" fill="#C9A84C" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent activity */}
        <div className="apex-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Activity</h3>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-4">
            {MOCK_RECENT_ACTIVITY.map(item => (
              <div key={item.id} className="flex gap-3 text-sm">
                <div className={cn('mt-0.5 h-2 w-2 rounded-full flex-shrink-0', item.color.replace('text-', 'bg-'))} />
                <div className="flex-1 min-w-0">
                  <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">{item.text}</p>
                  <span className="text-[10px] text-muted-foreground/50">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            title: 'Good Standing Members',
            value: '15 / 17',
            desc: 'Members meeting all contribution obligations',
            icon: Shield,
            color: 'text-emerald-500',
            bgColor: 'bg-emerald-500/10',
          },
          {
            title: 'Latest Unit Value',
            value: formatCurrency(100_000),
            desc: 'As of Q1 2026 — next recalculation Q2 2026',
            icon: DollarSign,
            color: 'text-apex-gold',
            bgColor: 'bg-apex-gold/10',
          },
          {
            title: 'Max Exposure Cap',
            value: '20% per member',
            desc: 'No single member may hold > 20% of total units',
            icon: AlertTriangle,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
          },
        ].map(s => (
          <div key={s.title} className={cn('apex-card p-5 flex gap-4 items-start', s.bgColor, 'border-none')}>
            <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0', s.bgColor, 'border border-current/20')}>
              <s.icon className={cn('h-5 w-5', s.color)} />
            </div>
            <div>
              <div className="text-xs text-muted-foreground font-medium">{s.title}</div>
              <div className={cn('text-lg font-bold mt-0.5', s.color)}>{s.value}</div>
              <div className="text-[11px] text-muted-foreground/70 mt-0.5">{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
