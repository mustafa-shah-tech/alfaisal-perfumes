// ============================================================
// Sliding-Window Rate Limiter (Upstash Redis REST + In-Memory Fallback)
// ============================================================
import { NextResponse } from 'next/server';

export interface RateLimitConfig {
  key: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Unix epoch timestamp (seconds) when the current window resets. */
  resetAt: number;
  /** Seconds until a new request is allowed (0 when allowed). */
  retryAfterSeconds: number;
}

export interface RateLimitLogContext {
  route: string;
  scope: string;
  ipHash: string;
  limit: number;
  windowSeconds: number;
  retryAfterSeconds: number;
}

interface MemoryBucket {
  timestamps: number[];
  expiresAt: number;
}

const MAX_MEMORY_KEYS = 10_000;
const KEY_PREFIX = 'alfaisal:rl:';

const globalForRateLimit = globalThis as typeof globalThis & {
  __alfaisalRateLimitStore?: Map<string, MemoryBucket>;
};

function getMemoryStore(): Map<string, MemoryBucket> {
  if (!globalForRateLimit.__alfaisalRateLimitStore) {
    globalForRateLimit.__alfaisalRateLimitStore = new Map<string, MemoryBucket>();
  }
  return globalForRateLimit.__alfaisalRateLimitStore;
}

function pruneMemoryStore(store: Map<string, MemoryBucket>, now: number): void {
  if (store.size < 1000) return;

  for (const [k, bucket] of store.entries()) {
    if (bucket.expiresAt <= now || bucket.timestamps.length === 0) {
      store.delete(k);
    }
  }

  // Hard cap to prevent unbounded memory growth under key-flooding attacks
  while (store.size >= MAX_MEMORY_KEYS) {
    const oldestKey = store.keys().next().value;
    if (!oldestKey) break;
    store.delete(oldestKey);
  }
}

/**
 * Extracts and sanitizes the client IP address from common proxy headers.
 * Never trusts unbounded header values.
 */
export function getClientIp(request: Request): string {
  const candidates = [
    request.headers.get('cf-connecting-ip'),
    request.headers.get('x-vercel-forwarded-for'),
    request.headers.get('x-real-ip'),
    request.headers.get('x-forwarded-for'),
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const first = raw.split(',')[0]?.trim();
    if (!first) continue;

    // Strip IPv6 brackets or IPv4:port suffix if present
    let normalized = first;
    if (normalized.startsWith('[') && normalized.includes(']')) {
      normalized = normalized.slice(1, normalized.indexOf(']'));
    } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(normalized)) {
      normalized = normalized.slice(0, normalized.lastIndexOf(':'));
    }

    if (normalized.length <= 64 && /^[0-9a-fA-F:.]+$/.test(normalized)) {
      return normalized;
    }
  }

  return 'unknown';
}

/**
 * Computes a salted SHA-256 hex digest for identifiers (IPs, emails, phones, UIDs).
 * Safe to use in both Node.js and Edge/Proxy runtimes.
 */
export async function hashIdentifier(value: string): Promise<string> {
  const salt = process.env.RATE_LIMIT_LOG_SALT ?? '';
  const input = `${salt}:${value}`;
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

interface UpstashPipelineItem {
  result?: unknown;
  error?: string;
}

async function runUpstashPipeline(
  config: { url: string; token: string },
  commands: Array<Array<string | number>>
): Promise<UpstashPipelineItem[]> {
  const response = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
    cache: 'no-store',
    signal: AbortSignal.timeout(3000),
  });

  if (!response.ok) {
    throw new Error(`Upstash REST error: HTTP ${response.status}`);
  }

  const data = (await response.json()) as UpstashPipelineItem[];
  if (!Array.isArray(data)) {
    throw new Error('Invalid Upstash pipeline response.');
  }
  for (const item of data) {
    if (item?.error) {
      throw new Error(`Upstash command error: ${item.error}`);
    }
  }
  return data;
}

function parseOldestScore(rawZrangeResult: unknown, fallbackNow: number): number {
  if (!Array.isArray(rawZrangeResult) || rawZrangeResult.length === 0) {
    return fallbackNow;
  }
  const scoreRaw = Array.isArray(rawZrangeResult[0])
    ? rawZrangeResult[0][1]
    : rawZrangeResult[1];
  const parsed = Number(scoreRaw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackNow;
}

function buildResult(
  allowed: boolean,
  limit: number,
  countAfter: number,
  oldestTimestamp: number,
  windowMs: number,
  now: number
): RateLimitResult {
  const windowEndMs = oldestTimestamp + windowMs;
  const resetAt = Math.ceil(windowEndMs / 1000);
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, Math.ceil((windowEndMs - now) / 1000));

  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - countAfter),
    resetAt,
    retryAfterSeconds,
  };
}

function evaluateMemoryWindow(
  config: RateLimitConfig,
  consume: boolean
): RateLimitResult {
  const store = getMemoryStore();
  const now = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const windowStart = now - windowMs;
  const fullKey = `${KEY_PREFIX}${config.key}`;

  pruneMemoryStore(store, now);

  const existing = store.get(fullKey);
  const activeTimestamps = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (!consume) {
    const count = activeTimestamps.length;
    const allowed = count < config.limit;
    const oldest = activeTimestamps[0] ?? now;
    if (existing) {
      if (activeTimestamps.length > 0) {
        store.set(fullKey, { timestamps: activeTimestamps, expiresAt: now + windowMs });
      } else {
        store.delete(fullKey);
      }
    }
    return buildResult(allowed, config.limit, count, oldest, windowMs, now);
  }

  if (activeTimestamps.length >= config.limit) {
    const oldest = activeTimestamps[0] ?? now;
    store.set(fullKey, { timestamps: activeTimestamps, expiresAt: now + windowMs });
    return buildResult(false, config.limit, activeTimestamps.length, oldest, windowMs, now);
  }

  activeTimestamps.push(now);
  store.set(fullKey, { timestamps: activeTimestamps, expiresAt: now + windowMs });
  const oldest = activeTimestamps[0] ?? now;
  return buildResult(true, config.limit, activeTimestamps.length, oldest, windowMs, now);
}

async function evaluateUpstashWindow(
  upstash: { url: string; token: string },
  config: RateLimitConfig,
  consume: boolean
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const windowStart = now - windowMs;
  const fullKey = `${KEY_PREFIX}${config.key}`;

  if (!consume) {
    const results = await runUpstashPipeline(upstash, [
      ['ZREMRANGEBYSCORE', fullKey, 0, windowStart],
      ['ZCARD', fullKey],
      ['ZRANGE', fullKey, 0, 0, 'WITHSCORES'],
    ]);
    const count = Number(results[1]?.result ?? 0);
    const oldest = parseOldestScore(results[2]?.result, now);
    return buildResult(count < config.limit, config.limit, count, oldest, windowMs, now);
  }

  const member = `${now}:${globalThis.crypto.randomUUID()}`;
  const results = await runUpstashPipeline(upstash, [
    ['ZREMRANGEBYSCORE', fullKey, 0, windowStart],
    ['ZADD', fullKey, now, member],
    ['ZCARD', fullKey],
    ['PEXPIRE', fullKey, windowMs],
    ['ZRANGE', fullKey, 0, 0, 'WITHSCORES'],
  ]);

  const count = Number(results[2]?.result ?? 1);
  const oldest = parseOldestScore(results[4]?.result, now);

  if (count > config.limit) {
    // Roll back the rejected entry so blocked requests do not extend the window
    await runUpstashPipeline(upstash, [['ZREM', fullKey, member]]).catch(() => undefined);
    return buildResult(false, config.limit, config.limit, oldest, windowMs, now);
  }

  return buildResult(true, config.limit, count, oldest, windowMs, now);
}

/**
 * Consumes one request slot in a sliding window.
 * Uses Upstash Redis REST when configured, with automatic in-memory fallback.
 */
export async function consumeRateLimit(config: RateLimitConfig): Promise<RateLimitResult> {
  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      return await evaluateUpstashWindow(upstash, config, true);
    } catch (err) {
      console.warn(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'warn',
          event: 'rate_limit_backend_fallback',
          reason: err instanceof Error ? err.message : 'Upstash request failed',
        })
      );
    }
  }
  return evaluateMemoryWindow(config, true);
}

/**
 * Peeks at the current sliding window without consuming a slot.
 */
export async function checkRateLimit(config: RateLimitConfig): Promise<RateLimitResult> {
  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      return await evaluateUpstashWindow(upstash, config, false);
    } catch (err) {
      console.warn(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'warn',
          event: 'rate_limit_backend_fallback',
          reason: err instanceof Error ? err.message : 'Upstash request failed',
        })
      );
    }
  }
  return evaluateMemoryWindow(config, false);
}

/**
 * Clears a rate-limit bucket (e.g., per-email failed-login counter after valid login).
 */
export async function resetRateLimit(key: string): Promise<void> {
  const fullKey = `${KEY_PREFIX}${key}`;
  getMemoryStore().delete(fullKey);

  const upstash = getUpstashConfig();
  if (upstash) {
    await runUpstashPipeline(upstash, [['DEL', fullKey]]).catch(() => undefined);
  }
}

/**
 * Emits a structured JSON security event log (never includes PII, passwords, or tokens).
 */
export function logSecurityEvent(
  event: string,
  fields: Record<string, string | number | boolean>
): void {
  console.warn(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'warn',
      event,
      ...fields,
    })
  );
}

export function logRateLimitExceeded(context: RateLimitLogContext): void {
  logSecurityEvent('rate_limit_exceeded', {
    route: context.route,
    scope: context.scope,
    ipHash: context.ipHash,
    limit: context.limit,
    windowSeconds: context.windowSeconds,
    retryAfterSeconds: context.retryAfterSeconds,
  });
}

export function applyRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult
): NextResponse {
  response.headers.set('X-RateLimit-Limit', String(result.limit));
  response.headers.set('X-RateLimit-Remaining', String(result.remaining));
  response.headers.set('X-RateLimit-Reset', String(result.resetAt));
  return response;
}

/**
 * Builds a standard 429 Too Many Requests JSON response with RFC-compliant headers.
 */
export function rateLimitResponse(
  result: RateLimitResult,
  message = 'Too many requests. Please try again later.'
): NextResponse {
  const retryAfter = Math.max(1, result.retryAfterSeconds);
  const response = NextResponse.json(
    {
      error: message,
      retryAfterSeconds: retryAfter,
    },
    { status: 429 }
  );
  response.headers.set('Retry-After', String(retryAfter));
  response.headers.set('Cache-Control', 'no-store');
  return applyRateLimitHeaders(response, { ...result, remaining: 0 });
}

export async function enforceRateLimit(
  options: RateLimitConfig & {
    route: string;
    scope: string;
    ipHash: string;
    message?: string;
  }
): Promise<{ allowed: true; result: RateLimitResult } | { allowed: false; response: NextResponse }> {
  const result = await consumeRateLimit({
    key: options.key,
    limit: options.limit,
    windowSeconds: options.windowSeconds,
  });

  if (!result.allowed) {
    logRateLimitExceeded({
      route: options.route,
      scope: options.scope,
      ipHash: options.ipHash,
      limit: result.limit,
      windowSeconds: options.windowSeconds,
      retryAfterSeconds: result.retryAfterSeconds,
    });
    return {
      allowed: false,
      response: rateLimitResponse(result, options.message),
    };
  }

  return { allowed: true, result };
}

export interface MultiRateLimitRule extends RateLimitConfig {
  scope: string;
  message?: string;
}

/**
 * Checks all rules before consuming slots so a rejection on one rule
 * (e.g. short burst) does not burn quota on another rule (e.g. 15-min window).
 */
export async function enforceMultipleRateLimits(
  route: string,
  ipHash: string,
  rules: MultiRateLimitRule[]
): Promise<{ allowed: true; result: RateLimitResult } | { allowed: false; response: NextResponse }> {
  const peeks = await Promise.all(
    rules.map((rule) =>
      checkRateLimit({
        key: rule.key,
        limit: rule.limit,
        windowSeconds: rule.windowSeconds,
      })
    )
  );

  for (let i = 0; i < rules.length; i += 1) {
    const peek = peeks[i];
    const rule = rules[i];
    if (!peek.allowed) {
      logRateLimitExceeded({
        route,
        scope: rule.scope,
        ipHash,
        limit: peek.limit,
        windowSeconds: rule.windowSeconds,
        retryAfterSeconds: peek.retryAfterSeconds,
      });
      return {
        allowed: false,
        response: rateLimitResponse(peek, rule.message),
      };
    }
  }

  let lastResult: RateLimitResult | null = null;
  for (const rule of rules) {
    const consumed = await enforceRateLimit({
      ...rule,
      route,
      ipHash,
    });
    if (!consumed.allowed) {
      return consumed;
    }
    lastResult = consumed.result;
  }

  return {
    allowed: true,
    result: lastResult ?? {
      allowed: true,
      limit: rules[0]?.limit ?? 0,
      remaining: 0,
      resetAt: Math.ceil(Date.now() / 1000),
      retryAfterSeconds: 0,
    },
  };
}
