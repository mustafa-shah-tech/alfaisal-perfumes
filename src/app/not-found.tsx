import Link from 'next/link';
import BrandSignature from '@/components/layout/BrandSignature';

export default function NotFound() {
  return (
    <main className="brand-texture min-h-screen flex flex-col items-center justify-center bg-background text-primary-text px-4 text-center">
      <div className="max-w-md space-y-6">
        <BrandSignature />
        <h1 className="brand-page-title font-serif">
          Page Not Found
        </h1>
        <span className="brand-divider mx-auto" aria-hidden="true" />
        <p className="text-sm text-[var(--color-secondary-text)] leading-relaxed">
          The page or fragrance reference you requested could not be located. Explore our private-label services or return to the main homepage.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider brand-action transition-colors"
          >
            Return to Homepage
          </Link>
          <Link
            href="/fragrances"
            className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-text)] border border-[var(--color-borders)] hover:bg-white transition-colors"
          >
            Fragrance Library
          </Link>
        </div>
      </div>
    </main>
  );
}
