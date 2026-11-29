// ============================================================
// Next.js 16 Proxy — Baseline Global Rate Limiting for /api/**
// ============================================================
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  enforceRateLimit,
  getClientIp,
  hashIdentifier,
} from '@/lib/rateLimit';

const GLOBAL_API_LIMIT = 120;
const GLOBAL_API_WINDOW_SECONDS = 60;

export async function proxy(request: NextRequest) {
  const ip = getClientIp(request);
  const ipHash = await hashIdentifier(ip);

  const check = await enforceRateLimit({
    key: `api:global:ip:${ipHash}`,
    limit: GLOBAL_API_LIMIT,
    windowSeconds: GLOBAL_API_WINDOW_SECONDS,
    route: request.nextUrl.pathname,
    scope: 'api_global',
    ipHash,
    message: 'Too many API requests. Please slow down and try again shortly.',
  });

  if (!check.allowed) {
    return check.response;
  }

  const response = NextResponse.next();
  // Use distinct headers for the global proxy budget so route-specific X-RateLimit-* headers are preserved
  response.headers.set('X-RateLimit-Global-Limit', String(check.result.limit));
  response.headers.set('X-RateLimit-Global-Remaining', String(check.result.remaining));
  response.headers.set('X-RateLimit-Global-Reset', String(check.result.resetAt));
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
