'use client';

import Image from 'next/image';
import type { FragranceDisplay } from '@/types';
import { placeholderImage } from '@/lib/utils';

interface FragranceCardProps<T extends FragranceDisplay> {
  fragrance: T;
  onClick?: (fragrance: T) => void;
  showDescription?: boolean;
}

export default function FragranceCard<T extends FragranceDisplay>({ fragrance, onClick, showDescription = false }: FragranceCardProps<T>) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(fragrance)}
      className="group relative flex h-full w-full flex-col overflow-hidden brand-card border border-[var(--color-borders)] bg-white text-left transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-accent)]/50"
      aria-label={`View details for ${fragrance.name}`}
    >
      {/* Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-surface)]">
        <Image
          src={fragrance.imageUrl || placeholderImage(400, 530, fragrance.name, 'bottle')}
          alt={fragrance.name}
          fill
          sizes="(max-width: 479px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
        {/* Gender tag */}
        <span className="absolute top-3 right-3 rounded-md bg-[var(--color-dark-bg)]/85 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-white backdrop-blur-sm">
          {fragrance.gender}
        </span>
      </div>

      {/* Content */}
      <div className="flex w-full flex-1 flex-col gap-2 p-4 sm:p-5">
        <h3 className="font-serif text-xl font-medium text-[var(--color-primary-text)] group-hover:text-[var(--color-accent-ink)] transition-colors duration-150">
          {fragrance.name}
        </h3>

        {/* Family badge */}
        <span className="inline-flex w-fit rounded-md border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-accent-ink)]">
          {fragrance.family}
        </span>

        {showDescription && fragrance.description && (
          <p className="line-clamp-3 text-xs leading-relaxed text-[var(--color-secondary-text)]">{fragrance.description}</p>
        )}

        {/* Top notes preview */}
        {fragrance.notesTop && (
          <p className="mt-0.5 text-xs text-[var(--color-secondary-text)] line-clamp-2">
            <span className="font-medium text-[var(--color-primary-text)]">Top notes:</span> {fragrance.notesTop}
          </p>
        )}
        <span aria-hidden="true" className="mt-auto pt-3 text-xs font-semibold text-[var(--color-accent-ink)]">Explore fragrance <span className="ml-1">→</span></span>
      </div>
    </button>
  );
}
