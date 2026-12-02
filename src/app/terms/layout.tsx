import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions of Service',
  description:
    'Commercial terms governing private-label perfume manufacturing, quotations, brand trademarks, sample approvals, and delivery at Alfaisal Perfumes.',
  alternates: { canonical: '/terms' },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
