import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "About Alfaisal Perfumes | Alfaisal Perfumes",
  description: "Learn about Alfaisal Perfumes and our approach to custom fragrance and private-label perfume development in Pakistan.",
  alternates: { canonical: '/about' },
  openGraph: {
    title: "About Alfaisal Perfumes | Alfaisal Perfumes",
    description: "Learn about Alfaisal Perfumes and our approach to custom fragrance and private-label perfume development in Pakistan.",
    url: '/about',
    type: 'website',
    images: [{ url: '/brand/social/open-graph.png', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
