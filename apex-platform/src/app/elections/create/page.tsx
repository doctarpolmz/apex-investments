'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Vote, ArrowLeft, Plus, Trash2, Save, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';

const ELECTION_TYPES = [
  { value: 'EXECUTIVE_ELECTION', label: 'Executive Committee Election', desc: 'Annual elections for office bearers' },
  { value: 'INVESTMENT_APPROVAL', label: 'Investment Approval Vote', desc: 'Member vote on investment proposals' },
  { value: 'MEMBER_ADMISSION', label: 'Member Admission Vote', desc: 'Probationary member admission' },
  { value: 'CONSTITUTIONAL_AMENDMENT', label: 'Constitutional Amendment', desc: 'Amendments to the constitution' },
  { value: 'DISCIPLINARY_VOTE', label: 'Disciplinary Vote', desc: 'Disciplinary action decisions' },
  { value: 'GENERAL_POLL', label: 'General Poll', desc: 'General governance polls' },
  { value: 'DISSOLUTION_VOTE', label: 'Dissolution Vote', desc: 'Vote to dissolve the syndicate' },
];

const VOTING_METHODS = [
  { value: 'SECRET_BALLOT', label: 'Secret Ballot', desc: 'Voter identity hidden, ballot encrypted' },
  { value: 'SHOW_OF_HANDS', label: 'Show of Hands', desc: 'Open vote at physical meeting' },
  { value: 'UNITIZED', label: 'Unitized Voting', desc: 'Votes weighted by unit holdings' },
  { value: 'DIGITAL', label: 'Digital Vote', desc: 'Online digital ballot' },
];

interface Position { id: string; title: string; description: string; maxWinners: number }
interface FormState {
  title: string; type: string; description: string; votingMethod: string;
  nominationStart: string; nominationEnd: string; votingStart: string; votingEnd: string;
  quorumRequired: number; isAnonymous: boolean; allowProxy: boolean;
  electoralOfficer: string; positions: Position[];
}

const INITIAL: FormState = {
  title: '', type: 'EXECUTIVE_ELECTION', description: '', votingMethod: 'SECRET_BALLOT',
  nominationStart: '', nominationEnd: '', votingStart: '', votingEnd: '',
  quorumRequired: 60, isAnonymous: true, allowProxy: false, electoralOfficer: '',
  positions: [],
};

const COMMON_POSITIONS = ['Chairperson', 'Vice Chairperson', 'Secretary', 'Assistant Secretary', 'Treasurer', 'Investment Officer'];

export default function CreateElectionPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof FormState, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const addPosition = (title = '') => {
    set('positions', [...form.positions, { id: Date.now().toString(), title, description: '', maxWinners: 1 }]);
  };

  const removePosition = (id: string) =>
    set('positions', form.positions.filter(p => p.id !== id));

  const updatePosition = (id: string, k: keyof Position, v: string | number) =>
    set('positions', form.positions.map(p => p.id === id ? { ...p, [k]: v } : p));

  const steps = ['Election Details', 'Positions & Candidates', 'Schedule & Rules', 'Review'];

  const handleSubmit = async () => {
    if (!form.title || !form.votingStart || !form.votingEnd) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success('Election created successfully');
    router.push('/elections');
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto pb-8 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-muted">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Vote className="h-6 w-6 text-apex-gold" /> Create Election
            </h1>
            <p className="text-sm text-muted-foreground">Configure a new election, poll, or governance vote</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-0">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={cn('h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors',
                i < step ? 'bg-emerald-500 text-white'
                  : i === step ? 'bg-apex-gold text-apex-navy'
                  : 'bg-muted text-muted-foreground')}>
                {i < step ? '✓' : i + 1}
              </div>
              <div className={cn('text-xs mx-2 hidden sm:block', i === step ? 'text-apex-gold font-medium' : 'text-muted-foreground')}>{s}</div>
              {i < steps.length - 1 && <div className={cn('flex-1 h-px', i < step ? 'bg-emerald-500' : 'bg-border')} />}
            </div>
          ))}
        </div>

        <div className="apex-card p-6 space-y-5">
          {/* Step 0: Election Details */}
          {step === 0 && (
            <>
              <h3 className="font-semibold text-lg apex-accent">Election Details</h3>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Election Title *</label>
                <input value={form.title} onChange={e => set('title', e.target.value)}
                  placeholder="e.g. 2026 Executive Committee Election"
                  className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">Election Type *</label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {ELECTION_TYPES.map(t => (
                    <button key={t.value} onClick={() => set('type', t.value)}
                      className={cn('text-left p-3 rounded-xl border-2 transition-all',
                        form.type === t.value ? 'border-apex-gold bg-apex-gold/5' : 'border-border hover:border-muted-foreground/40')}>
                      <div className="font-medium text-sm">{t.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)}
                  placeholder="Describe the purpose and scope of this election..."
                  rows={3} className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
              </div>
            </>
          )}

          {/* Step 1: Positions */}
          {step === 1 && (
            <>
              <h3 className="font-semibold text-lg apex-accent">Positions & Ballot Structure</h3>

              {form.type !== 'GENERAL_POLL' && form.type !== 'INVESTMENT_APPROVAL' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-2">Quick-add common positions</label>
                    <div className="flex flex-wrap gap-2">
                      {COMMON_POSITIONS.map(p => (
                        <button key={p} onClick={() => addPosition(p)}
                          className="px-3 py-1.5 rounded-lg border text-xs hover:bg-muted hover:border-apex-gold/40 transition-colors">
                          + {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {form.positions.map((pos, i) => (
                      <div key={pos.id} className="p-4 rounded-xl border bg-muted/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-muted-foreground">Position {i + 1}</span>
                          <button onClick={() => removePosition(pos.id)} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-red-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-muted-foreground mb-1">Position Title</label>
                            <input value={pos.title} onChange={e => updatePosition(pos.id, 'title', e.target.value)}
                              placeholder="e.g. Chairperson"
                              className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                          </div>
                          <div>
                            <label className="block text-xs text-muted-foreground mb-1">Max Winners</label>
                            <input type="number" min={1} max={10} value={pos.maxWinners}
                              onChange={e => updatePosition(pos.id, 'maxWinners', parseInt(e.target.value))}
                              className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                          </div>
                        </div>
                      </div>
                    ))}

                    <button onClick={() => addPosition()}
                      className="w-full py-3 rounded-xl border-2 border-dashed border-border hover:border-apex-gold/40 text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-2">
                      <Plus className="h-4 w-4" /> Add Custom Position
                    </button>
                  </div>
                </>
              )}

              {(form.type === 'GENERAL_POLL' || form.type === 'INVESTMENT_APPROVAL') && (
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sm text-blue-400">
                  <AlertCircle className="h-4 w-4 inline mr-2" />
                  {form.type === 'GENERAL_POLL' ? 'General polls use a simple Yes/No/Abstain structure — no positions needed.' : 'Investment approval votes use a binary For/Against/Abstain ballot — no positions needed.'}
                </div>
              )}
            </>
          )}

          {/* Step 2: Schedule & Rules */}
          {step === 2 && (
            <>
              <h3 className="font-semibold text-lg apex-accent">Schedule & Voting Rules</h3>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">Voting Method</label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {VOTING_METHODS.map(m => (
                    <button key={m.value} onClick={() => set('votingMethod', m.value)}
                      className={cn('text-left p-3 rounded-xl border-2 transition-all',
                        form.votingMethod === m.value ? 'border-apex-gold bg-apex-gold/5' : 'border-border hover:border-muted-foreground/40')}>
                      <div className="font-medium text-sm">{m.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Nominations Open', field: 'nominationStart' as const },
                  { label: 'Nominations Close', field: 'nominationEnd' as const },
                  { label: 'Voting Opens *', field: 'votingStart' as const },
                  { label: 'Voting Closes *', field: 'votingEnd' as const },
                ].map(f => (
                  <div key={f.field}>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">{f.label}</label>
                    <input type="datetime-local" value={form[f.field]}
                      onChange={e => set(f.field, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Quorum Required (%)</label>
                  <input type="number" min={0} max={100} value={form.quorumRequired}
                    onChange={e => set('quorumRequired', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Electoral Officer</label>
                  <input value={form.electoralOfficer} onChange={e => set('electoralOfficer', e.target.value)}
                    placeholder="Name of presiding officer"
                    className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { key: 'isAnonymous' as const, label: 'Anonymous / Secret Ballot', desc: 'Voter identity not linked to ballot choice' },
                  { key: 'allowProxy' as const, label: 'Allow Proxy Voting', desc: 'Members may designate another to vote on their behalf' },
                ].map(opt => (
                  <div key={opt.key} className="flex items-center justify-between p-4 rounded-xl border">
                    <div>
                      <div className="font-medium text-sm">{opt.label}</div>
                      <div className="text-xs text-muted-foreground">{opt.desc}</div>
                    </div>
                    <button onClick={() => set(opt.key, !form[opt.key])}
                      className={cn('relative h-6 w-12 rounded-full transition-colors', form[opt.key] ? 'bg-apex-gold' : 'bg-muted-foreground/30')}>
                      <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform', form[opt.key] ? 'translate-x-7' : 'translate-x-1')} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <>
              <h3 className="font-semibold text-lg apex-accent">Review & Launch</h3>
              <div className="space-y-2">
                {[
                  ['Title', form.title],
                  ['Type', ELECTION_TYPES.find(t => t.value === form.type)?.label ?? form.type],
                  ['Voting Method', VOTING_METHODS.find(m => m.value === form.votingMethod)?.label ?? form.votingMethod],
                  ['Positions', form.positions.length > 0 ? form.positions.map(p => p.title).join(', ') : 'N/A (poll/approval)'],
                  ['Voting Start', form.votingStart || '—'],
                  ['Voting End', form.votingEnd || '—'],
                  ['Quorum Required', `${form.quorumRequired}%`],
                  ['Secret Ballot', form.isAnonymous ? 'Yes' : 'No'],
                  ['Proxy Allowed', form.allowProxy ? 'Yes' : 'No'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-2 border-b last:border-0 text-sm">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-medium max-w-xs text-right">{v}</span>
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500">
                The election will be created as a <strong>Draft</strong>. You must manually open nominations and then voting when ready.
              </div>
            </>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-2">
            <button onClick={() => step > 0 ? setStep(s => s - 1) : router.back()}
              className="px-4 py-2 rounded-lg border text-sm hover:bg-muted">
              {step === 0 ? 'Cancel' : '← Back'}
            </button>
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)}
                className="px-6 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                Next →
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading}
                className="flex items-center gap-2 px-6 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 disabled:opacity-60">
                {loading ? <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
                Create Election
              </button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
