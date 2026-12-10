import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Fragrance Library for Private Label Perfumes | Alfaisal Perfumes",
  description: "Explore fragrance options for your custom perfume collection and discuss your preferred scent direction with Alfaisal Perfumes.",
  alternates: { canonical: '/fragrances' },
  openGraph: {
    title: "Fragrance Library for Private Label Perfumes | Alfaisal Perfumes",
    description: "Explore fragrance options for your custom perfume collection and discuss your preferred scent direction with Alfaisal Perfumes.",
    url: '/fragrances',
    type: 'website',
    images: [{ url: '/brand/social/open-graph.png', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
