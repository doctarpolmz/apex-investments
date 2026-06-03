'use client';
import { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-apex-navy p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-apex-gold flex items-center justify-center">
            <span className="text-apex-navy font-black text-lg">A</span>
          </div>
          <div>
            <div className="text-white font-bold">APEX SYNDICATE</div>
            <div className="text-apex-gold/70 text-xs">Investment Platform</div>
          </div>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-white">Check Your Email</h2>
            <p className="text-white/60 text-sm">We sent a password reset link to <strong className="text-white">{email}</strong>. Click the link to reset your password.</p>
            <Link href="/auth/login">
              <span className="block mt-4 text-apex-gold hover:underline text-sm cursor-pointer">← Back to Login</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Forgot Password</h2>
              <p className="text-white/50 text-sm mt-1">Enter your email and we'll send a reset link</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-apex-gold" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-2.5 rounded-lg bg-apex-gold hover:bg-apex-gold-light text-apex-navy font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
                {loading && <span className="h-4 w-4 border-2 border-apex-navy/30 border-t-apex-navy rounded-full animate-spin" />}
                Send Reset Link
              </button>
              <Link href="/auth/login">
                <span className="flex items-center justify-center gap-2 text-sm text-white/40 hover:text-white/70 cursor-pointer mt-2">
                  <ArrowLeft className="h-4 w-4" /> Back to Login
                </span>
              </Link>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
