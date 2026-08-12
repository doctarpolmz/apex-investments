'use client';
import { useEffect, useState, useMemo } from 'react';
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
import {
  useMembers,
  useLatestNAV,
  useNAVHistory,
  useContributions,
  useInvestments,
  useMeetings,
  useElections,
  usePenalties,
} from '@/hooks';
import { formatCurrency, formatCompactCurrency, formatPercent } from '@/utils/formatters';
import { categoryColor } from '@/utils/formatters';
import type { DashboardMetrics } from '@/types';
import { cn } from '@/lib/utils';
import { getCurrentPeriod } from '@/utils/calculations';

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

  // Fetch real data from hooks
  const { data: members = [], isLoading: membersLoading } = useMembers();
  const { data: latestNav } = useLatestNAV();
  const { data: navHistory = [] } = useNAVHistory();
  const { data: contributions = [] } = useContributions(getCurrentPeriod());
  const { data: investments = [] } = useInvestments();
  const { data: meetings = [] } = useMeetings();
  const { data: elections = [] } = useElections();
  const { data: penalties = [] } = usePenalties();

  // Calculate metrics from real data
  const metrics = useMemo<DashboardMetrics>(() => {
    const activeMembers = members.filter(m => m.status === 'ACTIVE').length;
    const totalMembers = members.length;
    const totalNAV = latestNav?.totalValue ?? 0;
    const currentUnitValue = latestNav?.unitValue ?? 100000;
    const totalUnitsIssued = latestNav?.totalUnits ?? 0;
    
    // This month's contributions
    const thisMonthContribs = contributions
      .filter(c => c.paymentDate && new Date(c.paymentDate).getMonth() === new Date().getMonth())
      .reduce((sum, c) => sum + (c.amount || 0), 0);

    // Pending penalties
    const pendingPenalties = penalties
      .filter(p => p.status === 'PENDING' || p.status === 'APPLIED')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    // Pending investment proposals
    const pendingInvestmentProposals = investments
      .filter(inv => inv.status === 'PROPOSED' || inv.status === 'PENDING_APPROVAL')
      .length;

    // Upcoming meetings
    const upcomingMeetings = meetings
      .filter(m => m.scheduledDate && new Date(m.scheduledDate) > new Date())
      .length;

    // Open elections
    const openElections = elections
      .filter(e => e.status === 'OPEN' || e.status === 'VOTING')
      .length;

    // Calculate growth rates based on NAV history
    let portfolioGrowth = 0;
    if (navHistory.length >= 2) {
      const current = navHistory[0]?.totalValue ?? 0;
      const previous = navHistory[navHistory.length - 1]?.totalValue ?? 0;
      portfolioGrowth = previous > 0 ? ((current - previous) / previous) * 100 : 0;
    }

    let membershipGrowth = 0;
    // Membership growth can be calculated from historical member data if available

    return {
      totalMembers,
      activeMembers,
      totalNAV,
      totalUnitsIssued,
      currentUnitValue,
      totalContributionsThisMonth: thisMonthContribs,
      pendingPenalties,
      pendingInvestmentProposals,
      upcomingMeetings,
      openElections,
      portfolioGrowth,
      membershipGrowth,
    };
  }, [members, latestNav, navHistory, contributions, penalties, investments, meetings, elections]);

  // Format NAV trend for chart
  const navTrendData = useMemo(() => {
    return navHistory
      .slice(0, 5)
      .reverse()
      .map((nav, idx) => ({
        month: new Date(nav.recordDate).toLocaleDateString('en-US', { month: 'short' }),
        nav: nav.totalValue,
      }));
  }, [navHistory]);

  // Format contributions by month
  const contributionsData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      amount: contributions
        .filter(c => new Date(c.paymentDate).toLocaleDateString('en-US', { month: 'short' }) === month)
        .reduce((sum, c) => sum + (c.amount || 0), 0),
      target: 2000000,
    })).slice(0, 5);
  }, [contributions]);

  // Portfolio allocation (would need investment breakdown data)
  const portfolioData = useMemo(() => {
    // Aggregate investments by category
    const grouped = investments.reduce((acc: Record<string, number>, inv) => {
      const category = inv.category || 'OTHER';
      acc[category] = (acc[category] || 0) + (Number(inv.currentValue) || Number(inv.acquisitionCost) || 0);
      return acc;
    }, {});
    return Object.entries(grouped)
      .map(([category, value]) => ({ category, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [investments]);

  const totalPortfolio = portfolioData.reduce((s, i) => s + i.value, 0);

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
            <AreaChart data={navTrendData.length > 0 ? navTrendData : [{ month: 'Loading...', nav: 0 }]}>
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
              <Pie data={portfolioData.length > 0 ? portfolioData : [{ category: 'NO_DATA', value: 1 }]} dataKey="value" cx="50%" cy="50%" outerRadius={60} strokeWidth={0}>
                {portfolioData.map((entry) => (
                  <Cell key={entry.category} fill={categoryColor(entry.category)} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCompactCurrency(v)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {portfolioData.length > 0 ? (
              portfolioData.map(item => (
                <div key={item.category} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: categoryColor(item.category) }} />
                    <span className="text-muted-foreground truncate max-w-[120px]">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="font-medium">
                    {totalPortfolio > 0 ? ((item.value / totalPortfolio) * 100).toFixed(1) : '0'}%
                  </span>
                </div>
              ))
            ) : (
              <div className="text-xs text-muted-foreground/60">No investment data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Contributions chart + Recent activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="apex-card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-1">Monthly Contributions</h3>
          <p className="text-xs text-muted-foreground mb-4">Actual vs target</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={contributionsData.length > 0 ? contributionsData : [{ month: 'Loading...', amount: 0, target: 0 }]} barGap={4}>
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
            {contributions.slice(0, 5).length > 0 ? (
              contributions.slice(0, 5).map((contrib, idx) => (
                <div key={idx} className="flex gap-3 text-sm">
                  <div className="mt-0.5 h-2 w-2 rounded-full flex-shrink-0 bg-emerald-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">
                      Contribution of {formatCurrency(contrib.amount)} {contrib.memberName && `for ${contrib.memberName}`}
                    </p>
                    <span className="text-[10px] text-muted-foreground/50">
                      {contrib.paymentDate ? new Date(contrib.paymentDate).toLocaleDateString() : 'Unknown date'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-muted-foreground/60">No recent activity</div>
            )}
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
