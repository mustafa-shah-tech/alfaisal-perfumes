// ============================================================
// Admin Media Upload Guard API (Admin Token + Rate Limit + Metadata Validation)
// ============================================================
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  applyRateLimitHeaders,
  enforceMultipleRateLimits,
  getClientIp,
  hashIdentifier,
} from '@/lib/rateLimit';
import { verifyAdminIdToken } from '@/lib/server/firebaseAuth';

export const runtime = 'nodejs';

const ROUTE_PATH = '/api/admin/upload-guard';
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FOLDERS = [
  'fragrances',
  'hero',
  'media_library',
  'packaging',
  'portfolio',
  'seo',
  'logos',
  'uploads',
] as const;

const uploadGuardSchema = z
  .object({
    folder: z.enum(ALLOWED_FOLDERS),
    fileSize: z.number().int().positive().max(MAX_FILE_SIZE_BYTES - 1),
    mimeType: z
      .string()
      .trim()
      .regex(/^image\/(jpeg|png|webp|gif|avif)$/i, 'Only JPG, PNG, WebP, GIF, or AVIF images are allowed.'),
  })
  .strict();

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipHash = await hashIdentifier(ip);

  // 1. Verify Bearer Firebase ID token with admin custom claim
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const verified = await verifyAdminIdToken(token);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: verified.status });
  }

  // 2. Rate limit uploads (20 / 15 min per IP, 30 / 15 min per admin UID)
  const uidHash = await hashIdentifier(verified.admin.uid);
  const limitCheck = await enforceMultipleRateLimits(ROUTE_PATH, ipHash, [
    {
      key: `upload:ip:${ipHash}`,
      limit: 20,
      windowSeconds: 900,
      scope: 'ip',
      message: 'Upload rate limit reached for your network. Please wait before uploading again.',
    },
    {
      key: `upload:uid:${uidHash}`,
      limit: 30,
      windowSeconds: 900,
      scope: 'admin_uid',
      message: 'Upload rate limit reached for this admin session. Please wait before uploading again.',
    },
  ]);

  if (!limitCheck.allowed) {
    return limitCheck.response;
  }

  // 3. Validate upload metadata against storage.rules constraints
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }

  const parsed = uploadGuardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid upload metadata.' },
      { status: 400 }
    );
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.headers.set('Cache-Control', 'no-store');
  return applyRateLimitHeaders(response, limitCheck.result);
}
