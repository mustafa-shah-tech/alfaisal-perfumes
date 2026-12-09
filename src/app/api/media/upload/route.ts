import { createHash, createVerify, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
const MAX_BYTES = 3 * 1024 * 1024;
const CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const types = ['image/jpeg', 'image/png', 'image/webp'];
const reply = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });

async function authorized(request: Request): Promise<boolean> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const token = request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_.-]+)$/)?.[1];
  if (!project || !token || token.length > 16000) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return false;
    const now = Math.floor(Date.now() / 1000);
    if (claims.aud !== project || claims.iss !== 'https://securetoken.google.com/' + project ||
      typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128 ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      !Number.isFinite(claims.iat) || claims.iat > now ||
      !Number.isFinite(claims.auth_time) || claims.auth_time > now || claims.admin !== true) return false;
    const response = await fetch(CERT_URL, { next: { revalidate: 300 } });
    if (!response.ok) return false;
    const certs = await response.json() as Record<string, string>;
    if (!Object.hasOwn(certs, header.kid) || typeof certs[header.kid] !== 'string') return false;
    return createVerify('RSA-SHA256').update(parts[0] + '.' + parts[1]).verify(certs[header.kid], Buffer.from(parts[2], 'base64url'));
  } catch { return false; }
}

export async function POST(request: Request) {
  if (!await authorized(request)) return reply(403, 'Administrator access required.');
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !/^[a-zA-Z0-9_-]+$/.test(cloud) || !key || !secret || !preset) return reply(503, 'Upload unavailable.');
  const type = request.headers.get('content-type') || '';
  if (!types.includes(type)) return reply(415, 'Unsupported image format.');
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return reply(413, 'Image too large.');
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400, 'Missing image.');
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BYTES) { await reader.cancel(); return reply(413, 'Image too large.'); }
      chunks.push(value);
    }
    const bytes = Buffer.concat(chunks);
    const jpeg = bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const png = bytes.length > 8 && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp = bytes.length > 12 && bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
    if (!(type === 'image/jpeg' && jpeg || type === 'image/png' && png || type === 'image/webp' && webp)) return reply(415, 'Invalid image.');
    const params = { allowed_formats: 'jpg,jpeg,png,webp', overwrite: 'false', public_id: randomUUID(), timestamp: String(Math.floor(Date.now()/1000)), upload_preset: preset };
    const signature = createHash('sha256').update(Object.entries(params).map(([k,v]) => k + '=' + v).join('&') + secret).digest('hex');
    const data = new FormData();
    for (const [k,v] of Object.entries(params)) data.append(k,v);
    data.append('api_key',key);
    data.append('signature',signature);
    data.append('file',new Blob([new Uint8Array(bytes)],{type}), 'image.' + (jpeg ? 'jpg' : png ? 'png' : 'webp'));
    const result = await fetch('https://api.cloudinary.com/v1_1/' + cloud + '/image/upload', { method:'POST', body:data, signal:AbortSignal.timeout(25000) });
    if (!result.ok) return reply(502,'Image upload failed.');
    const uploaded = await result.json();
    const url = new URL(uploaded.secure_url);
    if (url.origin !== 'https://res.cloudinary.com' || !url.pathname.startsWith('/' + cloud + '/image/upload/')) return reply(502,'Invalid upload response.');
    return NextResponse.json({ url: url.href }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return reply(502,'Image upload failed.'); }
}
