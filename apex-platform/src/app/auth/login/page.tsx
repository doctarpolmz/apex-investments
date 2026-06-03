'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, Shield, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/store';
import { signIn, demoSignIn } from '@/lib/auth';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaToken, setMfaToken] = useState('');
  const [showMfa, setShowMfa] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoMode, setDemoMode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (demoMode) {
        const user = demoSignIn(email, password);
        if (!user) throw new Error('Invalid demo credentials. Use password: demo1234');
        setUser(user);
        setToken('demo-token');
        router.push('/dashboard');
        return;
      }

      const { user, token } = await signIn({ email, password, mfaToken: mfaToken || undefined });
      setUser(user);
      setToken(token);
      router.push('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      if (msg.toLowerCase().includes('mfa') || msg.toLowerCase().includes('2fa')) {
        setShowMfa(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { email: 'chairperson@apex.ug', role: 'Chairperson', color: 'text-apex-gold' },
    { email: 'treasurer@apex.ug', role: 'Treasurer', color: 'text-emerald-500' },
    { email: 'auditor@apex.ug', role: 'Auditor', color: 'text-blue-500' },
    { email: 'member@apex.ug', role: 'Active Member', color: 'text-purple-500' },
  ];

  return (
    <div className="min-h-screen flex bg-apex-navy">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-apex-navy via-apex-navy-mid to-apex-navy-light relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 h-64 w-64 rounded-full bg-apex-gold blur-3xl" />
          <div className="absolute bottom-20 right-20 h-48 w-48 rounded-full bg-apex-gold blur-2xl" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-apex-gold flex items-center justify-center">
              <span className="text-apex-navy font-black text-xl">A</span>
            </div>
            <div>
              <div className="text-white font-bold text-lg">APEX SYNDICATE</div>
              <div className="text-apex-gold/70 text-xs">Investment Platform v1.0</div>
            </div>
          </div>
        </div>

        <div className="relative space-y-6">
          <h1 className="text-4xl font-bold text-white leading-tight">
            Institutional-Grade<br />
            <span className="text-apex-gold">Investment Governance</span>
          </h1>
          <p className="text-white/60 text-base leading-relaxed max-w-sm">
            A complete hybrid platform for managing investments, governance, compliance, elections, and member relations — online and offline.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Members', value: '20+', desc: 'Active members' },
              { label: 'NAV', value: '36.5M', desc: 'UGX total assets' },
              { label: 'Modules', value: '18+', desc: 'Platform modules' },
              { label: 'Uptime', value: '99.9%', desc: 'Offline + online' },
            ].map(s => (
              <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold text-apex-gold">{s.value}</div>
                <div className="text-xs text-white/50 mt-1">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-white/30 text-xs">
          <Shield className="h-3.5 w-3.5" />
          <span>End-to-end encrypted · MFA-enabled · Audit-safe · Offline-first</span>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-xl bg-apex-gold flex items-center justify-center">
              <span className="text-apex-navy font-black text-lg">A</span>
            </div>
            <div>
              <div className="text-white font-bold">APEX SYNDICATE</div>
              <div className="text-apex-gold/70 text-xs">Investment Platform</div>
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-white/50 mt-1 text-sm">Sign in to your account to continue</p>
          </div>

          {/* Demo mode toggle */}
          <div className="mb-6 p-3 rounded-lg bg-apex-gold/10 border border-apex-gold/20">
            <div className="flex items-center justify-between">
              <span className="text-xs text-apex-gold font-medium">Demo Mode</span>
              <button
                onClick={() => setDemoMode(v => !v)}
                className={cn(
                  'relative h-5 w-10 rounded-full transition-colors',
                  demoMode ? 'bg-apex-gold' : 'bg-white/20'
                )}
              >
                <span className={cn(
                  'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
                  demoMode ? 'translate-x-5' : 'translate-x-0.5'
                )} />
              </button>
            </div>
            {demoMode && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {demoAccounts.map(a => (
                  <button
                    key={a.email}
                    onClick={() => { setEmail(a.email); setPassword('demo1234'); }}
                    className="text-left p-2 rounded-md bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div className={cn('text-xs font-medium', a.color)}>{a.role}</div>
                    <div className="text-[10px] text-white/40 truncate">{a.email}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold focus:ring-1 focus:ring-apex-gold transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold focus:ring-1 focus:ring-apex-gold transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {showMfa && (
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">MFA Token</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                  <input
                    type="text"
                    value={mfaToken}
                    onChange={e => setMfaToken(e.target.value)}
                    placeholder="6-digit code"
                    maxLength={6}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold focus:ring-1 focus:ring-apex-gold tracking-widest font-mono"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-apex-gold hover:bg-apex-gold-light text-apex-navy font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <><span className="h-4 w-4 border-2 border-apex-navy/30 border-t-apex-navy rounded-full animate-spin" /> Signing in...</>
              ) : 'Sign In'}
            </button>

            <div className="text-center">
              <a href="/auth/forgot-password" className="text-xs text-white/40 hover:text-apex-gold transition-colors">
                Forgot password?
              </a>
            </div>
          </form>

          {demoMode && (
            <div className="mt-4 text-center text-xs text-white/30">
              Demo password: <span className="font-mono text-apex-gold/70">demo1234</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
