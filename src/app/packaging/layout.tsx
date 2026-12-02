import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Custom Perfume Packaging & Bottles',
  description:
    'Heavy-base glass flacons, fine-mist atomisers, magnetic caps, hot-foil embossed labels, and rigid presentation gift boxes for your perfume brand.',
  alternates: { canonical: '/packaging' },
  openGraph: {
    title: 'Custom Perfume Packaging & Bottles | Alfaisal Perfumes',
    description:
      'Customizable perfume bottles, weighted magnetic caps, foil-stamped labels, and rigid luxury gift boxes.',
    url: '/packaging',
  },
};

export default function PackagingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
