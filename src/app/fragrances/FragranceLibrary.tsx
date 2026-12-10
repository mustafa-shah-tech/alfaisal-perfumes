'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import FragranceCard from '@/components/fragrances/FragranceCard';
import FragranceModal from '@/components/fragrances/FragranceModal';
import { FRAGRANCE_FAMILIES, FRAGRANCE_GENDERS } from '@/lib/constants';
import type { FragranceDisplay } from '@/types';

export default function FragranceLibrary({ fragrances, whatsappNumber }: { fragrances: FragranceDisplay[]; whatsappNumber: string }) {
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [selectedFamily, setSelectedFamily] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalFragrance, setActiveModalFragrance] = useState<FragranceDisplay | null>(null);

  // Filtered fragrances
  const filteredFragrances = useMemo(() => {
    return fragrances.filter((frag) => {
      // Gender filter
      if (selectedGender !== 'All' && frag.gender !== selectedGender) {
        return false;
      }
      // Family filter
      if (selectedFamily !== 'All' && frag.family !== selectedFamily) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesName = frag.name.toLowerCase().includes(query);
        const matchesDesc = frag.description.toLowerCase().includes(query);
        const matchesNotes =
          (frag.notesTop && frag.notesTop.toLowerCase().includes(query)) ||
          (frag.notesHeart && frag.notesHeart.toLowerCase().includes(query)) ||
          (frag.notesBase && frag.notesBase.toLowerCase().includes(query));
        if (!matchesName && !matchesDesc && !matchesNotes) {
          return false;
        }
      }
      return true;
    });
  }, [fragrances, selectedGender, selectedFamily, searchQuery]);

  return (
    <>
      {/* Filter & Search Bar */}
      <div className="bg-[var(--color-surface)]/70 backdrop-blur-sm rounded-2xl border border-[var(--color-borders)] p-4 sm:p-6 mb-10 sm:mb-12 space-y-5 sm:space-y-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Gender Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-white/70 rounded-full border border-[var(--color-borders)] w-fit max-w-full self-center md:self-auto overflow-x-auto">
            {['All', ...FRAGRANCE_GENDERS].map((gender) => (
              <button
                key={gender}
                type="button"
                onClick={() => setSelectedGender(gender)}
                className={`px-3.5 sm:px-4 min-h-[36px] text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${
                  selectedGender === gender
                    ? 'brand-action shadow-sm'
                    : 'text-[var(--color-secondary-text)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {gender}
              </button>
            ))}
          </div>

          {/* Fragrance Family Dropdown & Search Input */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Family Dropdown */}
            <div className="w-full sm:w-auto">
              <select
                value={selectedFamily}
                onChange={(e) => setSelectedFamily(e.target.value)}
                className="w-full sm:w-48 px-3.5 py-2 text-xs font-medium bg-white rounded-lg border border-[var(--color-borders)] text-[var(--color-primary-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                aria-label="Filter by fragrance family"
              >
                <option value="All">All Fragrance Families</option>
                {FRAGRANCE_FAMILIES.map((family) => (
                  <option key={family} value={family}>
                    {family}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search notes, names..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white rounded-lg border border-[var(--color-borders)] text-[var(--color-primary-text)] placeholder-[var(--color-secondary-text)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
              />
              <svg
                className="w-4 h-4 absolute left-3 top-2.5 text-[var(--color-secondary-text)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-xs text-[var(--color-secondary-text)] hover:text-[var(--color-primary-text)]"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick family chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-borders)]/60">
          <span className="text-[11px] font-semibold text-[var(--color-secondary-text)] mr-1">
            Popular Families:
          </span>
          {['Floral', 'Woody', 'Oriental', 'Fresh', 'Citrus', 'Musk'].map((fam) => (
            <button
              key={fam}
              onClick={() => setSelectedFamily(selectedFamily === fam ? 'All' : fam)}
              className={`text-[11px] px-2.5 py-1 rounded-md transition-colors ${
                selectedFamily === fam
                  ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent-ink)] font-semibold border border-[var(--color-accent)]/40'
                  : 'bg-white/60 text-[var(--color-secondary-text)] hover:bg-white border border-[var(--color-borders)]'
              }`}
            >
              {fam}
            </button>
          ))}
          {(selectedFamily !== 'All' || selectedGender !== 'All' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedGender('All');
                setSelectedFamily('All');
                setSearchQuery('');
              }}
              className="text-[11px] font-semibold text-[var(--color-accent-ink)] hover:underline ml-auto"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* Fragrance Grid */}
      {filteredFragrances.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
          {filteredFragrances.map((fragrance) => (
            <FragranceCard
              key={fragrance.id}
              fragrance={fragrance}
              onClick={setActiveModalFragrance}
              showDescription
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white/60 rounded-3xl border border-[var(--color-borders)]">
          <Image src="/brand/logos/monogram-light-surface.svg" alt="" width={36} height={40} className="mx-auto mb-4" />
          <h3 className="font-serif text-xl font-semibold text-[var(--color-primary-text)]">
            No fragrances match your filters
          </h3>
          <p className="mt-2 text-sm text-[var(--color-secondary-text)] max-w-md mx-auto">
            Try adjusting your gender, fragrance family, or keyword search to explore other formulations in our library.
          </p>
          <button
            onClick={() => {
              setSelectedGender('All');
              setSelectedFamily('All');
              setSearchQuery('');
            }}
            className="mt-6 px-5 py-2 text-xs font-semibold uppercase tracking-wider rounded-full brand-action transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Modal */}
      <FragranceModal
        fragrance={activeModalFragrance}
        whatsappNumber={whatsappNumber}
        onClose={() => setActiveModalFragrance(null)}
      />
    </>
  );
}
