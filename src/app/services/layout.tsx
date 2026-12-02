import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Private Label Perfume Services',
  description:
    'Turnkey private-label EDP and EDT perfume manufacturing in Pakistan: scent formulation, custom bottles, foil labels, luxury boxes, and batch production.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: 'Private Label Perfume Services | Alfaisal Perfumes',
    description:
      'Turnkey private-label EDP and EDT perfume manufacturing: scent formulation, custom bottles, labeling, and rigid presentation boxes.',
    url: '/services',
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
