'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/lib/logger';

export default function AdminLoginPage() {
  const { user, isAdmin, authError, login, isDemoMode } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && isAdmin) {
      router.push('/admin');
    }
  }, [user, isAdmin, router]);

  const callLoginGuard = async (
    action: 'check' | 'record_failure' | 'record_success',
    normalizedEmail: string
  ) => {
    const response = await fetch('/api/auth/login-guard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, email: normalizedEmail }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      retryAfterSeconds?: number;
    };
    return { status: response.status, ok: response.ok, data };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (!isDemoMode) {
        const guardCheck = await callLoginGuard('check', normalizedEmail);
        if (guardCheck.status === 429) {
          setError(
            guardCheck.data.error ||
              'Too many login attempts. Please wait 15 minutes before trying again.'
          );
          return;
        }
        if (!guardCheck.ok) {
          setError(guardCheck.data.error || 'Unable to verify login attempt. Please try again.');
          return;
        }
      }

      await login(normalizedEmail, password);

      if (!isDemoMode) {
        await callLoginGuard('record_success', normalizedEmail).catch(() => undefined);
      }

      router.push('/admin');
    } catch (err: unknown) {
      if (!isDemoMode) {
        const failureGuard = await callLoginGuard('record_failure', normalizedEmail).catch(
          () => null
        );
        if (failureGuard?.status === 429) {
          setError(
            failureGuard.data.error ||
              'Too many failed login attempts. Please wait 15 minutes before trying again.'
          );
          return;
        }
      }

      const errorCode =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      logger.error('Admin login error:', errorCode || 'unknown');

      if (
        errorCode === 'auth/invalid-credential' ||
        errorCode === 'auth/wrong-password' ||
        errorCode === 'auth/user-not-found' ||
        errorCode === 'auth/invalid-email'
      ) {
        setError('Invalid email or password.');
      } else if (errorCode === 'auth/too-many-requests') {
        setError('Too many failed login attempts. Please try again later.');
      } else if (errorCode === 'auth/network-request-failed') {
        setError('Network error while signing in. Please check your connection and try again.');
      } else {
        setError('Authentication failed. Please try again.');
      }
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

        {/* Configuration Notice */}
        {isDemoMode && (
          <div className="p-4 rounded-2xl bg-[#EFE8DC]/80 border border-[#B08D57]/40 text-xs text-[#1A1A1A] space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[#8F6F3E]">
              <span>✦</span>
              <span>Authentication Service Unavailable</span>
            </div>
            <p className="text-[11px] text-[#6B6459] leading-relaxed">
              Administrator authentication is not configured for this environment. Please contact your system administrator.
            </p>
          </div>
        )}

        {(error || authError) && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error || authError}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
              Admin Email
            </label>
            <input
              type="email"
              required
              placeholder="admin@alfaisalperfumes.com"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl text-xs font-semibold uppercase tracking-widest text-white bg-[#B08D57] hover:bg-[#8F6F3E] shadow-md disabled:opacity-50 transition-colors"
          >
            {loading ? 'Authenticating...' : 'Sign In to Admin Panel'}
          </button>
        </form>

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
