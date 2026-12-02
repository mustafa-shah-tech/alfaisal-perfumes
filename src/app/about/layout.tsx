import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Alfaisal Perfumes — Craft & Heritage',
  description:
    'Based in Malakand, KPK, Pakistan, Alfaisal Perfumes pairs Eastern olfactory heritage with modern private-label fragrance manufacturing standards.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Alfaisal Perfumes — Craft & Heritage',
    description:
      'Learn about our Malakand, KPK workshop, fragrance quality standards, and turnkey support for emerging perfume brands.',
    url: '/about',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
