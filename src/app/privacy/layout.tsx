import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Privacy Policy | Alfaisal Perfumes",
  description: "Read the Alfaisal Perfumes privacy policy and information about handling personal data.",
  alternates: { canonical: '/privacy' },
  twitter: { card: 'summary_large_image', images: [{ url: '/share/privacy', alt: 'Alfaisal Perfumes — privacy' }] },
  openGraph: {
    title: "Privacy Policy | Alfaisal Perfumes",
    description: "Read the Alfaisal Perfumes privacy policy and information about handling personal data.",
    url: '/privacy',
    type: 'website',
    images: [{ url: '/share/privacy', width: 1200, height: 630, alt: 'Alfaisal Perfumes' }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
