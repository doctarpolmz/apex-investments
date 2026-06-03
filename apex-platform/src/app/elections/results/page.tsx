'use client';
import { useState } from 'react';
import { BarChart3, Trophy, Users, Download, CheckCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import { formatDateTime } from '@/utils/formatters';

const MOCK_RESULTS = [
  {
    id: '2', title: 'Investment Proposal — Kyebando Residential Complex',
    type: 'INVESTMENT_APPROVAL', status: 'RESULTS_DECLARED',
    votingEnd: '2026-04-10T18:00:00Z', totalVotes: 18, eligible: 20,
    votingMethod: 'UNITIZED',
    binaryResult: { for: 16, against: 2, abstain: 0 },
    result: 'APPROVED', margin: 88.9,
  },
  {
    id: '2026-agm-chair', title: '2025 Chairperson Election',
    type: 'EXECUTIVE_ELECTION', status: 'RESULTS_DECLARED',
    votingEnd: '2025-06-15T17:00:00Z', totalVotes: 17, eligible: 18,
    votingMethod: 'SECRET_BALLOT',
    positions: [
      {
        title: 'Chairperson',
        candidates: [
          { name: 'David Kamya', votes: 11, isWinner: true },
          { name: 'Robert Ssemakula', votes: 6, isWinner: false },
        ],
      },
      {
        title: 'Treasurer',
        candidates: [
          { name: 'Sarah Nakato', votes: 14, isWinner: true },
          { name: 'Grace Achieng', votes: 3, isWinner: false },
        ],
      },
    ],
    result: 'COMPLETED',
  },
];

export default function ElectionResultsPage() {
  const [selected, setSelected] = useState(MOCK_RESULTS[0]);

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-apex-gold" /> Election Results
          </h1>
          <p className="text-muted-foreground text-sm">Declared results and vote tallies for all completed elections</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Elections list */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Completed Elections</h3>
            {MOCK_RESULTS.map(r => (
              <button key={r.id} onClick={() => setSelected(r)}
                className={cn('w-full text-left apex-card p-4 hover:shadow-md transition-all',
                  selected.id === r.id && 'border-apex-gold/50 ring-1 ring-apex-gold/30')}>
                <div className="font-medium text-sm line-clamp-2 mb-1">{r.title}</div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                  <span>{r.totalVotes}/{r.eligible} voted</span>
                  <span>·</span>
                  <span>{formatDateTime(r.votingEnd)}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Result detail */}
          <div className="lg:col-span-2 space-y-5">
            <div className="apex-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-bold text-lg">{selected.title}</h2>
                  <div className="flex flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
                    <span>Method: {selected.votingMethod.replace(/_/g, ' ')}</span>
                    <span>· Closed: {formatDateTime(selected.votingEnd)}</span>
                  </div>
                </div>
                <button className="flex items-center gap-1.5 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted">
                  <Download className="h-3.5 w-3.5" /> Export
                </button>
              </div>

              {/* Turnout */}
              <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-muted/50 mb-5">
                <div className="text-center">
                  <div className="text-2xl font-bold text-apex-gold">{selected.totalVotes}</div>
                  <div className="text-xs text-muted-foreground">Votes Cast</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{selected.eligible}</div>
                  <div className="text-xs text-muted-foreground">Eligible</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-500">
                    {((selected.totalVotes / selected.eligible) * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Turnout</div>
                </div>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden mb-1">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(selected.totalVotes / selected.eligible) * 100}%` }} />
              </div>
              <div className="text-xs text-muted-foreground text-right">Quorum: 60% ✓</div>

              {/* Binary result */}
              {'binaryResult' in selected && selected.binaryResult && (
                <div className="mt-5">
                  <div className={cn('text-center py-4 rounded-xl font-bold text-lg mb-4',
                    selected.result === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500')}>
                    {selected.result === 'APPROVED' ? '✓ APPROVED' : '✗ REJECTED'}
                    {selected.margin && <span className="text-sm font-normal ml-2 text-muted-foreground">by {selected.margin}%</span>}
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: 'For', value: selected.binaryResult.for, color: 'bg-emerald-500' },
                      { label: 'Against', value: selected.binaryResult.against, color: 'bg-red-500' },
                      { label: 'Abstain', value: selected.binaryResult.abstain, color: 'bg-muted-foreground' },
                    ].map(item => {
                      const pct = selected.totalVotes > 0 ? (item.value / selected.totalVotes) * 100 : 0;
                      return (
                        <div key={item.label}>
                          <div className="flex justify-between text-sm mb-1">
                            <span>{item.label}</span>
                            <span className="font-medium">{item.value} votes ({pct.toFixed(1)}%)</span>
                          </div>
                          <div className="h-3 rounded-full bg-muted overflow-hidden">
                            <div className={cn('h-full rounded-full transition-all', item.color)} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Position results */}
              {'positions' in selected && selected.positions && (
                <div className="mt-5 space-y-6">
                  {selected.positions.map(pos => {
                    const total = pos.candidates.reduce((s, c) => s + c.votes, 0);
                    const chartData = pos.candidates.map(c => ({ name: c.name.split(' ')[0], votes: c.votes, winner: c.isWinner }));
                    return (
                      <div key={pos.title} className="space-y-3">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Trophy className="h-4 w-4 text-apex-gold" /> {pos.title}
                        </h4>
                        <ResponsiveContainer width="100%" height={130}>
                          <BarChart data={chartData} layout="vertical" barSize={24}>
                            <XAxis type="number" tick={{ fontSize: 11 }} />
                            <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} />
                            <Tooltip formatter={(v: number) => [`${v} votes`, 'Votes']} />
                            <Bar dataKey="votes" radius={[0, 4, 4, 0]}>
                              {chartData.map((entry, i) => (
                                <Cell key={i} fill={entry.winner ? '#C9A84C' : '#374151'} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                        <div className="space-y-2">
                          {pos.candidates.sort((a, b) => b.votes - a.votes).map((c, i) => (
                            <div key={c.name}
                              className={cn('flex items-center justify-between p-3 rounded-lg border',
                                c.isWinner && 'border-apex-gold/50 bg-apex-gold/5')}>
                              <div className="flex items-center gap-3">
                                <span className={cn('text-xl font-black', c.isWinner ? 'text-apex-gold' : 'text-muted-foreground/30')}>#{i + 1}</span>
                                <div>
                                  <div className="font-medium text-sm">{c.name}</div>
                                  {c.isWinner && <div className="text-xs text-apex-gold font-medium flex items-center gap-1"><Trophy className="h-3 w-3" /> ELECTED</div>}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold">{c.votes}</div>
                                <div className="text-xs text-muted-foreground">{total > 0 ? ((c.votes / total) * 100).toFixed(1) : 0}%</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
