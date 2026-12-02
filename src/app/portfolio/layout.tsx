import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Client Portfolio — Brands We’ve Built',
  description:
    'Discover private-label fragrance brands crafted by Alfaisal Perfumes for boutiques, fashion houses, salons, and entrepreneurs across Pakistan.',
  alternates: { canonical: '/portfolio' },
  openGraph: {
    title: 'Client Portfolio — Brands We’ve Built | Alfaisal Perfumes',
    description:
      'Private-label perfume case studies built for boutiques, bridal couture houses, and grooming brands.',
    url: '/portfolio',
  },
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
