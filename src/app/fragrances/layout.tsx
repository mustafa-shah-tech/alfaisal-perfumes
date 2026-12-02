import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Curated Fragrance Collection',
  description:
    'Explore our private-label fragrance library across Woody, Floral, Oriental, Citrus, Musk, and Fresh families—formulated in high-concentration EDP and EDT.',
  alternates: { canonical: '/fragrances' },
  openGraph: {
    title: 'Curated Fragrance Collection | Alfaisal Perfumes',
    description:
      'Browse signature private-label fragrance formulations across Woody, Floral, Oriental, Citrus, and Musk profiles.',
    url: '/fragrances',
  },
};

export default function FragrancesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
