'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  Vote, Plus, Clock, CheckCircle, Users, Eye,
  BarChart3, Shield, Calendar, ChevronRight, Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, electionStatusLabel, statusColor } from '@/utils/formatters';
import type { Election } from '@/types';
import { AppLayout } from '@/components/layout/AppLayout';

const MOCK_ELECTIONS: Election[] = [
  {
    id: '1', title: '2026 Executive Committee Election',
    type: 'EXECUTIVE_ELECTION', status: 'VOTING_OPEN',
    votingStart: '2026-05-25T08:00:00Z', votingEnd: '2026-05-28T17:00:00Z',
    votingMethod: 'SECRET_BALLOT', isAnonymous: true, allowProxy: false,
    totalVotesCast: 14, quorumRequired: 60, quorumMet: true,
    description: 'Annual elections for Chairperson, Vice Chairperson, Secretary, and Treasurer positions.',
    createdAt: '2026-05-01',
    positions: [
      { id: 'p1', electionId: '1', title: 'Chairperson', maxWinners: 1 },
      { id: 'p2', electionId: '1', title: 'Vice Chairperson', maxWinners: 1 },
      { id: 'p3', electionId: '1', title: 'Secretary', maxWinners: 1 },
      { id: 'p4', electionId: '1', title: 'Treasurer', maxWinners: 1 },
    ],
  },
  {
    id: '2', title: 'Investment Proposal — Kyebando Residential Complex',
    type: 'INVESTMENT_APPROVAL', status: 'RESULTS_DECLARED',
    votingStart: '2026-04-10T08:00:00Z', votingEnd: '2026-04-10T18:00:00Z',
    votingMethod: 'UNITIZED', isAnonymous: false, allowProxy: true,
    totalVotesCast: 18, quorumMet: true, result: 'APPROVED (16 for, 2 against)',
    description: 'Approval vote for investment in Kyebando Residential Complex.',
    createdAt: '2026-04-01',
  },
  {
    id: '3', title: 'Member Admission — Jane Amara',
    type: 'MEMBER_ADMISSION', status: 'VOTING_CLOSED',
    votingStart: '2026-05-20T08:00:00Z', votingEnd: '2026-05-20T17:00:00Z',
    votingMethod: 'SECRET_BALLOT', isAnonymous: true, allowProxy: false,
    totalVotesCast: 15, quorumMet: true,
    description: 'Membership admission vote for Jane Amara (probationary).',
    createdAt: '2026-05-15',
  },
];

const ELECTION_TYPE_ICONS: Record<string, React.ElementType> = {
  EXECUTIVE_ELECTION: Users,
  INVESTMENT_APPROVAL: BarChart3,
  MEMBER_ADMISSION: CheckCircle,
  CONSTITUTIONAL_AMENDMENT: Shield,
  DISCIPLINARY_VOTE: Shield,
  GENERAL_POLL: Vote,
  DISSOLUTION_VOTE: Vote,
};

const VOTING_METHOD_LABELS: Record<string, string> = {
  SECRET_BALLOT: 'Secret Ballot',
  SHOW_OF_HANDS: 'Show of Hands',
  UNITIZED: 'Unitized Voting',
  PROXY: 'Proxy Allowed',
  DIGITAL: 'Digital',
};

export default function ElectionsPage() {
  const [tab, setTab] = useState<'all' | 'active' | 'completed'>('all');

  const filtered = MOCK_ELECTIONS.filter(e => {
    if (tab === 'active') return e.status === 'VOTING_OPEN' || e.status === 'NOMINATIONS_OPEN';
    if (tab === 'completed') return e.status === 'RESULTS_DECLARED';
    return true;
  });

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Vote className="h-6 w-6 text-apex-gold" /> Elections & Voting
            </h1>
            <p className="text-muted-foreground text-sm">Manage elections, polls, and governance voting</p>
          </div>
          <Link href="/elections/create">
            <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light cursor-pointer">
              <Plus className="h-4 w-4" /> Create Election
            </span>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Elections', value: MOCK_ELECTIONS.length, color: 'text-foreground' },
            { label: 'Active / Open', value: MOCK_ELECTIONS.filter(e => e.status === 'VOTING_OPEN').length, color: 'text-emerald-500' },
            { label: 'Votes Cast', value: MOCK_ELECTIONS.reduce((s, e) => s + e.totalVotesCast, 0), color: 'text-apex-gold' },
            { label: 'Quorum Met', value: MOCK_ELECTIONS.filter(e => e.quorumMet).length, color: 'text-blue-500' },
          ].map(s => (
            <div key={s.label} className="apex-card p-4 text-center">
              <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Active vote alert */}
        {MOCK_ELECTIONS.some(e => e.status === 'VOTING_OPEN') && (
          <Link href="/elections/1">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors cursor-pointer">
              <Activity className="h-5 w-5 text-emerald-500 animate-pulse flex-shrink-0" />
              <div className="flex-1">
                <span className="text-sm font-semibold text-emerald-500">LIVE: </span>
                <span className="text-sm">2026 Executive Committee Election is open — </span>
                <span className="text-sm font-medium text-emerald-500">14 votes cast so far</span>
              </div>
              <ChevronRight className="h-4 w-4 text-emerald-500" />
            </div>
          </Link>
        )}

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {(['all', 'active', 'completed'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize',
                tab === t ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Elections list */}
        <div className="space-y-4">
          {filtered.map(election => {
            const Icon = ELECTION_TYPE_ICONS[election.type] ?? Vote;
            const isLive = election.status === 'VOTING_OPEN';
            return (
              <div key={election.id} className={cn('apex-card p-5 hover:shadow-md transition-shadow', isLive && 'border-emerald-500/30')}>
                <div className="flex items-start gap-4">
                  <div className={cn(
                    'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                    isLive ? 'bg-emerald-500/10' : 'bg-muted'
                  )}>
                    <Icon className={cn('h-5 w-5', isLive ? 'text-emerald-500' : 'text-muted-foreground')} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{election.title}</h3>
                      {isLive && (
                        <span className="flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-full font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> LIVE
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-1">{election.description}</p>

                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Vote className="h-3 w-3" />
                        {VOTING_METHOD_LABELS[election.votingMethod]}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {election.totalVotesCast} votes cast
                      </span>
                      {election.votingEnd && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {isLive ? 'Closes' : 'Closed'} {formatDate(election.votingEnd)}
                        </span>
                      )}
                      {election.positions && (
                        <span className="flex items-center gap-1">
                          <BarChart3 className="h-3 w-3" />
                          {election.positions.length} position{election.positions.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {election.result && (
                      <div className="mt-2 text-xs font-medium text-emerald-500">
                        Result: {election.result}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className={cn(
                      'inline-flex px-2.5 py-1 rounded-full text-xs font-medium',
                      statusColor(election.status)
                    )}>
                      {electionStatusLabel(election.status)}
                    </span>

                    <Link href={`/elections/${election.id}`}>
                      <span className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
                        isLive
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'border hover:bg-muted'
                      )}>
                        {isLive ? <><Activity className="h-3.5 w-3.5" /> Vote Now</> : <><Eye className="h-3.5 w-3.5" /> View</>}
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Live progress bar */}
                {isLive && election.quorumRequired && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">Voter Turnout</span>
                      <span className="font-medium text-emerald-500">
                        {election.totalVotesCast} / 20 eligible ({Math.round((election.totalVotesCast / 20) * 100)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${Math.min(100, (election.totalVotesCast / 20) * 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] mt-1">
                      <span className="text-muted-foreground">Quorum: {election.quorumRequired}%</span>
                      <span className={cn(election.quorumMet ? 'text-emerald-500' : 'text-amber-500')}>
                        {election.quorumMet ? '✓ Quorum met' : 'Quorum not yet met'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
