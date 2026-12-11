'use client';

import { useState, useRef, useEffect, useId } from 'react';
import Image from 'next/image';
import { collection, getDocsFromServer, query, orderBy, limit } from 'firebase/firestore';
import { auth } from '@/lib/atelier-auth';
import { db } from '@/lib/firebase';
import { isAllowedImageUrl } from '@/lib/media-url';

interface ImageUploadProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

const MAX_UPLOAD = 3 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

async function prepareImage(file: File): Promise<Blob> {
  if (!TYPES.includes(file.type) || !file.size || file.size > 20 * 1024 * 1024) {
    throw new Error('Choose a JPG, PNG or WebP image up to 20 MB.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40_000_000) throw new Error('Image dimensions are too large.');
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= MAX_UPLOAD) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image preparation unavailable.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.9, 0.8, 0.65, 0.5]) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
      if (blob && TYPES.includes(blob.type) && blob.size <= MAX_UPLOAD) return blob;
    }
    throw new Error('Image is still too large. Choose a smaller image.');
  } finally { bitmap.close(); }
}

export default function ImageUpload({ label = 'Image', value, onChange, folder }: ImageUploadProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  const xhr = useRef<XMLHttpRequest | null>(null);
  const [pending, setPending] = useState<Blob | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [showUrl, setShowUrl] = useState(false);
  const [library, setLibrary] = useState<{url: string; name: string}[] | null>(null);
  const [libraryLoading, setLibraryLoading] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const url = URL.createObjectURL(pending);
    let active = true;
    queueMicrotask(() => { if (active) setPreview(url); });
    return () => { active = false; URL.revokeObjectURL(url); };
  }, [pending]);
  useEffect(() => () => xhr.current?.abort(), []);

  async function select(file?: File) {
    if (!file || lock.current) return;
    lock.current = true; setBusy(true); setError(''); setPending(null); setPreview('');
    try { setPending(await prepareImage(file)); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to prepare image.'); }
    finally { lock.current = false; setBusy(false); if (input.current) input.current.value = ''; }
  }

  async function upload() {
    if (!pending || lock.current) return;
    lock.current = true; setBusy(true); setError(''); setProgress(0);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Please sign in again.');
      const token = await user.getIdToken();
      const url = await new Promise<string>((resolve, reject) => {
        const request = new XMLHttpRequest();
        xhr.current = request;
        request.open('POST', '/api/media/upload');
        request.timeout = 60000;
        request.setRequestHeader('Authorization', 'Bearer ' + token);
        request.setRequestHeader('Content-Type', pending.type);
        request.upload.onprogress = e => { if (e.lengthComputable) setProgress(Math.round(e.loaded / e.total * 100)); };
        request.onload = () => {
          try {
            const result = JSON.parse(request.responseText);
            if (request.status < 200 || request.status >= 300 || typeof result.url !== 'string' || !isAllowedImageUrl(result.url)) throw new Error();
            resolve(result.url);
          } catch { reject(new Error('Upload failed. Retry or paste a Cloudinary URL.')); }
        };
        request.onerror = request.ontimeout = request.onabort = () => reject(new Error('Upload interrupted. Please retry.'));
        request.send(pending);
      });
      onChange(url); setPending(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Upload failed.'); }
    finally { xhr.current = null; lock.current = false; setBusy(false); setProgress(null); }
  }

  async function openLibrary() {
    setLibraryLoading(true); setError('');
    try {
      const snapshot = await getDocsFromServer(query(collection(db, 'mediaAssets'), orderBy('createdAt', 'desc'), limit(50)));
      setLibrary(snapshot.docs.flatMap(d => {
        const item = d.data();
        return typeof item.url === 'string' && isAllowedImageUrl(item.url) && typeof item.name === 'string' ? [{url: item.url, name: item.name}] : [];
      }));
    } catch { setError('Media library unavailable. You can still upload or paste an image URL.'); }
    finally { setLibraryLoading(false); }
  }
  const button = 'rounded-lg border border-[#E3DACB] px-3 py-2 text-xs font-semibold disabled:opacity-50';
  return <div className="space-y-3">
    <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider">{label}</label>
    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    {value && <div className="flex items-center gap-3 rounded-xl border border-[#E3DACB] p-3">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg"><Image src={value} alt="Current image" fill sizes="64px" className="object-cover" /></div>
      <p className="min-w-0 flex-1 truncate text-xs">{value}</p>
      <button type="button" className={button} disabled={busy} onClick={() => onChange('')}>Remove</button>
    </div>}
    <input id={id} ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e => void select(e.target.files?.[0])} />
    <button type="button" disabled={busy} onClick={() => input.current?.click()} className="w-full rounded-xl border-2 border-dashed border-[#E3DACB] p-4 text-sm disabled:opacity-50">{value ? 'Choose replacement image' : 'Choose image'}<span className="block text-xs opacity-70">JPG, PNG, WebP · up to 20 MB before compression</span></button>
    {pending && <div className="space-y-2 rounded-xl border border-[#E3DACB] p-3">
      {preview && <div className="relative h-48 w-full"><Image src={preview} alt="Selected image preview" fill sizes="(max-width: 640px) 90vw, 480px" unoptimized className="object-contain" /></div>}
      <p className="text-xs">Prepared size: {(pending.size / 1024 / 1024).toFixed(2)} MB</p>
      {progress !== null && <div role="status" className="space-y-1"><progress className="w-full" max={100} value={progress} /><p className="text-xs">{progress === 100 ? 'Processing on server…' : 'Uploading ' + progress + '%'}</p></div>}
      <div className="flex gap-2"><button type="button" disabled={busy} className={button + ' bg-[#B08D57] text-white'} onClick={() => void upload()}>Upload image</button><button type="button" disabled={busy} className={button} onClick={() => setPending(null)}>Cancel</button></div>
    </div>}
    {busy && progress === null && <p role="status" className="text-xs">Preparing image…</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} disabled={busy} onClick={() => setShowUrl(v => !v)}>Paste image URL</button>
      {folder !== 'media_library' && <button type="button" className={button} disabled={busy || libraryLoading} onClick={() => library !== null ? setLibrary(null) : void openLibrary()}>{libraryLoading ? 'Loading…' : library !== null ? 'Close library' : 'Choose from media library'}</button>}
    </div>
    {showUrl && <div className="flex flex-wrap gap-2"><input aria-label="Image URL" type="url" value={customUrl} onChange={e => setCustomUrl(e.target.value)} className="min-w-0 flex-1 rounded-lg border p-2 text-xs" /><button type="button" disabled={busy} className={button} onClick={() => { if (!isAllowedImageUrl(customUrl.trim())) { setError('Use a valid HTTPS Cloudinary or Firebase Storage URL.'); return; } onChange(customUrl.trim()); setCustomUrl(''); setShowUrl(false); setPending(null); setError(''); }}>Apply</button></div>}
    {library !== null && <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{library.length === 0 && <p className="text-xs">No saved images.</p>}{library.map(item => <button key={item.url} type="button" disabled={busy} className={button} onClick={() => { onChange(item.url); setPending(null); setLibrary(null); setError(''); }}><div className="relative h-20"><Image src={item.url} alt={item.name} fill sizes="120px" className="object-contain" /></div><span className="block truncate">{item.name}</span></button>)}</div>}
  </div>;
}
