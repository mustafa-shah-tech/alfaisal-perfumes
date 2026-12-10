import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Private Label Perfume FAQs | Alfaisal Perfumes",
  description: "Find answers to common questions about custom perfume development, fragrance selection, packaging and quotation requests.",
  alternates: { canonical: '/faq' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/faq', alt: 'Alfaisal Perfumes — faq' }] },
  openGraph: {
    title: "Private Label Perfume FAQs | Alfaisal Perfumes",
    description: "Find answers to common questions about custom perfume development, fragrance selection, packaging and quotation requests.",
    url: '/faq',
    type: 'website',
    images: [{ url: '/share/faq', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
