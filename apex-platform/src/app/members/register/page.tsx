'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, Save, ArrowLeft, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isValidEmail, isValidPhone, generateId } from '@/lib/utils';
import { generateMemberNumber, MONTHLY_CONTRIBUTION, REGISTRATION_FEE } from '@/utils/calculations';
import { getOfflineDB } from '@/lib/offline/db';
import { toast } from 'sonner';
import type { Member } from '@/types';

interface FormData {
  fullName: string; email: string; phone: string; whatsapp: string;
  nin: string; tin: string; passportNumber: string;
  occupation: string; employer: string; address: string; district: string;
  lc1Area: string; sponsorId: string;
  memberCategory: string;
}

const INITIAL_FORM: FormData = {
  fullName: '', email: '', phone: '', whatsapp: '', nin: '', tin: '',
  passportNumber: '', occupation: '', employer: '', address: '',
  district: '', lc1Area: '', sponsorId: '', memberCategory: 'ACTIVE',
};

const DISTRICTS = [
  'Kampala', 'Wakiso', 'Mukono', 'Jinja', 'Mbarara', 'Gulu', 'Lira',
  'Arua', 'Masaka', 'Mbale', 'Fort Portal', 'Kabale', 'Soroti', 'Other',
];

const steps = ['Personal Info', 'Identity & KYC', 'Employment', 'Review'];

export default function RegisterMemberPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const update = (k: keyof FormData, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  const validateStep = (): boolean => {
    const errs: Partial<FormData> = {};
    if (step === 0) {
      if (!form.fullName.trim()) errs.fullName = 'Full name is required';
      if (!form.email.trim()) errs.email = 'Email is required';
      else if (!isValidEmail(form.email)) errs.email = 'Invalid email address';
      if (!form.phone.trim()) errs.phone = 'Phone is required';
      else if (!isValidPhone(form.phone)) errs.phone = 'Invalid Uganda phone number (+256... or 07...)';
    }
    if (step === 1) {
      if (!form.nin.trim() && !form.passportNumber.trim())
        errs.nin = 'Either NIN or passport number required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    try {
      const db = getOfflineDB();
      const count = await db.members.count();
      const memberNumber = generateMemberNumber(count + 1);

      const newMember: Member = {
        id: generateId(),
        memberNumber,
        fullName: form.fullName,
        email: form.email,
        phone: form.phone || undefined,
        whatsapp: form.whatsapp || undefined,
        nin: form.nin || undefined,
        tin: form.tin || undefined,
        passportNumber: form.passportNumber || undefined,
        occupation: form.occupation || undefined,
        employer: form.employer || undefined,
        address: form.address || undefined,
        district: form.district || undefined,
        memberCategory: form.memberCategory as Member['memberCategory'],
        status: 'PROBATIONARY',
        joinDate: new Date().toISOString().split('T')[0],
        probationEndDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        goodStanding: false,
        votingRightsActive: false,
        canHoldOffice: false,
        sponsorId: form.sponsorId || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await db.members.add(newMember);

      // Queue for sync
      await db.addToQueue({
        id: generateId(),
        action: 'INSERT',
        entityType: 'Member',
        entityId: newMember.id,
        payload: newMember as unknown as Record<string, unknown>,
        timestamp: new Date().toISOString(),
        status: 'PENDING',
      });

      setSuccess(true);
      toast.success(`Member ${memberNumber} registered successfully`);
    } catch (err) {
      toast.error('Registration failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
          <CheckCircle className="h-8 w-8 text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold">Member Registered!</h2>
        <p className="text-muted-foreground text-sm">
          The member has been added with <strong>Probationary</strong> status. They will become Active after the 3-month probation period and vote by the committee.
        </p>
        <div className="flex gap-3 justify-center pt-2">
          <button onClick={() => { setForm(INITIAL_FORM); setStep(0); setSuccess(false); }} className="px-4 py-2 rounded-lg border text-sm hover:bg-muted">
            Register Another
          </button>
          <button onClick={() => router.push('/members')} className="px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
            View All Members
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-muted">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <UserPlus className="h-6 w-6 text-apex-gold" /> Register New Member
          </h1>
          <p className="text-sm text-muted-foreground">Complete all sections to register a syndicate member</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className={cn(
              'h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors',
              i < step ? 'bg-emerald-500 text-white'
                : i === step ? 'bg-apex-gold text-apex-navy'
                : 'bg-muted text-muted-foreground'
            )}>
              {i < step ? '✓' : i + 1}
            </div>
            <div className={cn(
              'text-xs font-medium mx-2 hidden sm:block',
              i === step ? 'text-apex-gold' : 'text-muted-foreground'
            )}>{s}</div>
            {i < steps.length - 1 && (
              <div className={cn('flex-1 h-px', i < step ? 'bg-emerald-500' : 'bg-border')} />
            )}
          </div>
        ))}
      </div>

      <div className="apex-card p-6 space-y-5">
        {/* Step 0: Personal Info */}
        {step === 0 && (
          <>
            <h3 className="font-semibold text-lg apex-accent">Personal Information</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full Legal Name *" error={errors.fullName}>
                <input value={form.fullName} onChange={e => update('fullName', e.target.value)} placeholder="As on ID" className={inputCls(errors.fullName)} />
              </Field>
              <Field label="Email Address *" error={errors.email}>
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="name@example.com" className={inputCls(errors.email)} />
              </Field>
              <Field label="Phone Number *" error={errors.phone}>
                <input value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+256 7XX XXX XXX" className={inputCls(errors.phone)} />
              </Field>
              <Field label="WhatsApp Number">
                <input value={form.whatsapp} onChange={e => update('whatsapp', e.target.value)} placeholder="+256 7XX XXX XXX" className={inputCls()} />
              </Field>
              <Field label="District">
                <select value={form.district} onChange={e => update('district', e.target.value)} className={inputCls()}>
                  <option value="">Select district</option>
                  {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="LC1 Area / Village">
                <input value={form.lc1Area} onChange={e => update('lc1Area', e.target.value)} placeholder="Village / LC1 name" className={inputCls()} />
              </Field>
            </div>
            <Field label="Full Address">
              <textarea value={form.address} onChange={e => update('address', e.target.value)} placeholder="Street, estate, building..." rows={2} className={inputCls()} />
            </Field>
          </>
        )}

        {/* Step 1: Identity */}
        {step === 1 && (
          <>
            <h3 className="font-semibold text-lg apex-accent">Identity & KYC Documents</h3>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex gap-2 text-sm text-amber-600 dark:text-amber-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              At least one government-issued ID (NIN or passport) is required per the Constitution.
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="National ID Number (NIN)" error={errors.nin}>
                <input value={form.nin} onChange={e => update('nin', e.target.value)} placeholder="CM9XXXXXXXXXXXXXXX" className={inputCls(errors.nin)} />
              </Field>
              <Field label="Passport Number">
                <input value={form.passportNumber} onChange={e => update('passportNumber', e.target.value)} placeholder="A00000000" className={inputCls()} />
              </Field>
              <Field label="TIN (Tax ID Number)">
                <input value={form.tin} onChange={e => update('tin', e.target.value)} placeholder="1XXXXXXXXX" className={inputCls()} />
              </Field>
              <Field label="Member Category">
                <select value={form.memberCategory} onChange={e => update('memberCategory', e.target.value)} className={inputCls()}>
                  <option value="ACTIVE">Active Member</option>
                  <option value="FOUNDING">Founding Member</option>
                  <option value="HONORARY">Honorary Member</option>
                </select>
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: 'NIN / National ID Scan', key: 'nin_doc' },
                { label: 'Passport Photo (2×2)', key: 'photo' },
                { label: 'Signed Membership Agreement', key: 'agreement' },
                { label: 'LC1 Introductory Letter', key: 'lc1_letter' },
              ].map(doc => (
                <div key={doc.key} className="p-3 rounded-lg border-2 border-dashed border-border hover:border-apex-gold/50 transition-colors cursor-pointer text-center">
                  <Upload className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
                  <div className="text-xs text-muted-foreground">{doc.label}</div>
                  <div className="text-[10px] text-muted-foreground/50 mt-0.5">PDF, JPG, PNG</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Step 2: Employment */}
        {step === 2 && (
          <>
            <h3 className="font-semibold text-lg apex-accent">Employment & Referral</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Occupation / Profession">
                <input value={form.occupation} onChange={e => update('occupation', e.target.value)} placeholder="e.g. Engineer, Teacher..." className={inputCls()} />
              </Field>
              <Field label="Employer / Business">
                <input value={form.employer} onChange={e => update('employer', e.target.value)} placeholder="Company or business name" className={inputCls()} />
              </Field>
            </div>
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm text-blue-600 dark:text-blue-400">
              <strong>Fee Notice:</strong> Registration fee is <strong>UGX 200,000</strong> and monthly contributions are <strong>UGX 100,000/month</strong>. These will generate the first unit allocation.
            </div>
          </>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <>
            <h3 className="font-semibold text-lg apex-accent">Review & Confirm</h3>
            <div className="space-y-3">
              {[
                { label: 'Full Name', value: form.fullName },
                { label: 'Email', value: form.email },
                { label: 'Phone', value: form.phone },
                { label: 'NIN', value: form.nin || '—' },
                { label: 'Passport', value: form.passportNumber || '—' },
                { label: 'TIN', value: form.tin || '—' },
                { label: 'Occupation', value: form.occupation || '—' },
                { label: 'District', value: form.district || '—' },
                { label: 'Category', value: form.memberCategory },
                { label: 'Initial Status', value: 'Probationary (3 months)' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 border-b last:border-0 text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-600 dark:text-emerald-400">
              By confirming, this member will be registered as <strong>Probationary</strong> and their data will sync to the cloud when online.
            </div>
          </>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-2">
          <button
            onClick={() => step > 0 ? setStep(s => s - 1) : router.back()}
            className="px-4 py-2 rounded-lg border text-sm hover:bg-muted"
          >
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          {step < steps.length - 1 ? (
            <button onClick={handleNext} className="px-6 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 disabled:opacity-60"
            >
              {loading ? <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
              Register Member
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return cn(
    'w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring transition-colors',
    error && 'border-destructive focus:ring-destructive'
  );
}
