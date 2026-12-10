import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Terms of Service | Alfaisal Perfumes",
  description: "Read the terms of service for Alfaisal Perfumes.",
  alternates: { canonical: '/terms' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/terms', alt: 'Alfaisal Perfumes — terms' }] },
  openGraph: {
    title: "Terms of Service | Alfaisal Perfumes",
    description: "Read the terms of service for Alfaisal Perfumes.",
    url: '/terms',
    type: 'website',
    images: [{ url: '/share/terms', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
