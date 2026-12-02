import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers on minimum order quantities (MOQ), 2–4 week production timelines, sample approval kits, EDP concentrations, and nationwide shipping in Pakistan.',
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'Frequently Asked Questions | Alfaisal Perfumes',
    description:
      'Clear answers on private-label perfume MOQs, pricing, sample kits, and production timelines.',
    url: '/faq',
  },
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return children;
}
