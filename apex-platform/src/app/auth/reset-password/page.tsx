'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { changePasswordSchema } from '@/lib/validators';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = changePasswordSchema.safeParse({ currentPassword: 'bypass', ...form });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.errors.forEach(e => { errs[e.path[0]] = e.message; });
      setErrors(errs);
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setDone(true);
    toast.success('Password reset successfully');
    setTimeout(() => router.push('/auth/login'), 2000);
  };

  const strength = (() => {
    const p = form.newPassword;
    let s = 0;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'][strength];

  return (
    <div className="min-h-screen flex items-center justify-center bg-apex-navy p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-apex-gold flex items-center justify-center">
            <span className="text-apex-navy font-black text-lg">A</span>
          </div>
          <div className="text-white font-bold">APEX SYNDICATE</div>
        </div>

        {done ? (
          <div className="text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-white">Password Reset!</h2>
            <p className="text-white/60 text-sm">Redirecting you to login...</p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Set New Password</h2>
              <p className="text-white/50 text-sm mt-1">Choose a strong password for your account</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {['newPassword', 'confirmPassword'].map((field, i) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-white/60 mb-1.5">
                    {i === 0 ? 'New Password' : 'Confirm New Password'}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                    <input type={show ? 'text' : 'password'} value={form[field as keyof typeof form]}
                      onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} required
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold" />
                    {i === 0 && (
                      <button type="button" onClick={() => setShow(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30">
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                  {errors[field] && <p className="text-xs text-red-400 mt-1">{errors[field]}</p>}
                </div>
              ))}

              {form.newPassword && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/40">Password strength</span>
                    <span className="text-white/60">{strengthLabel}</span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`flex-1 h-1.5 rounded-full transition-colors ${i <= strength ? strengthColor : 'bg-white/10'}`} />
                    ))}
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full py-2.5 rounded-lg bg-apex-gold hover:bg-apex-gold-light text-apex-navy font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
                {loading && <span className="h-4 w-4 border-2 border-apex-navy/30 border-t-apex-navy rounded-full animate-spin" />}
                Reset Password
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
