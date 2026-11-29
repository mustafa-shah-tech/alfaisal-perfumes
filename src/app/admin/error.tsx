'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { logger } from '@/lib/logger';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('Admin portal error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF7F2] text-[#1A1A1A] px-4 text-center">
      <div className="max-w-md bg-white rounded-3xl p-8 border border-[#E3DACB] shadow-sm space-y-5">
        <span className="font-serif text-4xl font-bold text-[#B08D57] block">
          ✦
        </span>
        <h2 className="font-serif text-2xl font-bold text-[#1A1A1A]">
          Admin Section Unavailable
        </h2>
        <div className="w-12 h-0.5 bg-[#B08D57] mx-auto" />
        <p className="text-xs sm:text-sm text-[#6B6459] leading-relaxed">
          An unexpected error occurred while loading this administration view. Please try again or return to the homepage.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#B08D57] hover:bg-[#8F6F3E] transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] border border-[#E3DACB] hover:bg-[#FAF7F2] transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
