'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { auth } from '@/lib/firebase';
import { isAllowedImageUrl } from '@/lib/media-url';

interface ImageUploadProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

export default function ImageUpload({
  label = 'Image',
  value,
  onChange,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || uploading) return;

    setError('');

    // Check size (3MB max)
    if (file.size === 0 || file.size >= 3 * 1024 * 1024) {
      setError('File size exceeds 3MB limit. Please choose a smaller image.');
      return;
    }

    // Check type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG and WebP images are accepted.');
      return;
    }

    try {
      setUploading(true);
      const user = auth.currentUser;
      if (!user) throw new Error('Please sign in again.');
      const token = await user.getIdToken();
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': file.type },
        body: file,
      });
      if (!response.ok) throw new Error('Image upload failed. Please retry or paste a Cloudinary URL.');
      const { url } = await response.json();
      if (typeof url !== 'string' || !isAllowedImageUrl(url)) throw new Error('Invalid upload response.');
      onChange(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image upload failed. Please retry.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#1A1A1A] uppercase tracking-wider">
        {label}
      </label>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

      {value ? (
        <div className="flex items-center gap-4 p-3 bg-[#FAF7F2] rounded-xl border border-[#E3DACB]">
          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-white border border-[#E3DACB] flex-shrink-0">
            <Image
              src={value}
              alt="Preview"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#6B6459] truncate font-mono">{value}</p>
            <p className="text-[11px] text-[#B08D57] mt-0.5">Image uploaded</p>
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            onClick={() => { if (!uploading) fileInputRef.current?.click(); }}
            className="border-2 border-dashed border-[#E3DACB] hover:border-[#B08D57] rounded-xl p-6 text-center cursor-pointer bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition-colors"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              className="hidden"
            />
            {uploading ? (
              <div className="space-y-2">
                <div className="w-8 h-8 mx-auto border-2 border-[#B08D57] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium text-[#6B6459]">
                  Uploading...
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <svg
                  className="w-8 h-8 mx-auto text-[#B08D57]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-xs font-semibold text-[#1A1A1A]">
                  Click to upload image
                </p>
                <p className="text-[10px] text-[#6B6459]">
                  PNG, JPG, WebP up to 3MB
                </p>
              </div>
            )}
          </div>

          {/* Or enter custom URL toggle */}
          <div>
            {!showUrlInput ? (
              <button
                type="button"
                onClick={() => setShowUrlInput(true)}
                className="text-[11px] text-[#B08D57] hover:underline font-medium"
              >
                + Or paste a Cloudinary image URL
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://res.cloudinary.com/..."
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#E3DACB] focus:outline-none focus:ring-1 focus:ring-[#B08D57]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!isAllowedImageUrl(customUrl.trim())) {
                      setError('Use a valid HTTPS Cloudinary or Firebase Storage image URL.');
                      return;
                    }
                    if (customUrl.trim()) {
                      setError('');
                      onChange(customUrl.trim());
                      setCustomUrl('');
                      setShowUrlInput(false);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#B08D57] text-white rounded-lg hover:bg-[#8F6F3E]"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(false)}
                  className="px-2 py-1.5 text-xs text-[#6B6459]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
