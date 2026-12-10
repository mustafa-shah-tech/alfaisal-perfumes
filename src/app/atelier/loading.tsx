import Image from 'next/image';

export default function AtelierLoading() {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background">
      <Image src="/brand/logos/monogram-light-surface.svg" width={57} height={64} alt="" />
      <span className="text-sm font-medium text-secondary-text">Loading…</span>
      <span aria-hidden="true" className="size-5 rounded-full border-2 border-borders border-t-[var(--color-accent-ink)] motion-safe:animate-spin" />
    </div>
  );
}
