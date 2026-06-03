'use client';
import { useState } from 'react';
import {
  DollarSign, TrendingUp, AlertTriangle, Download, Plus,
  CreditCard, BarChart3, PieChart, Layers, ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { formatCurrency, formatCompactCurrency } from '@/utils/formatters';
import { cn } from '@/lib/utils';

const MONTHLY_DATA = [
  { month: 'Jan', contributions: 1400000, expenses: 120000, penalties: 30000 },
  { month: 'Feb', contributions: 1800000, expenses: 95000, penalties: 50000 },
  { month: 'Mar', contributions: 1600000, expenses: 200000, penalties: 20000 },
  { month: 'Apr', contributions: 1900000, expenses: 110000, penalties: 40000 },
  { month: 'May', contributions: 1700000, expenses: 85000, penalties: 60000 },
];

const BANK_ACCOUNTS = [
  { id: 1, name: 'Stanbic Bank — Main Operations', number: '...4521', balance: 14500000, isPrimary: true },
  { id: 2, name: 'Equity Bank — Investment Reserve', number: '...8823', balance: 7500000, isPrimary: false },
  { id: 3, name: 'Centenary Bank — Emergency Fund', number: '...2104', balance: 500000, isPrimary: false },
];

const RECENT_TRANSACTIONS = [
  { id: 1, desc: 'Monthly contribution — David Kamya', amount: 100000, type: 'CREDIT', date: '2026-05-15', status: 'CONFIRMED' },
  { id: 2, desc: 'Monthly contribution — Sarah Nakato', amount: 100000, type: 'CREDIT', date: '2026-05-15', status: 'CONFIRMED' },
  { id: 3, desc: 'Admin expenses — Q1 Operations', amount: 85000, type: 'DEBIT', date: '2026-05-12', status: 'CONFIRMED' },
  { id: 4, desc: 'Late penalty — Robert Ssemakula', amount: 10000, type: 'CREDIT', date: '2026-05-10', status: 'PENDING' },
  { id: 5, desc: 'Monthly contribution — Grace Achieng', amount: 100000, type: 'CREDIT', date: '2026-05-08', status: 'CONFIRMED' },
];

export default function FinancePage() {
  const totalBalance = BANK_ACCOUNTS.reduce((s, a) => s + a.balance, 0);

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-apex-gold" /> Finance
          </h1>
          <p className="text-muted-foreground text-sm">Contributions, transactions, NAV, and financial reporting</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4" /> Export</button>
          <Link href="/finance/contributions/record">
            <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light cursor-pointer">
              <Plus className="h-4 w-4" /> Record Payment
            </span>
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Bank Balance', value: formatCompactCurrency(totalBalance), sub: 'Across all accounts', color: 'text-apex-gold', icon: CreditCard, bg: 'bg-apex-gold/10' },
          { label: 'This Month Collected', value: formatCompactCurrency(1700000), sub: '17 of 20 members paid', color: 'text-emerald-500', icon: TrendingUp, bg: 'bg-emerald-500/10' },
          { label: 'Outstanding Penalties', value: formatCompactCurrency(350000), sub: '4 members', color: 'text-amber-500', icon: AlertTriangle, bg: 'bg-amber-500/10' },
          { label: 'Total NAV', value: formatCompactCurrency(36500000), sub: 'Q1 2026 valuation', color: 'text-blue-500', icon: BarChart3, bg: 'bg-blue-500/10' },
        ].map(s => (
          <div key={s.label} className={cn('apex-card p-5', s.bg, 'border-none')}>
            <div className="flex items-start justify-between mb-2">
              <s.icon className={cn('h-5 w-5', s.color)} />
            </div>
            <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            <div className="text-[10px] text-muted-foreground/60 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart + Bank accounts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="apex-card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-1">Monthly Cash Flow</h3>
          <p className="text-xs text-muted-foreground mb-4">Contributions vs Expenses</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_DATA} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1e6).toFixed(1)}M`} />
              <Tooltip formatter={(v: number) => formatCompactCurrency(v)} />
              <Bar dataKey="contributions" name="Contributions" fill="#10B981" radius={[3,3,0,0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#EF4444" radius={[3,3,0,0]} />
              <Bar dataKey="penalties" name="Penalties" fill="#F59E0B" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="apex-card p-5">
          <h3 className="font-semibold mb-4">Bank Accounts</h3>
          <div className="space-y-3">
            {BANK_ACCOUNTS.map(acc => (
              <div key={acc.id} className="p-3 rounded-lg bg-muted/50 border">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-medium">{acc.name}</div>
                    <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{acc.number}</div>
                  </div>
                  {acc.isPrimary && (
                    <span className="text-[10px] bg-apex-gold/20 text-apex-gold px-1.5 py-0.5 rounded">Primary</span>
                  )}
                </div>
                <div className="text-lg font-bold text-apex-gold mt-2">{formatCompactCurrency(acc.balance)}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="text-lg font-bold">{formatCompactCurrency(totalBalance)}</span>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Contributions', href: '/finance/contributions', icon: DollarSign, desc: 'Monthly payments' },
          { label: 'Penalties', href: '/finance/penalties', icon: AlertTriangle, desc: 'Track & manage' },
          { label: 'NAV Records', href: '/finance/nav', icon: TrendingUp, desc: 'Quarterly valuation' },
          { label: 'Unit Ledger', href: '/finance/units', icon: Layers, desc: 'Ownership tracking' },
        ].map(m => (
          <Link key={m.href} href={m.href}>
            <div className="apex-card p-4 hover:shadow-md transition-shadow cursor-pointer group">
              <m.icon className="h-5 w-5 text-apex-gold mb-2" />
              <div className="font-medium text-sm">{m.label}</div>
              <div className="text-xs text-muted-foreground">{m.desc}</div>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground mt-2 group-hover:text-apex-gold transition-colors" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent transactions */}
      <div className="apex-card">
        <div className="flex items-center justify-between p-5 border-b">
          <h3 className="font-semibold">Recent Transactions</h3>
          <Link href="/finance/transactions">
            <span className="text-xs text-muted-foreground hover:text-apex-gold transition-colors">View all →</span>
          </Link>
        </div>
        <div className="divide-y">
          {RECENT_TRANSACTIONS.map(tx => (
            <div key={tx.id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className={cn(
                  'h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold',
                  tx.type === 'CREDIT' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                )}>
                  {tx.type === 'CREDIT' ? '+' : '−'}
                </div>
                <div>
                  <div className="text-sm font-medium">{tx.desc}</div>
                  <div className="text-xs text-muted-foreground">{tx.date}</div>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  'font-semibold text-sm',
                  tx.type === 'CREDIT' ? 'text-emerald-500' : 'text-red-500'
                )}>
                  {tx.type === 'CREDIT' ? '+' : '−'}{formatCurrency(tx.amount)}
                </div>
                <div className={cn(
                  'text-[10px]',
                  tx.status === 'CONFIRMED' ? 'text-emerald-500' : 'text-amber-500'
                )}>
                  {tx.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
