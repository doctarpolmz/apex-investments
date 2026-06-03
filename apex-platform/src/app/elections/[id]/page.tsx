'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Vote, Shield, Clock, Users, CheckCircle, AlertCircle,
  BarChart3, Lock, Eye, EyeOff
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuthStore } from '@/store';
import { formatDateTime } from '@/utils/formatters';
import { isQuorumMet } from '@/utils/calculations';
import { toast } from 'sonner';

const MOCK_CANDIDATES = {
  p1: [
    { id: 'c1', memberId: 'm1', memberName: 'David Kamya', positionTitle: 'Chairperson', votes: 8, manifesto: 'My vision is to grow our NAV by 30% through strategic real estate investments and treasury instruments. I will prioritize transparency, member participation, and constitutional compliance.' },
    { id: 'c2', memberId: 'm2', memberName: 'Robert Ssemakula', positionTitle: 'Chairperson', votes: 6, manifesto: 'I bring 10 years of financial management experience. I will diversify our portfolio into agribusiness and ensure all members benefit equitably from our collective investments.' },
  ],
  p2: [
    { id: 'c3', memberId: 'm3', memberName: 'Sarah Nakato', positionTitle: 'Vice Chairperson', votes: 11, manifesto: 'As Vice Chairperson, I will focus on member recruitment, KYC compliance, and ensuring governance processes are followed to the letter.' },
    { id: 'c4', memberId: 'm4', memberName: 'Grace Achieng', positionTitle: 'Vice Chairperson', votes: 3, manifesto: 'I will strengthen our legal compliance framework and build relationships with regulatory bodies to position Apex as a model investment syndicate.' },
  ],
};

const POSITIONS = [
  { id: 'p1', title: 'Chairperson', description: 'Chief executive of the syndicate' },
  { id: 'p2', title: 'Vice Chairperson', description: 'Deputy and operations oversight' },
  { id: 'p3', title: 'Secretary', description: 'Records, minutes, communications' },
  { id: 'p4', title: 'Treasurer', description: 'Financial oversight and reporting' },
];

export default function ElectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTally, setShowTally] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('p1');
  const [timeLeft, setTimeLeft] = useState('');

  const totalVotes = 14;
  const eligible = 20;
  const quorum = isQuorumMet(totalVotes, eligible);
  const deadline = new Date('2026-05-28T17:00:00Z');

  useEffect(() => {
    const update = () => {
      const diff = deadline.getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('Voting closed'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s remaining`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  const handleSelect = (positionId: string, candidateId: string) => {
    if (submitted) return;
    setSelections(s => ({ ...s, [positionId]: candidateId }));
  };

  const handleSubmit = () => {
    const incomplete = POSITIONS.filter(p => {
      const candidates = MOCK_CANDIDATES[p.id as keyof typeof MOCK_CANDIDATES];
      return candidates && !selections[p.id];
    });
    if (incomplete.length > 0) {
      toast.error(`Please select a candidate for: ${incomplete.map(p => p.title).join(', ')}`);
      return;
    }
    setConfirmOpen(true);
  };

  const confirmSubmit = () => {
    setConfirmOpen(false);
    setSubmitted(true);
    toast.success('Your ballot has been cast securely and anonymously');
  };

  const allVoted = POSITIONS.every(p => {
    const candidates = MOCK_CANDIDATES[p.id as keyof typeof MOCK_CANDIDATES];
    return !candidates || selections[p.id];
  });

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto pb-8 space-y-6">
        {/* Header */}
        <div className="apex-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="flex items-center gap-1.5 text-xs bg-emerald-500/20 text-emerald-500 px-2.5 py-1 rounded-full font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> LIVE VOTING
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Secret Ballot
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Shield className="h-3 w-3" /> Encrypted
                </span>
              </div>
              <h1 className="text-xl font-bold">2026 Executive Committee Election</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Select your preferred candidates for each position. Your ballot is anonymous and encrypted.
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                <Clock className="h-3.5 w-3.5" /> {timeLeft}
              </div>
            </div>
          </div>

          {/* Quorum & turnout */}
          <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xl font-bold text-apex-gold">{totalVotes}</div>
              <div className="text-xs text-muted-foreground">Votes Cast</div>
            </div>
            <div>
              <div className="text-xl font-bold">{eligible}</div>
              <div className="text-xs text-muted-foreground">Eligible Voters</div>
            </div>
            <div>
              <div className={cn('text-xl font-bold', quorum.met ? 'text-emerald-500' : 'text-amber-500')}>
                {quorum.percentage.toFixed(0)}%
              </div>
              <div className="text-xs text-muted-foreground">Turnout (need {quorum.required}%)</div>
            </div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', quorum.met ? 'bg-emerald-500' : 'bg-amber-500')}
              style={{ width: `${Math.min(100, quorum.percentage)}%` }}
            />
          </div>
        </div>

        {/* Already voted */}
        {submitted ? (
          <div className="apex-card p-8 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold">Ballot Cast Successfully</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Your vote has been recorded and encrypted. Results will be announced once voting closes on {formatDateTime(deadline.toISOString())}.
            </p>
            <button
              onClick={() => setShowTally(v => !v)}
              className="flex items-center gap-2 mx-auto text-sm text-muted-foreground hover:text-foreground"
            >
              {showTally ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showTally ? 'Hide' : 'View'} current tally
            </button>
            {showTally && <LiveTallyView />}
          </div>
        ) : (
          <>
            {/* Position tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {POSITIONS.map(pos => {
                const candidates = MOCK_CANDIDATES[pos.id as keyof typeof MOCK_CANDIDATES];
                const voted = !!selections[pos.id];
                return (
                  <button
                    key={pos.id}
                    onClick={() => setActiveTab(pos.id)}
                    className={cn(
                      'flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border',
                      activeTab === pos.id ? 'bg-apex-gold text-apex-navy border-apex-gold'
                        : voted ? 'border-emerald-500/50 text-emerald-500 bg-emerald-500/5'
                        : 'hover:bg-muted'
                    )}
                  >
                    {voted && <CheckCircle className="h-3.5 w-3.5" />}
                    {pos.title}
                    {!candidates && <span className="text-[10px] opacity-60">(no candidates)</span>}
                  </button>
                );
              })}
            </div>

            {/* Candidates for active position */}
            {POSITIONS.map(pos => {
              if (pos.id !== activeTab) return null;
              const candidates = MOCK_CANDIDATES[pos.id as keyof typeof MOCK_CANDIDATES];
              if (!candidates) {
                return (
                  <div key={pos.id} className="apex-card p-8 text-center text-muted-foreground">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p>No candidates nominated for this position yet.</p>
                  </div>
                );
              }
              return (
                <div key={pos.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold">{pos.title}</h2>
                      <p className="text-xs text-muted-foreground">{pos.description}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{candidates.length} candidates</span>
                  </div>
                  {candidates.map(c => (
                    <button
                      key={c.id}
                      onClick={() => handleSelect(pos.id, c.id)}
                      className={cn(
                        'w-full text-left apex-card p-5 transition-all',
                        selections[pos.id] === c.id
                          ? 'border-apex-gold ring-1 ring-apex-gold bg-apex-gold/5'
                          : 'hover:border-muted-foreground/30'
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold',
                          selections[pos.id] === c.id ? 'bg-apex-gold text-apex-navy' : 'bg-muted'
                        )}>
                          {c.memberName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{c.memberName}</h3>
                            {selections[pos.id] === c.id && (
                              <CheckCircle className="h-4 w-4 text-apex-gold" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            {c.manifesto}
                          </p>
                        </div>
                        <div className={cn(
                          'h-5 w-5 rounded-full border-2 flex-shrink-0 mt-0.5 transition-colors',
                          selections[pos.id] === c.id ? 'border-apex-gold bg-apex-gold' : 'border-muted-foreground/30'
                        )} />
                      </div>
                    </button>
                  ))}
                </div>
              );
            })}

            {/* Progress & Submit */}
            <div className="apex-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium">Ballot Progress</div>
                <div className="text-sm text-muted-foreground">
                  {Object.keys(selections).length} / {POSITIONS.filter(p => MOCK_CANDIDATES[p.id as keyof typeof MOCK_CANDIDATES]).length} positions selected
                </div>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
                <div
                  className="h-full rounded-full bg-apex-gold transition-all"
                  style={{
                    width: `${(Object.keys(selections).length / POSITIONS.filter(p => MOCK_CANDIDATES[p.id as keyof typeof MOCK_CANDIDATES]).length) * 100}%`
                  }}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="h-3.5 w-3.5" />
                  Your ballot is anonymous and end-to-end encrypted
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={!allVoted}
                  className={cn(
                    'flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-sm transition-all',
                    allVoted
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  )}
                >
                  <Vote className="h-4 w-4" />
                  Cast Ballot
                </button>
              </div>
            </div>
          </>
        )}

        {/* Confirm dialog */}
        {confirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setConfirmOpen(false)} />
            <div className="relative apex-card p-6 max-w-md w-full space-y-4 z-10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-apex-gold/10 flex items-center justify-center">
                  <Vote className="h-5 w-5 text-apex-gold" />
                </div>
                <div>
                  <h3 className="font-bold">Confirm Your Ballot</h3>
                  <p className="text-xs text-muted-foreground">This action cannot be undone</p>
                </div>
              </div>
              <div className="space-y-2">
                {POSITIONS.filter(p => selections[p.id]).map(pos => {
                  const candidates = MOCK_CANDIDATES[pos.id as keyof typeof MOCK_CANDIDATES] ?? [];
                  const selected = candidates.find(c => c.id === selections[pos.id]);
                  return (
                    <div key={pos.id} className="flex justify-between text-sm py-1.5 border-b">
                      <span className="text-muted-foreground">{pos.title}</span>
                      <span className="font-medium">{selected?.memberName}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                Your encrypted ballot will be submitted. Results are only visible after voting closes.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">
                  Go Back
                </button>
                <button onClick={confirmSubmit} className="flex-1 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500">
                  Confirm Vote
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function LiveTallyView() {
  return (
    <div className="text-left space-y-4 mt-4">
      {Object.entries(MOCK_CANDIDATES).map(([posId, candidates]) => {
        const pos = { p1: 'Chairperson', p2: 'Vice Chairperson' }[posId];
        const total = candidates.reduce((s, c) => s + c.votes, 0);
        return (
          <div key={posId} className="apex-card p-4">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-apex-gold" /> {pos}
            </h4>
            {candidates.sort((a, b) => b.votes - a.votes).map(c => (
              <div key={c.id} className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span>{c.memberName}</span>
                  <span className="font-medium">{c.votes} votes ({total > 0 ? Math.round((c.votes/total)*100) : 0}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-apex-gold"
                    style={{ width: `${total > 0 ? (c.votes/total)*100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
