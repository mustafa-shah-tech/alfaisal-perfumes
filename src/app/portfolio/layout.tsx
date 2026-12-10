import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Private Label Perfume Portfolio | Alfaisal Perfumes",
  description: "Explore perfume brand concepts and packaging inspiration from Alfaisal Perfumes.",
  alternates: { canonical: '/portfolio' },
  openGraph: {
    title: "Private Label Perfume Portfolio | Alfaisal Perfumes",
    description: "Explore perfume brand concepts and packaging inspiration from Alfaisal Perfumes.",
    url: '/portfolio',
    type: 'website',
    images: [{ url: '/brand/social/open-graph.png', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
