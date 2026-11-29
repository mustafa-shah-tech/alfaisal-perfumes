// ============================================================
// Admin Login Brute-Force Guard API (Per-IP + Per-Email Lockout)
// ============================================================
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  applyRateLimitHeaders,
  checkRateLimit,
  consumeRateLimit,
  enforceRateLimit,
  getClientIp,
  hashIdentifier,
  logRateLimitExceeded,
  logSecurityEvent,
  rateLimitResponse,
  resetRateLimit,
} from '@/lib/rateLimit';

export const runtime = 'nodejs';

const ROUTE_PATH = '/api/auth/login-guard';
const IP_LIMIT = 10;
const IP_WINDOW_SECONDS = 900; // 15 minutes
const EMAIL_FAIL_LIMIT = 5;
const EMAIL_FAIL_WINDOW_SECONDS = 900; // 15 minutes

const loginGuardSchema = z
  .object({
    action: z.enum(['check', 'record_failure', 'record_success']),
    email: z.string().trim().min(3).max(254).email(),
  })
  .strict();

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipHash = await hashIdentifier(ip);

  let parsedBody: z.infer<typeof loginGuardSchema>;
  try {
    const json = await request.json();
    const result = loginGuardSchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json({ error: 'Invalid login guard request.' }, { status: 400 });
    }
    parsedBody = result.data;
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }

  const normalizedEmail = parsedBody.email.trim().toLowerCase();
  const emailHash = await hashIdentifier(normalizedEmail);
  const ipKey = `login:ip:${ipHash}`;
  const emailFailKey = `login:email-fail:${emailHash}`;

  if (parsedBody.action === 'check') {
    // 1. Always enforce per-IP attempt budget (10 attempts / 15 min)
    const ipCheck = await enforceRateLimit({
      key: ipKey,
      limit: IP_LIMIT,
      windowSeconds: IP_WINDOW_SECONDS,
      route: ROUTE_PATH,
      scope: 'ip',
      ipHash,
      message: 'Too many login attempts from your network. Please wait 15 minutes before trying again.',
    });
    if (!ipCheck.allowed) {
      return ipCheck.response;
    }

    // 2. Peek per-normalized-email failed-attempt lockout (5 failed attempts / 15 min)
    const emailCheck = await checkRateLimit({
      key: emailFailKey,
      limit: EMAIL_FAIL_LIMIT,
      windowSeconds: EMAIL_FAIL_WINDOW_SECONDS,
    });

    if (!emailCheck.allowed) {
      logRateLimitExceeded({
        route: ROUTE_PATH,
        scope: 'email',
        ipHash,
        limit: emailCheck.limit,
        windowSeconds: EMAIL_FAIL_WINDOW_SECONDS,
        retryAfterSeconds: emailCheck.retryAfterSeconds,
      });
      return rateLimitResponse(
        emailCheck,
        'Too many failed login attempts for this account. Please wait before trying again.'
      );
    }

    const res = NextResponse.json(
      { ok: true, remainingAttempts: emailCheck.remaining },
      { status: 200 }
    );
    res.headers.set('Cache-Control', 'no-store');
    return applyRateLimitHeaders(res, emailCheck);
  }

  if (parsedBody.action === 'record_failure') {
    const failResult = await consumeRateLimit({
      key: emailFailKey,
      limit: EMAIL_FAIL_LIMIT,
      windowSeconds: EMAIL_FAIL_WINDOW_SECONDS,
    });

    logSecurityEvent('admin_login_failed', {
      route: ROUTE_PATH,
      ipHash,
      emailHash,
      remainingAttempts: failResult.remaining,
    });

    if (!failResult.allowed || failResult.remaining === 0) {
      const retryAfterSeconds = Math.min(
        EMAIL_FAIL_WINDOW_SECONDS,
        Math.max(
          1,
          failResult.retryAfterSeconds || failResult.resetAt - Math.ceil(Date.now() / 1000)
        )
      );
      logRateLimitExceeded({
        route: ROUTE_PATH,
        scope: 'email',
        ipHash,
        limit: EMAIL_FAIL_LIMIT,
        windowSeconds: EMAIL_FAIL_WINDOW_SECONDS,
        retryAfterSeconds,
      });
      return rateLimitResponse(
        { ...failResult, allowed: false, remaining: 0, retryAfterSeconds },
        'Too many failed login attempts for this account. Please wait 15 minutes before trying again.'
      );
    }

    const res = NextResponse.json(
      { ok: true, remainingAttempts: failResult.remaining },
      { status: 200 }
    );
    res.headers.set('Cache-Control', 'no-store');
    return applyRateLimitHeaders(res, failResult);
  }

  // action === 'record_success'
  await resetRateLimit(emailFailKey);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
