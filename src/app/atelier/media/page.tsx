'use client';

import { useEffect, useRef, useState } from 'react';
import { collection, doc, getDocsFromServer, orderBy, query, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { isAllowedImageUrl } from '@/lib/media-url';
import Image from 'next/image';
import ImageUpload from '@/components/admin/ImageUpload';

interface MediaItem {
  id: string;
  url: string;
  name: string;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [pendingUrl, setPendingUrl] = useState('');
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    getDocsFromServer(query(collection(db, 'mediaAssets'), orderBy('createdAt', 'desc')))
      .then(snapshot => {
        if (!active) return;
        setItems(snapshot.docs.flatMap(d => {
          const value = d.data();
          return typeof value.url === 'string' && isAllowedImageUrl(value.url) && typeof value.name === 'string'
            ? [{ id: d.id, url: value.url, name: value.name }] : [];
        }));
      })
      .catch(() => { if (active) setError('Unable to load saved media. Refresh to retry.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleAddMedia = async (newUrl: string) => {
    if (!newUrl || !isAllowedImageUrl(newUrl) || lock.current) return;
    lock.current = true;
    setPendingUrl(newUrl);
    setBusy(true); setError(''); setToast('');
    try {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(newUrl));
      const id = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
      const name = decodeURIComponent(new URL(newUrl).pathname.split('/').pop() || 'Image').slice(0, 200);
      await setDoc(doc(db, 'mediaAssets', id), { url: newUrl, name, createdAt: serverTimestamp() });
      setItems(prev => [{ id, url: newUrl, name }, ...prev.filter(i => i.id !== id)]);
      setPendingUrl('');
      setToast('Image saved in media library.');
    } catch {
      setError('Image could not be registered. The uploaded URL is retained below; retry saving it.');
    } finally { lock.current = false; setBusy(false); }
  };

  const handleCopy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); setToast('URL copied to clipboard.'); }
    catch { setError('Unable to copy the link.'); }
  };

  const handleDelete = async (id: string) => {
    if (lock.current || !window.confirm('Remove this library entry? The original hosted image will not be deleted.')) return;
    lock.current = true; setBusy(true); setError(''); setToast('');
    try {
      await deleteDoc(doc(db, 'mediaAssets', id));
      setItems(prev => prev.filter(i => i.id !== id));
      setToast('Library entry removed. Hosted image retained.');
    } catch { setError('Unable to remove library entry.'); }
    finally { lock.current = false; setBusy(false); }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#1A1A1A]">
          Media Asset Library
        </h2>
        <p className="text-xs text-[#6B6459]">
          Upload product photography, packaging graphics, and brand badges.
        </p>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {toast && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-xs font-semibold text-green-800 animate-fadeIn">
          {toast}
        </div>
      )}

      {/* Upload Zone Card */}
      <div className="bg-white rounded-3xl p-8 border border-[#E3DACB] shadow-sm space-y-4">
        <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">
          Upload New Image
        </h3>
        {pendingUrl ? <div className="space-y-2"><p className="break-all text-xs select-all">{pendingUrl}</p><button type="button" disabled={busy} onClick={() => void handleAddMedia(pendingUrl)} className="underline text-sm">Retry saving image</button></div> : <ImageUpload
          label="Select Image to Upload"
          value=""
          onChange={handleAddMedia}
          folder="media_library"
        />}
      </div>

      {/* Media Grid */}
      <div className="bg-white rounded-3xl p-8 border border-[#E3DACB] shadow-sm space-y-6">
        <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">
          Saved Assets ({items.length})
        </h3>

        {loading && <p role="status">Loading media...</p>}
        {!loading && items.length === 0 && !error && <p className="text-sm">No saved assets yet.</p>}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-[#FAF7F2] rounded-2xl border border-[#E3DACB] overflow-hidden group flex flex-col justify-between"
            >
              <div className="relative aspect-square bg-[#EFE8DC]">
                <Image
                  src={item.url}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
                  className="object-cover"
                />
              </div>

              <div className="p-3 text-xs space-y-2">
                <p className="font-semibold text-[#1A1A1A] truncate">{item.name}</p>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E3DACB]">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.url)}
                    className="text-[11px] font-semibold text-[#B08D57] hover:underline"
                  >
                    Copy Link
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete(item.id)}
                    className="text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    Remove entry
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
