import Link from 'next/link';
import PublicLayout from '@/components/layout/PublicLayout';

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="min-h-[65vh] flex flex-col items-center justify-center bg-[var(--color-background)] text-[var(--color-primary-text)] px-4 py-16 text-center">
        <div className="max-w-md space-y-6">
          <span className="font-serif text-7xl sm:text-8xl font-normal text-[var(--color-accent)] block">
            404
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium">
            Page Not Found
          </h1>
          <p className="text-sm text-[var(--color-secondary-text)] leading-relaxed">
            The page or fragrance reference you requested could not be located. Explore our private-label services or return to the main homepage.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-3 rounded-lg text-xs font-medium uppercase tracking-wider text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-dark)] transition-colors"
            >
              Return to Homepage
            </Link>
            <Link
              href="/fragrances"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-3 rounded-lg text-xs font-medium uppercase tracking-wider text-[var(--color-primary-text)] border border-[var(--color-borders)] hover:bg-white transition-colors"
            >
              Fragrance Library
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
