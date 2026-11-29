// ============================================================
// Public Inquiry Submission API (Rate-Limited + Validated)
// ============================================================
import { NextResponse } from 'next/server';
import {
  applyRateLimitHeaders,
  enforceMultipleRateLimits,
  getClientIp,
  hashIdentifier,
  logSecurityEvent,
} from '@/lib/rateLimit';
import { createInquiryServerSide } from '@/lib/server/firestoreInquiries';
import { inquiryCreateSchema, sanitizeTel } from '@/lib/validation';

export const runtime = 'nodejs';

const ROUTE_PATH = '/api/inquiries';
const MAX_BODY_BYTES = 64 * 1024;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipHash = await hashIdentifier(ip);

  // 1. Per-IP burst (1 req / 30s) + sustained (3 req / 15 min)
  const ipLimit = await enforceMultipleRateLimits(ROUTE_PATH, ipHash, [
    {
      key: `inquiries:ip-burst:${ipHash}`,
      limit: 1,
      windowSeconds: 30,
      scope: 'ip_burst',
      message: 'Please wait a moment before submitting another inquiry.',
    },
    {
      key: `inquiries:ip:${ipHash}`,
      limit: 3,
      windowSeconds: 900,
      scope: 'ip',
      message: 'Too many inquiry requests from your network. Please try again later.',
    },
  ]);

  if (!ipLimit.allowed) {
    return ipLimit.response;
  }

  // 2. Parse & bound JSON body
  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json({ error: 'Unable to read request body.' }, { status: 400 });
  }

  if (rawText.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    const parsedJson = JSON.parse(rawText);
    if (!parsedJson || typeof parsedJson !== 'object' || Array.isArray(parsedJson)) {
      return NextResponse.json({ error: 'Invalid JSON request payload.' }, { status: 400 });
    }
    body = parsedJson as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }

  // 3. Honeypot anti-bot check (silent 200 drop so bots do not adapt)
  const honeypot = body.website_anti_bot_check;
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    logSecurityEvent('inquiry_honeypot_triggered', {
      route: ROUTE_PATH,
      ipHash,
    });
    return applyRateLimitHeaders(
      NextResponse.json({ ok: true, id: 'accepted' }, { status: 200 }),
      ipLimit.result
    );
  }

  // Strip honeypot field before strict Zod validation
  const { website_anti_bot_check: _honeypot, ...inquiryPayload } = body;
  void _honeypot;

  // 4. Strict Zod schema validation
  const parsedInquiry = inquiryCreateSchema.safeParse(inquiryPayload);
  if (!parsedInquiry.success) {
    return NextResponse.json(
      {
        error:
          parsedInquiry.error.issues[0]?.message ||
          'Please check your inquiry details and try again.',
      },
      { status: 400 }
    );
  }

  // 5. Per-normalized-email & per-normalized-phone limits (2 req / hour each)
  const normalizedEmail = parsedInquiry.data.email.trim().toLowerCase();
  const normalizedPhone = sanitizeTel(parsedInquiry.data.phone) ?? parsedInquiry.data.phone.trim();
  const [emailHash, phoneHash] = await Promise.all([
    hashIdentifier(normalizedEmail),
    hashIdentifier(normalizedPhone),
  ]);

  const contactLimit = await enforceMultipleRateLimits(ROUTE_PATH, ipHash, [
    {
      key: `inquiries:email:${emailHash}`,
      limit: 2,
      windowSeconds: 3600,
      scope: 'email',
      message: 'Too many inquiries submitted for this email address. Please try again later.',
    },
    {
      key: `inquiries:phone:${phoneHash}`,
      limit: 2,
      windowSeconds: 3600,
      scope: 'phone',
      message: 'Too many inquiries submitted for this phone number. Please try again later.',
    },
  ]);

  if (!contactLimit.allowed) {
    return contactLimit.response;
  }

  // 6. Persist to Firestore (Service Account REST when configured, else Client SDK fallback)
  try {
    const saved = await createInquiryServerSide(parsedInquiry.data);
    const response = NextResponse.json(
      { ok: true, id: saved.id, demo: saved.demo },
      { status: 201 }
    );
    response.headers.set('Cache-Control', 'no-store');
    return applyRateLimitHeaders(response, ipLimit.result);
  } catch (err) {
    console.error(
      'Inquiry persistence error:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return NextResponse.json(
      { error: 'Unable to submit your inquiry right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
