'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ref, deleteObject } from 'firebase/storage';
import ImageUpload from '@/components/admin/ImageUpload';
import { isFirebaseConfigured, storage } from '@/lib/firebase';
import { safeImageUrl } from '@/lib/validation';

interface MediaItem {
  id: string;
  url: string;
  name: string;
  uploadedAt: string;
}

function extractFilenameFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(
      rawUrl,
      typeof window !== 'undefined' ? window.location.origin : 'https://localhost'
    );
    const lastSegment = decodeURIComponent(parsed.pathname.split('/').pop() || '');
    const fileName = lastSegment.split('/').pop()?.trim();
    return fileName || 'uploaded-image';
  } catch {
    return 'uploaded-image';
  }
}

function isFirebaseStorageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'gs:' ||
      (parsed.protocol === 'https:' &&
        (parsed.hostname === 'firebasestorage.googleapis.com' ||
          parsed.hostname.endsWith('.firebasestorage.app')))
    );
  } catch {
    return false;
  }
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([
    {
      id: 'm-1',
      url: '/images/alfaisal-perfume-bg.jpeg',
      name: 'alfaisal-perfume-bg.jpeg',
      uploadedAt: 'System Asset',
    },
  ]);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const showToast = (message: string, isError = false, durationMs = 3000) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), durationMs);
  };

  const handleAddMedia = (newUrl: string) => {
    if (!newUrl) return;
    const newItem: MediaItem = {
      id: Date.now().toString(),
      url: newUrl,
      name: extractFilenameFromUrl(newUrl),
      uploadedAt: 'Just now',
    };
    setItems((prev) => [newItem, ...prev]);
    showToast('Image registered in media library!');
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    showToast('URL copied to clipboard!', false, 2500);
  };

  const handleDelete = async (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;

    if (isFirebaseConfigured && storage && isFirebaseStorageUrl(target.url)) {
      try {
        await deleteObject(ref(storage, target.url));
      } catch (err: unknown) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        if (code !== 'storage/object-not-found') {
          console.error('Failed to delete image from Firebase Storage:', err);
          showToast('Failed to delete image from Firebase Storage.', true, 3500);
          return;
        }
      }
    }

    setItems((prev) => prev.filter((i) => i.id !== id));
    showToast('Item removed from media list.', false, 2500);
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

      {toast && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold animate-fadeIn ${
            toast.isError
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-green-50 border-green-200 text-green-800'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Upload Zone Card */}
      <div className="bg-white rounded-3xl p-8 border border-[#E3DACB] shadow-sm space-y-4">
        <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">
          Upload New Image
        </h3>
        <ImageUpload
          label="Select or Drag Image to Upload"
          value=""
          onChange={handleAddMedia}
          folder="media_library"
        />
      </div>

      {/* Media Grid */}
      <div className="bg-white rounded-3xl p-8 border border-[#E3DACB] shadow-sm space-y-6">
        <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">
          Saved Assets ({items.length})
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {items.map((item) => {
            const safePreviewUrl = safeImageUrl(item.url);
            const isUnoptimized =
              safePreviewUrl !== null &&
              !safePreviewUrl.startsWith('/') &&
              !safePreviewUrl.includes('firebasestorage.googleapis.com');

            return (
              <div
                key={item.id}
                className="bg-[#FAF7F2] rounded-2xl border border-[#E3DACB] overflow-hidden group flex flex-col justify-between"
              >
                <div className="relative aspect-square bg-[#EFE8DC]">
                  {safePreviewUrl ? (
                    <Image
                      src={safePreviewUrl}
                      alt={item.name}
                      fill
                      unoptimized={isUnoptimized}
                      className="object-cover"
                    />
                  ) : null}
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
                      onClick={() => handleDelete(item.id)}
                      className="text-[11px] font-semibold text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
