// ============================================================
// Server-Side Inquiry Persistence (Service Account REST + Client SDK Fallback)
// ============================================================
import { createSign, randomBytes } from 'node:crypto';
import { isFirebaseConfigured } from '@/lib/firebase';
import { submitInquiry } from '@/lib/firestore';
import type { Inquiry } from '@/types';

type InquiryInput = Omit<Inquiry, 'id' | 'status' | 'notes' | 'read' | 'createdAt'>;

interface ServiceAccountCredentials {
  project_id: string;
  client_email: string;
  private_key: string;
}

interface CachedAccessToken {
  token: string;
  expiresAt: number;
  clientEmail: string;
}

let cachedToken: CachedAccessToken | null = null;

function parseServiceAccount(): ServiceAccountCredentials | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
  if (!raw) return null;

  try {
    const jsonText = raw.startsWith('{')
      ? raw
      : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(jsonText) as Partial<ServiceAccountCredentials>;

    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      throw new Error('Service account JSON missing required fields.');
    }

    return {
      project_id: parsed.project_id,
      client_email: parsed.client_email,
      private_key: parsed.private_key.replace(/\\n/g, '\n'),
    };
  } catch (err) {
    console.error(
      'Invalid FIREBASE_SERVICE_ACCOUNT_KEY configuration:',
      err instanceof Error ? err.message : 'Parse failed'
    );
    return null;
  }
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

async function getGoogleAccessToken(creds: ServiceAccountCredentials): Promise<string> {
  const now = Date.now();
  if (
    cachedToken &&
    cachedToken.clientEmail === creds.client_email &&
    cachedToken.expiresAt > now + 60_000
  ) {
    return cachedToken.token;
  }

  const issuedAt = Math.floor(now / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: issuedAt,
      exp: issuedAt + 3600,
    })
  );

  const signingInput = `${header}.${claimSet}`;
  const signer = createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(creds.private_key));
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed: HTTP ${tokenRes.status}`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!tokenData.access_token) {
    throw new Error('Google OAuth response did not include access_token.');
  }

  cachedToken = {
    token: tokenData.access_token,
    expiresAt: now + (tokenData.expires_in ?? 3600) * 1000,
    clientEmail: creds.client_email,
  };

  return cachedToken.token;
}

function generateFirestoreId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = randomBytes(20);
  let id = '';
  for (let i = 0; i < 20; i += 1) {
    id += chars[bytes[i] % chars.length];
  }
  return id;
}

async function createInquiryViaServiceAccount(
  creds: ServiceAccountCredentials,
  data: InquiryInput
): Promise<string> {
  const accessToken = await getGoogleAccessToken(creds);
  const docId = generateFirestoreId();
  const docName = `projects/${creds.project_id}/databases/(default)/documents/inquiries/${docId}`;

  const commitUrl = `https://firestore.googleapis.com/v1/projects/${creds.project_id}/databases/(default)/documents:commit`;
  const response = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: docName,
            fields: {
              fullName: { stringValue: data.fullName },
              businessName: { stringValue: data.businessName },
              phone: { stringValue: data.phone },
              email: { stringValue: data.email },
              fragrances: {
                arrayValue: {
                  values: data.fragrances.map((f) => ({ stringValue: f })),
                },
              },
              quantity: { stringValue: data.quantity },
              message: { stringValue: data.message },
              status: { stringValue: 'New' },
              notes: { stringValue: '' },
              read: { booleanValue: false },
            },
          },
          updateTransforms: [
            {
              fieldPath: 'createdAt',
              setToServerValue: 'REQUEST_TIME',
            },
          ],
          currentDocument: { exists: false },
        },
      ],
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Firestore REST commit failed: HTTP ${response.status}`);
  }

  return docId;
}

/**
 * Persists a validated inquiry on the server.
 * - Uses FIREBASE_SERVICE_ACCOUNT_KEY via Firestore REST when configured
 *   (required if firestore.rules sets `allow create: if false` on /inquiries).
 * - Otherwise falls back to the Firebase Client SDK helper when Firebase is configured,
 *   or returns a demo indicator when Firebase is unconfigured.
 */
export async function createInquiryServerSide(
  data: InquiryInput
): Promise<{ id: string; demo: boolean }> {
  const creds = parseServiceAccount();
  if (creds) {
    const id = await createInquiryViaServiceAccount(creds, data);
    return { id, demo: false };
  }

  if (!isFirebaseConfigured) {
    const id = await submitInquiry(data);
    return { id, demo: true };
  }

  const id = await submitInquiry(data);
  return { id, demo: false };
}
