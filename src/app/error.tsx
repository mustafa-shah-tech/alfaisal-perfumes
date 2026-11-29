'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { logger } from '@/lib/logger';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('Application error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF7F2] text-[#1A1A1A] px-4 text-center">
      <div className="max-w-md space-y-6">
        <span className="font-serif text-5xl sm:text-6xl font-bold text-[#B08D57] block">
          ✦
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold">
          Something Went Wrong
        </h1>
        <div className="w-12 h-0.5 bg-[#B08D57] mx-auto" />
        <p className="text-sm text-[#6B6459] leading-relaxed">
          We encountered an unexpected issue while loading this page. Please try again or return to the homepage.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#B08D57] hover:bg-[#8F6F3E] transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] border border-[#E3DACB] hover:bg-white transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
