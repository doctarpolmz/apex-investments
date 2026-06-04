'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/store';
import { signInWithSupabaseAuth } from '@/lib/auth/supabase-auth';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');

  // Show environment status on mount
  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (supabaseUrl) {
      const urlPreview = supabaseUrl.replace(/^https:\/\//, '').split('.')[0];
      setDebugInfo(`✓ Supabase configured (${urlPreview}...)`);
    } else {
      setError('❌ FATAL: Supabase not configured. Check .env.local');
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🔐 Login attempt:', { email });
      const { user, token } = await signInWithSupabaseAuth(email, password);
      
      console.log('✅ Login successful:', { id: user.id, email: user.email });
      setUser(user);
      setToken(token);
      
      router.push('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      console.error('❌ Login error:', msg);
      
      // Provide helpful error messages
      if (msg.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please check and try again.');
      } else if (msg.includes('Email not confirmed')) {
        setError('Please confirm your email before logging in.');
      } else if (msg.includes('User not found')) {
        setError('No account found with this email. Please sign up first.');
      } else if (msg.includes('too many')) {
        setError('Too many login attempts. Please try again later.');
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
          <span>🔒 End-to-end encrypted · MFA-enabled · Audit-safe</span>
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
            <p className="text-white/50 mt-1 text-sm">Sign in with your Supabase account</p>
          </div>

          {/* Status bar */}
          {debugInfo && (
            <div className="mb-6 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              {debugInfo}
            </div>
          )}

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
                  disabled={loading}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold focus:ring-1 focus:ring-apex-gold transition-colors disabled:opacity-50"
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
                  disabled={loading}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold focus:ring-1 focus:ring-apex-gold transition-colors disabled:opacity-50"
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

          <div className="mt-6 p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
            <p className="text-xs text-blue-400/80">
              <strong>Test accounts:</strong><br/>
              To test with Supabase Auth, create users in your Supabase dashboard (Authentication → Users), then log in here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
