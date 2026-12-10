import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Custom Perfume Bottles and Packaging | Alfaisal Perfumes",
  description: "Explore bottle and packaging options for your private-label perfume collection.",
  alternates: { canonical: '/packaging' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/packaging', alt: 'Alfaisal Perfumes — packaging' }] },
  openGraph: {
    title: "Custom Perfume Bottles and Packaging | Alfaisal Perfumes",
    description: "Explore bottle and packaging options for your private-label perfume collection.",
    url: '/packaging',
    type: 'website',
    images: [{ url: '/share/packaging', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
