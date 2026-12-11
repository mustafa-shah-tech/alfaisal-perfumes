'use client';

/* eslint-disable @next/next/no-html-link-for-pages -- Use a fresh document when navigating from Atelier to the public site. */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/atelier-auth';
import { useAuth } from '@/contexts/AuthContext';
import BrandSignature from '@/components/layout/BrandSignature';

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
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] p-4 brand-texture">
      <div className="w-full max-w-md bg-white rounded-brand-panel p-8 sm:p-10 border border-[var(--color-borders)] shadow-xl space-y-7">
        {/* Brand header */}
        <div className="text-center">
          <a href="/" className="inline-block rounded-brand-control">
            <BrandSignature />
          </a>
          <span className="brand-divider mx-auto mt-5 mb-3" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold">
            Staff Administration Portal
          </h1>
          <p className="text-xs text-[var(--color-secondary-text)] mt-1">
            Sign in to manage fragrances, settings, and quote inquiries
          </p>
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="p-4 rounded-2xl bg-[var(--color-surface)]/80 border border-[var(--color-accent)]/40 text-xs text-[var(--color-primary-text)] space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[var(--color-accent-ink)]">
              <span>✦</span>
              <span>Administrator authentication unavailable</span>
            </div>
            <p className="text-[11px] text-[var(--color-secondary-text)] leading-relaxed">
              Configure Firebase before signing in. Demo administrator access is disabled.
            </p>
          </div>
        )}

        {error && (
          <div role="alert" className="p-4 rounded-brand-card bg-[var(--color-error-bg)] text-xs text-[var(--color-error)]">
            {error}
          </div>
        )}

        {notice && <p role="status" className="text-sm text-[var(--color-secondary-text)]">{notice}</p>}
        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {totpRequired ? <div>
            <label htmlFor="totp" className="block text-xs font-semibold mb-2">Authenticator code</label>
            <input id="totp" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)]" />
            <button type="button" disabled={loading} onClick={() => { cancelTotp(); setCode(''); setError(''); setPassword(''); }} className="mt-3 text-xs underline">Restart sign-in</button>
          </div> : <>
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-text)] mb-2">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-text)] mb-2">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
            />
          </div>

          </>}
          <button
            type="submit"
            disabled={loading || isDemoMode}
            className="w-full py-3.5 rounded-xl text-xs font-semibold uppercase tracking-widest brand-action shadow-md disabled:opacity-50 transition-colors"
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
        <div className="pt-2 border-t border-[var(--color-borders)] text-center">
          <a
            href="/"
            className="text-xs text-[var(--color-secondary-text)] hover:text-[var(--color-primary-text)] transition-colors"
          >
            ← Back to public website
          </a>
        </div>
      </div>
    </div>
  );
}
