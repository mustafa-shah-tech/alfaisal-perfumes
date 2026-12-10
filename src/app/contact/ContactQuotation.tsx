'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import QuotationWizard from '@/components/QuotationWizard';

type References = { fragrance: string; brandReference: string };

function QueryPrefill({ onChange }: { onChange: (references: References) => void }) {
  const params = useSearchParams();
  const fragrance = params.get('fragrance') ?? '';
  const brandReference = params.get('brandReference') ?? '';

  useEffect(() => {
    onChange({ fragrance, brandReference });
  }, [onChange, fragrance, brandReference]);

  return null;
}

export default function ContactQuotation({ whatsapp }: { whatsapp: string }) {
  const [{ fragrance, brandReference }, setReferences] = useState<References>({ fragrance: '', brandReference: '' });

  return (
    <>
      <Suspense fallback={null}>
        <QueryPrefill onChange={setReferences} />
      </Suspense>
      <QuotationWizard
        key={JSON.stringify([fragrance, brandReference])}
        whatsapp={whatsapp}
        fragrance={fragrance}
        brandReference={brandReference}
      />
    </>
  );
}
