import Image from 'next/image';
import type { SiteSettings } from '@/types';

type BrandSignatureProps = {
  settings?: Pick<SiteSettings, 'businessName' | 'logo'>;
  tone?: 'light' | 'dark';
};

export default function BrandSignature({ settings, tone = 'light' }: BrandSignatureProps) {
  const logo = settings?.logo;
  const name = settings?.businessName || 'Al-Faisal Perfumes';
  if (logo?.type === 'image' && logo.imageUrl) {
    return (
      <span className="relative block h-10 w-36 max-w-full">
        <Image
          src={logo.imageUrl}
          alt={name}
          fill
          sizes="144px"
          className={`object-contain object-left ${tone === 'dark' ? 'brightness-0 invert' : ''}`}
        />
      </span>
    );
  }

  const mark = tone === 'dark' ? 'monogram-dark-surface' : 'monogram-light-surface';
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <Image src={`/brand/logos/${mark}.svg`} alt="" width={35} height={39} className="shrink-0" />
      <span className="min-w-0 leading-none">
        <span className="block truncate font-serif text-xl font-bold tracking-[.12em]">
          {logo?.text?.trim() || 'AL-FAISAL'}
        </span>
        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.24em] text-[var(--color-accent-ink)]">
          Perfumes
        </span>
      </span>
    </span>
  );
}
