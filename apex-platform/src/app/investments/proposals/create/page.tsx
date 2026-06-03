'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TrendingUp, ArrowLeft, Upload, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';
import { formatCurrency } from '@/utils/formatters';

const CATEGORIES = [
  { value: 'TREASURY_BOND', label: 'Treasury Bond' },
  { value: 'TREASURY_BILL', label: 'Treasury Bill' },
  { value: 'FIXED_DEPOSIT', label: 'Fixed Deposit' },
  { value: 'REAL_ESTATE_URBAN', label: 'Urban Real Estate' },
  { value: 'REAL_ESTATE_PERI_URBAN', label: 'Peri-Urban Real Estate' },
  { value: 'AGRICULTURAL_PROPERTY', label: 'Agricultural Property' },
  { value: 'AGRIBUSINESS', label: 'Agribusiness' },
  { value: 'PRIVATE_EQUITY', label: 'Private Equity' },
  { value: 'STARTUP_EQUITY', label: 'Startup / Equity' },
  { value: 'JOINT_VENTURE', label: 'Joint Venture' },
  { value: 'OTHER', label: 'Other' },
];

const STEPS = ['Asset Details', 'Financial Projections', 'Risk Analysis', 'Documents', 'Review'];

interface Form {
  title: string; category: string; targetAsset: string; location: string;
  description: string; capitalRequired: string; acquisitionCosts: string;
  projectedROI: string; payoutFrequency: string; fundingSource: string;
  primaryRisk: string; mitigationStrategy: string; liquidationDate: string;
  worstCaseScenario: string;
}

const INITIAL: Form = {
  title: '', category: 'REAL_ESTATE_URBAN', targetAsset: '', location: '',
  description: '', capitalRequired: '', acquisitionCosts: '',
  projectedROI: '', payoutFrequency: 'Annual', fundingSource: 'Syndicate Pooled Funds',
  primaryRisk: '', mitigationStrategy: '', liquidationDate: '',
  worstCaseScenario: '',
};

export default function CreateProposalPage() {
  const router = useRouter();
  const [form, setForm] = useState<Form>(INITIAL);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (k: keyof Form, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    setSubmitted(true);
    toast.success('Investment proposal submitted for technical screening');
  };

  if (submitted) {
    return (
      <AppLayout>
        <div className="max-w-lg mx-auto pt-12 text-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold">Proposal Submitted!</h2>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            Your investment proposal has been submitted for technical screening by the Investment Sub-Committee. You will be notified of the outcome.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button onClick={() => { setForm(INITIAL); setStep(0); setSubmitted(false); }} className="px-4 py-2 rounded-lg border text-sm hover:bg-muted">Submit Another</button>
            <button onClick={() => router.push('/investments/proposals')} className="px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">View Proposals</button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto pb-8 space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-muted"><ArrowLeft className="h-4 w-4" /></button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><TrendingUp className="h-6 w-6 text-apex-gold" /> Submit Investment Proposal</h1>
            <p className="text-sm text-muted-foreground">Complete all sections for committee review</p>
          </div>
        </div>

        {/* Steps */}
        <div className="flex items-center gap-0">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={cn('h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors',
                i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-apex-gold text-apex-navy' : 'bg-muted text-muted-foreground')}>
                {i < step ? '✓' : i + 1}
              </div>
              <div className={cn('text-[10px] mx-1 hidden sm:block', i === step ? 'text-apex-gold' : 'text-muted-foreground')}>{s}</div>
              {i < STEPS.length - 1 && <div className={cn('flex-1 h-px', i < step ? 'bg-emerald-500' : 'bg-border')} />}
            </div>
          ))}
        </div>

        <div className="apex-card p-6 space-y-5">
          {/* Step 0: Asset Details */}
          {step === 0 && (
            <>
              <h3 className="font-semibold apex-accent">Asset Details</h3>
              <Field label="Proposal Title *">
                <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Namugongo Commercial Plot Acquisition" className={input()} />
              </Field>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Investment Category *">
                  <select value={form.category} onChange={e => set('category', e.target.value)} className={input()}>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </Field>
                <Field label="Target Asset">
                  <input value={form.targetAsset} onChange={e => set('targetAsset', e.target.value)} placeholder="e.g. 50x100 ft plot on Namugongo Rd" className={input()} />
                </Field>
                <Field label="Location">
                  <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Namugongo, Wakiso District" className={input()} />
                </Field>
              </div>
              <Field label="Full Description *">
                <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Provide a comprehensive description of the investment opportunity, market context, and strategic rationale..." rows={4} className={cn(input(), 'resize-none')} />
              </Field>
            </>
          )}

          {/* Step 1: Financial */}
          {step === 1 && (
            <>
              <h3 className="font-semibold apex-accent">Financial Projections</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Capital Required (UGX) *">
                  <input type="number" value={form.capitalRequired} onChange={e => set('capitalRequired', e.target.value)} placeholder="0" className={input()} />
                  {form.capitalRequired && <div className="text-xs text-muted-foreground mt-1">{formatCurrency(+form.capitalRequired)}</div>}
                </Field>
                <Field label="Estimated Acquisition Costs (UGX)">
                  <input type="number" value={form.acquisitionCosts} onChange={e => set('acquisitionCosts', e.target.value)} placeholder="0" className={input()} />
                </Field>
                <Field label="Projected ROI (%)">
                  <input type="number" step="0.1" value={form.projectedROI} onChange={e => set('projectedROI', e.target.value)} placeholder="e.g. 15.5" className={input()} />
                </Field>
                <Field label="Payout Frequency">
                  <select value={form.payoutFrequency} onChange={e => set('payoutFrequency', e.target.value)} className={input()}>
                    {['Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'At Maturity', 'On Exit'].map(f => <option key={f}>{f}</option>)}
                  </select>
                </Field>
                <Field label="Funding Source">
                  <select value={form.fundingSource} onChange={e => set('fundingSource', e.target.value)} className={input()}>
                    {['Syndicate Pooled Funds', 'Partial Bank Financing', 'Joint Venture', 'Phased Investment'].map(f => <option key={f}>{f}</option>)}
                  </select>
                </Field>
                <Field label="Expected Liquidation Date">
                  <input type="date" value={form.liquidationDate} onChange={e => set('liquidationDate', e.target.value)} className={input()} />
                </Field>
              </div>
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400">
                <AlertCircle className="h-4 w-4 inline mr-1" />
                Max capital allocation per proposal: 40% of total NAV (currently ~UGX 14.6M). Government securities capped at 50% of NAV.
              </div>
            </>
          )}

          {/* Step 2: Risk */}
          {step === 2 && (
            <>
              <h3 className="font-semibold apex-accent">Risk Analysis</h3>
              <Field label="Primary Risk *">
                <textarea value={form.primaryRisk} onChange={e => set('primaryRisk', e.target.value)} placeholder="What is the single greatest risk to this investment?" rows={3} className={cn(input(), 'resize-none')} />
              </Field>
              <Field label="Mitigation Strategy *">
                <textarea value={form.mitigationStrategy} onChange={e => set('mitigationStrategy', e.target.value)} placeholder="How will this risk be mitigated or managed?" rows={3} className={cn(input(), 'resize-none')} />
              </Field>
              <Field label="Worst-Case Scenario">
                <textarea value={form.worstCaseScenario} onChange={e => set('worstCaseScenario', e.target.value)} placeholder="Describe the worst realistic outcome and its financial impact..." rows={3} className={cn(input(), 'resize-none')} />
              </Field>
            </>
          )}

          {/* Step 3: Documents */}
          {step === 3 && (
            <>
              <h3 className="font-semibold apex-accent">Supporting Documents</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {['Valuation Report', 'Title Search / Proof of Ownership', 'Company Search (if applicable)', 'Financial Statements', 'Legal Opinion', 'Due Diligence Notes', 'Site Photos', 'Market Analysis'].map(doc => (
                  <div key={doc} className="p-3 border-2 border-dashed rounded-xl hover:border-apex-gold/40 transition-colors cursor-pointer flex items-center gap-3">
                    <Upload className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <div>
                      <div className="text-xs font-medium">{doc}</div>
                      <div className="text-[10px] text-muted-foreground">PDF, DOCX, XLSX, JPG</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-xs text-muted-foreground">Documents can also be added after initial submission during due diligence.</div>
            </>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <>
              <h3 className="font-semibold apex-accent">Review & Submit</h3>
              <div className="space-y-2">
                {[
                  ['Title', form.title],
                  ['Category', CATEGORIES.find(c => c.value === form.category)?.label ?? form.category],
                  ['Location', form.location || '—'],
                  ['Capital Required', form.capitalRequired ? formatCurrency(+form.capitalRequired) : '—'],
                  ['Projected ROI', form.projectedROI ? `${form.projectedROI}%` : '—'],
                  ['Payout Frequency', form.payoutFrequency],
                  ['Funding Source', form.fundingSource],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-2 border-b last:border-0 text-sm">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500">
                Your proposal will be assigned a proposal number and forwarded to the Investment Sub-Committee for technical screening within 5 business days.
              </div>
            </>
          )}

          {/* Nav */}
          <div className="flex justify-between pt-2">
            <button onClick={() => step > 0 ? setStep(s => s - 1) : router.back()} className="px-4 py-2 rounded-lg border text-sm hover:bg-muted">
              {step === 0 ? 'Cancel' : '← Back'}
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)} className="px-6 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                Next →
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="flex items-center gap-2 px-6 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 disabled:opacity-60">
                {loading ? <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
                Submit Proposal
              </button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}
function input() {
  return 'w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring';
}
