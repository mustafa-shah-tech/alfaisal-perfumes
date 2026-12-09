'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminLoginPage() {
  const { user, login, verifyTotp, cancelTotp, totpRequired, isDemoMode } = useAuth();
  const router = useRouter();

  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.push('/atelier');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (totpRequired) await verifyTotp(code);
      else await login(email.trim(), password);
      setPassword('');
      setCode('');
    } catch {
      setError(totpRequired ? 'Unable to verify code. Try a fresh code or restart sign-in.' : 'Unable to sign in. Check your credentials or try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-[#E3DACB] shadow-xl space-y-7">
        {/* Brand header */}
        <div className="text-center">
          <Link href="/" className="inline-block group">
            <span className="font-serif text-3xl font-bold tracking-[0.2em] text-[#1A1A1A] group-hover:text-[#B08D57] transition-colors">
              ALFAISAL
            </span>
            <span className="block text-[10px] tracking-[0.35em] text-[#B08D57] uppercase font-semibold mt-1">
              PERFUMES
            </span>
          </Link>
          <div className="w-12 h-0.5 bg-[#B08D57] mx-auto mt-4 mb-3" />
          <h2 className="font-serif text-xl font-bold text-[#1A1A1A]">
            Staff Administration Portal
          </h2>
          <p className="text-xs text-[#6B6459] mt-1">
            Sign in to manage fragrances, settings, and quote inquiries
          </p>
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="p-4 rounded-2xl bg-[#EFE8DC]/80 border border-[#B08D57]/40 text-xs text-[#1A1A1A] space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[#8F6F3E]">
              <span>✦</span>
              <span>Administrator authentication unavailable</span>
            </div>
            <p className="text-[11px] text-[#6B6459] leading-relaxed">
              Configure Firebase before signing in. Demo administrator access is disabled.
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {notice && <p role="status" className="text-sm text-[#6B6459]">{notice}</p>}
        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {totpRequired ? <div>
            <label htmlFor="totp" className="block text-xs font-semibold mb-2">Authenticator code</label>
            <input id="totp" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} className="w-full px-4 py-3 rounded-xl border border-[#E3DACB]" />
            <button type="button" disabled={loading} onClick={() => { cancelTotp(); setCode(''); setError(''); setPassword(''); }} className="mt-3 text-xs underline">Restart sign-in</button>
          </div> : <>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
              Admin Email
            </label>
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E3DACB] text-sm text-[#1A1A1A] placeholder-[#6B6459]/50 focus:outline-none focus:ring-2 focus:ring-[#B08D57]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E3DACB] text-sm text-[#1A1A1A] placeholder-[#6B6459]/50 focus:outline-none focus:ring-2 focus:ring-[#B08D57]"
            />
          </div>

          </>}
          <button
            type="submit"
            disabled={loading || isDemoMode}
            className="w-full py-3.5 rounded-xl text-xs font-semibold uppercase tracking-widest text-white bg-[#B08D57] hover:bg-[#8F6F3E] shadow-md disabled:opacity-50 transition-colors"
          >
            {loading ? 'Authenticating...' : totpRequired ? 'Verify code' : 'Sign In to Admin Panel'}
          </button>
        </form>

        {!totpRequired && <button type="button" disabled={loading || isDemoMode} className="text-xs underline" onClick={async () => {
          if (!email.trim()) { setError('Enter your email address first.'); return; }
          setLoading(true); setError(''); setNotice('');
          try { await sendPasswordResetEmail(auth, email.trim()); } catch { /* Never disclose account existence. */ }
          finally { setNotice('If the address is eligible, a reset email will be sent. Password reset does not remove authenticator verification.'); setLoading(false); }
        }}>Forgot password?</button>}
        <div className="pt-2 border-t border-[#E3DACB] text-center">
          <Link
            href="/"
            className="text-xs text-[#6B6459] hover:text-[#1A1A1A] transition-colors"
          >
            ← Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
