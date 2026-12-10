import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Private Label Perfume FAQs | Alfaisal Perfumes",
  description: "Find answers to common questions about custom perfume development, fragrance selection, packaging and quotation requests.",
  alternates: { canonical: '/faq' },
  openGraph: {
    title: "Private Label Perfume FAQs | Alfaisal Perfumes",
    description: "Find answers to common questions about custom perfume development, fragrance selection, packaging and quotation requests.",
    url: '/faq',
    type: 'website',
    images: [{ url: '/brand/social/open-graph.png', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
