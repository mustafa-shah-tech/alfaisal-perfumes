import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "About Alfaisal Perfumes | Alfaisal Perfumes",
  description: "Learn about Alfaisal Perfumes and our approach to custom fragrance and private-label perfume development in Pakistan.",
  alternates: { canonical: '/about' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/about', alt: 'Alfaisal Perfumes — about' }] },
  openGraph: {
    title: "About Alfaisal Perfumes | Alfaisal Perfumes",
    description: "Learn about Alfaisal Perfumes and our approach to custom fragrance and private-label perfume development in Pakistan.",
    url: '/about',
    type: 'website',
    images: [{ url: '/share/about', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
