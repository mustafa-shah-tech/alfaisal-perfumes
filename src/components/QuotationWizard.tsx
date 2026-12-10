'use client';

import { useId, useRef, useState } from 'react';
import { QUANTITY_RANGES, FRAGRANCE_FAMILIES } from '@/lib/constants';
import { buildWhatsAppUrl } from '@/lib/utils';

const questions = [
  { title: 'What would you like to create?', options: ['Launch a perfume brand', 'Expand an existing collection', 'Custom fragrance', 'Packaging and branding', 'Not sure yet'] },
  { title: 'How many bottles are you planning?', options: QUANTITY_RANGES },
  { title: 'Which scent direction interests you?', options: [...FRAGRANCE_FAMILIES, 'Open to suggestions'] },
  { title: 'Where are you in your brand journey?', options: ['Exploring an idea', 'Preparing to launch', 'Already selling'] },
] as const;

export default function QuotationWizard({ whatsapp, fragrance = '', brandReference = '' }: { whatsapp: string; fragrance?: string; brandReference?: string }) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const total = 6;
  const question = questions[step];
  const number = whatsapp.replace(/[^0-9]/g, '');
  const validNumber = /^[1-9][0-9]{7,14}$/.test(number);
  const message = [
    '*ALFAISAL PERFUMES*',
    '*New Private Label Inquiry*',
    '',
    'Hello! I am interested in your perfume manufacturing services and would like to request a quotation.',
    '',
    '*Customer Details*',
    '*Name:* ' + name.trim(),
    '*Brand:* ' + (brand.trim() || 'To be discussed'),
    '',
    '*Project Requirements*',
    '*Project type:* ' + (answers[0] || 'Not sure yet'),
    '*Batch quantity:* ' + (answers[1] || 'Not sure yet'),
    '*Fragrance preference:* ' + (answers[2] || 'Open to suggestions'),
    '*Business stage:* ' + (answers[3] || 'Not specified'),
    ...(fragrance ? ['*Fragrance reference:* ' + fragrance.slice(0, 150)] : []),
    ...(brandReference ? ['*Brand reference:* ' + brandReference.slice(0, 150)] : []),
    '',
    'Kindly provide further guidance, pricing and available options.',
    '',
    'Thank you!',
    '',
    '━━━━━━━━━━━━━━',
    '_Submitted via alfaisalperfumes.store_',
  ].join('\n');
  function go(next: number) {
    setStep(next);
    heading.current?.focus({ preventScroll: true });
  }
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-2xl rounded-3xl border border-[#B08D57]/40 bg-[#171411] p-5 text-[#FFF8EB] sm:p-9">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D9BC85]">Private label consultation</p>
      <div className="mt-5 flex justify-between text-sm text-[#E1D5C4]"><span>Step {step + 1} of {total}</span><span>{Math.round((step + 1) / total * 100)}%</span></div>
      <progress aria-label="Quotation progress" value={step + 1} max={total} className="mt-2 h-2 w-full accent-[#D9BC85]" />
      <h2 id={id} ref={heading} tabIndex={-1} className="mt-6 font-serif text-3xl leading-tight outline-none sm:text-4xl">{question?.title ?? (step === 4 ? 'What is your name?' : 'Review your quotation')}</h2>
      {question ? (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {question.options.map(option => <button key={option} type="button" aria-pressed={answers[step] === option} onClick={() => { setAnswers(previous => { const next = [...previous]; next[step] = option; return next; }); go(step + 1); }} className="min-h-12 rounded-xl border border-[#D9BC85]/50 px-4 py-3 text-left text-sm hover:bg-[#D9BC85]/15 focus-visible:outline-2 focus-visible:outline-[#D9BC85] aria-pressed:bg-[#D9BC85] aria-pressed:text-[#171411]">{option}</button>)}
        </div>
      ) : step === 4 ? (
        <form className="mt-5 space-y-4" onSubmit={event => { event.preventDefault(); if (name.trim()) go(5); }}>
          <label className="block text-sm">Your name<input required maxLength={100} autoComplete="name" value={name} onChange={event => setName(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#D9BC85]/50 bg-transparent px-4 text-base" /></label>
          <label className="block text-sm">Brand name (optional)<input maxLength={100} autoComplete="organization" value={brand} onChange={event => setBrand(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#D9BC85]/50 bg-transparent px-4 text-base" /></label>
          <button disabled={!name.trim()} className="min-h-12 w-full rounded-xl bg-[#D9BC85] font-semibold text-[#171411] disabled:opacity-50">Review request</button>
        </form>
      ) : (
        <div className="mt-5 space-y-4">
          <dl className="space-y-3 text-sm">{questions.map((q, i) => <div key={q.title}><dt className="text-[#E1D5C4]">{q.title}</dt><dd className="font-semibold">{answers[i]}</dd></div>)}<div><dt className="text-[#E1D5C4]">Name / brand</dt><dd className="break-words">{name} / {brand || 'To be discussed'}</dd></div>{fragrance && <div><dt>Fragrance reference</dt><dd className="break-words">{fragrance}</dd></div>}{brandReference && <div><dt>Brand reference</dt><dd className="break-words">{brandReference}</dd></div>}</dl>
          <p className="text-sm text-[#E1D5C4]">Your request is not sent yet. Open WhatsApp and press Send to share these details with our studio. We will reply to your WhatsApp account.</p>
          {validNumber ? <a href={buildWhatsAppUrl(number, message)} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center rounded-xl bg-[#146C43] px-4 font-semibold text-white">Continue to WhatsApp</a> : <p role="status">WhatsApp is currently unavailable. Please use our contact page.</p>}
        </div>
      )}
      {step > 0 && <button type="button" onClick={() => go(step - 1)} className="mt-4 min-h-11 px-2 text-sm text-[#D9BC85] underline">Back</button>}
    </section>
  );
}
