'use client';

import Link from 'next/link';
import BrandSignature from '@/components/layout/BrandSignature';
import Button from '@/components/ui/Button';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="brand-texture grid min-h-screen place-items-center bg-background px-4 text-center">
      <div className="max-w-md space-y-6">
        <BrandSignature />
        <h1 className="brand-page-title font-serif">This page couldn’t load</h1>
        <p className="text-sm leading-relaxed text-secondary-text">Try again, or return to the homepage.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className="rounded-brand-control px-4 py-2.5 text-sm font-semibold text-[var(--color-accent-ink)] hover:underline">
            Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
