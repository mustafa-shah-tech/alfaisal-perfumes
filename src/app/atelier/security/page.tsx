'use client';

import { useRef, useState } from 'react';
import { EmailAuthProvider, reauthenticateWithCredential, sendEmailVerification, reload, multiFactor, TotpMultiFactorGenerator, type TotpSecret } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import { auth } from '@/lib/atelier-auth';

export default function SecurityPage() {
  const { user, logout } = useAuth();
  const [verified, setVerified] = useState(Boolean(user?.emailVerified));
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [secret, setSecret] = useState<TotpSecret | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  const enrolled = Boolean(user && multiFactor(user).enrolledFactors.length);
  const field = 'w-full rounded-xl border border-[#E3DACB] px-4 py-3 text-sm';
  const button = 'rounded-xl bg-[#B08D57] px-4 py-3 text-white text-sm disabled:opacity-50';
  const clear = () => { setSecret(null); setCode(''); setPassword(''); };
  async function currentAdmin() {
    const current = auth.currentUser;
    if (!current || current.uid !== user?.uid || (await current.getIdTokenResult()).claims.admin !== true) throw new Error('Session unavailable');
    return current;
  }
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true); setMessage(''); setError('');
    try { await action(); }
    catch { setError('Unable to complete this action. Check your session, password or code and retry. If necessary, sign in again.'); }
    finally { setBusy(false); lock.current = false; }
  }
  if (!user) return null;
  return <section className="max-w-2xl space-y-6">
    <h2 className="font-serif text-2xl font-bold">Account Security</h2>
    <p className="text-sm">Protect your Atelier administrator account with an authenticator app. Enrollment is optional during the rollout.</p>
    {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-green-800 text-sm">{message}</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800 text-sm">{error}</p>}
    <div className="bg-white border border-[#E3DACB] rounded-2xl p-5 space-y-3">
      <h3 className="font-semibold">1. Verify your email</h3>
      <p className="text-sm break-all">{user.email} — {verified ? 'Verified' : 'Not verified'}</p>
      {!verified && <div className="flex flex-wrap gap-2">
        <button className={button} disabled={busy} onClick={() => run(async () => { const current = await currentAdmin(); await sendEmailVerification(current); setMessage('Verification email sent. Open it, then refresh verification status.'); })}>Send verification email</button>
        <button className={button} disabled={busy} onClick={() => run(async () => { const current = await currentAdmin(); await reload(current); setVerified(current.emailVerified); setMessage(current.emailVerified ? 'Email verified.' : 'Email not verified yet.'); })}>Refresh verification status</button>
      </div>}
    </div>
    <div className="bg-white border border-[#E3DACB] rounded-2xl p-5 space-y-4">
      <h3 className="font-semibold">2. Authenticator setup</h3>
      {enrolled ? <p className="text-sm">A second factor is enrolled. Keep access to your authenticator and contact the project owner for recovery.</p> : !verified ? <p className="text-sm">Verify your email before continuing.</p> : !secret ? <form className="space-y-3" onSubmit={e => { e.preventDefault(); void run(async () => {
        try {
          const current = await currentAdmin();
          await reload(current);
          if (!current.emailVerified || !current.email || multiFactor(current).enrolledFactors.length) throw new Error('Enrollment unavailable');
          await reauthenticateWithCredential(current, EmailAuthProvider.credential(current.email, password));
          if (auth.currentUser?.uid !== current.uid) throw new Error('Session changed');
          const generated = await TotpMultiFactorGenerator.generateSecret(await multiFactor(current).getSession());
          setSecret(generated);
        } finally { setPassword(''); }
      }); }}>
        <label htmlFor="security-password" className="block text-sm">Confirm your current password</label>
        <input id="security-password" className={field} type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
        <button className={button} disabled={busy}>Generate setup key</button>
      </form> : <form className="space-y-3" onSubmit={e => { e.preventDefault(); void run(async () => {
        const current = await currentAdmin();
        if (!/^\d{6}$/.test(code)) throw new Error('Invalid code');
        await multiFactor(current).enroll(TotpMultiFactorGenerator.assertionForEnrollment(secret, code), 'Atelier authenticator');
        clear();
        await logout();
      }); }}>
        <p className="text-sm">In your authenticator app, add a time-based account named Alfaisal Atelier using this key. Never share it or take screenshots.</p>
        <code className="block break-all rounded-lg bg-[#FAF7F2] p-3 select-all">{secret.secretKey}</code>
        <p className="text-sm">After adding the key, enter the six-digit code. Successful enrollment signs you out so you can sign in with your authenticator.</p>
        <label htmlFor="enroll-code" className="block text-sm">Six-digit code</label>
        <input id="enroll-code" className={field} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />
        <div className="flex flex-wrap gap-2"><button className={button} disabled={busy}>Confirm enrollment</button><button type="button" disabled={busy} onClick={clear} className="underline text-sm">Cancel setup</button></div>
      </form>}
    </div>
    <div className="bg-white border border-[#E3DACB] rounded-2xl p-5 space-y-2">
      <h3 className="font-semibold">3. Account recovery</h3>
      <p className="text-sm">Keep your authenticator backed up securely. If you lose access, contact the Firebase project owner through a previously verified channel. Password reset alone does not remove MFA. Do not share passwords, codes or setup keys.</p>
    </div>
  </section>;
}
