'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from '@/lib/firebase';
import { safeHttpUrl, safeImageUrl } from '@/lib/validation';

const ALLOWED_UPLOAD_FOLDERS = [
  'fragrances',
  'hero',
  'media_library',
  'packaging',
  'portfolio',
  'seo',
  'logos',
  'uploads',
] as const;

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function detectImageSignature(
  bytes: Uint8Array
): { mime: string; ext: string } | null {
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: 'image/gif', ext: 'gif' };
  }

  return null;
}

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
  folder = 'uploads',
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');

    const safeFolder = ALLOWED_UPLOAD_FOLDERS.includes(
      folder as (typeof ALLOWED_UPLOAD_FOLDERS)[number]
    )
      ? folder
      : null;
    if (!safeFolder) {
      setError('Invalid upload destination folder.');
      return;
    }

    // Align size check with storage.rules (> 0 and < 5MB)
    if (file.size <= 0 || file.size >= MAX_FILE_SIZE_BYTES) {
      setError('Image must be non-empty and under 5MB.');
      return;
    }

    // Reject disallowed MIME types (e.g. SVG) early when browser supplies one
    const declaredMime = file.type.toLowerCase();
    if (declaredMime && !ALLOWED_IMAGE_TYPES.has(declaredMime)) {
      setError('Only JPG, PNG, WebP, or GIF images are accepted.');
      return;
    }

    try {
      const headerBytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const detected = detectImageSignature(headerBytes);
      if (!detected) {
        setError('Invalid or unsupported image file signature. Only JPG, PNG, WebP, and GIF files are allowed.');
        return;
      }

      if (declaredMime && declaredMime !== detected.mime) {
        setError('File extension or MIME type does not match the image contents.');
        return;
      }

      if (!isFirebaseConfigured || !auth?.currentUser) {
        setError('Admin Firebase authentication is required to upload images.');
        return;
      }

      setUploading(true);

      const idToken = await auth.currentUser.getIdToken();
      const guardRes = await fetch('/api/admin/upload-guard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          folder: safeFolder,
          fileSize: file.size,
          mimeType: detected.mime,
        }),
      });

      if (!guardRes.ok) {
        const guardData = (await guardRes.json().catch(() => ({}))) as { error?: string };
        setError(guardData.error || 'Upload was blocked by server security checks.');
        setUploading(false);
        return;
      }

      const filename = `${safeFolder}/${crypto.randomUUID()}.${detected.ext}`;
      const storageRef = ref(storage, filename);
      const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: detected.mime,
      });

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const prog = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(Math.round(prog));
        },
        (err) => {
          console.error('Storage upload error:', err);
          setError('Failed to upload image to storage. Please verify your admin session and try again.');
          setUploading(false);
          setProgress(0);
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            onChange(downloadUrl);
          } catch (urlErr) {
            console.error('Failed to retrieve download URL:', urlErr);
            setError('Upload succeeded, but retrieving the image URL failed.');
          } finally {
            setUploading(false);
            setProgress(0);
          }
        }
      );
    } catch (err: unknown) {
      console.error('Image upload error:', err);
      setError('Unable to upload the selected image. Please try again.');
      setUploading(false);
      setProgress(0);
    }
  };

  const safePreviewUrl = safeImageUrl(value);
  const isUnoptimizedPreview =
    safePreviewUrl !== null &&
    !safePreviewUrl.startsWith('/') &&
    !safePreviewUrl.includes('firebasestorage.googleapis.com');

  const handleApplyExternalUrl = () => {
    const trimmed = customUrl.trim();
    if (!trimmed) {
      setError('Please enter an image URL.');
      return;
    }

    const validatedUrl = safeHttpUrl(trimmed);
    if (!validatedUrl) {
      setError('Please enter a valid HTTPS image URL (javascript:, data:, and HTTP URLs are not allowed).');
      return;
    }

    setError('');
    onChange(validatedUrl);
    setCustomUrl('');
    setShowUrlInput(false);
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
            {safePreviewUrl ? (
              <Image
                src={safePreviewUrl}
                alt="Preview"
                fill
                unoptimized={isUnoptimizedPreview}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-red-600 font-semibold">
                Invalid
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#6B6459] truncate font-mono">{value}</p>
            <p className="text-[11px] text-[#B08D57] mt-0.5">Image uploaded</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError('');
              onChange('');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#E3DACB] hover:border-[#B08D57] rounded-xl p-6 text-center cursor-pointer bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition-colors"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
            />
            {uploading ? (
              <div className="space-y-2">
                <div className="w-8 h-8 mx-auto border-2 border-[#B08D57] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium text-[#6B6459]">
                  Uploading... {progress}%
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
                  JPG, PNG, WebP, GIF up to 5MB
                </p>
              </div>
            )}
          </div>

          {/* Or enter custom URL toggle */}
          <div>
            {!showUrlInput ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setShowUrlInput(true);
                }}
                className="text-[11px] text-[#B08D57] hover:underline font-medium"
              >
                + Or paste an external image URL
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#E3DACB] focus:outline-none focus:ring-1 focus:ring-[#B08D57]"
                />
                <button
                  type="button"
                  onClick={handleApplyExternalUrl}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#B08D57] text-white rounded-lg hover:bg-[#8F6F3E]"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setShowUrlInput(false);
                  }}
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
