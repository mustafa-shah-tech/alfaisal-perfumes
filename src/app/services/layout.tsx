import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Private Label Perfume Manufacturing in Pakistan | Alfaisal Perfumes",
  description: "Explore custom perfume manufacturing, fragrance development, bottle selection and packaging for your private-label brand.",
  alternates: { canonical: '/services' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/services', alt: 'Alfaisal Perfumes — services' }] },
  openGraph: {
    title: "Private Label Perfume Manufacturing in Pakistan | Alfaisal Perfumes",
    description: "Explore custom perfume manufacturing, fragrance development, bottle selection and packaging for your private-label brand.",
    url: '/services',
    type: 'website',
    images: [{ url: '/share/services', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
