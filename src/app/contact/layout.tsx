import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Request a Quote & Scent Consultation',
  description:
    'Contact Alfaisal Perfumes to request an itemized PKR quote, custom bottle consultation, or pre-production fragrance sample kit for your brand.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Request a Quote & Scent Consultation | Alfaisal Perfumes',
    description:
      'Start your private-label perfume line. Request an itemized quote and discovery sample kit.',
    url: '/contact',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
