import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Request a Private Label Perfume Quote | Alfaisal Perfumes",
  description: "Discuss your fragrance preferences, batch quantity and brand vision with Alfaisal Perfumes in Pakistan. Request a consultation or connect on WhatsApp.",
  alternates: { canonical: '/contact' },
  openGraph: {
    title: "Request a Private Label Perfume Quote | Alfaisal Perfumes",
    description: "Discuss your fragrance preferences, batch quantity and brand vision with Alfaisal Perfumes in Pakistan. Request a consultation or connect on WhatsApp.",
    url: '/contact',
    type: 'website',
    images: [{ url: '/brand/social/open-graph.png', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
