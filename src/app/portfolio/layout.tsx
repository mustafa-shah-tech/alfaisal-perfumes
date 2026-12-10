import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Private Label Perfume Portfolio | Alfaisal Perfumes",
  description: "Explore perfume brand concepts and packaging inspiration from Alfaisal Perfumes.",
  alternates: { canonical: '/portfolio' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/portfolio', alt: 'Alfaisal Perfumes — portfolio' }] },
  openGraph: {
    title: "Private Label Perfume Portfolio | Alfaisal Perfumes",
    description: "Explore perfume brand concepts and packaging inspiration from Alfaisal Perfumes.",
    url: '/portfolio',
    type: 'website',
    images: [{ url: '/share/portfolio', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
