'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import PublicLayout from '@/components/layout/PublicLayout';
import { useSettings } from '@/hooks/useSettings';
import { getFragrances, submitInquiry } from '@/lib/firestore';
import { Fragrance } from '@/types';
import { QUANTITY_RANGES } from '@/lib/constants';
import { buildWhatsAppUrl } from '@/lib/utils';

function ContactFormContent() {
  const { settings } = useSettings();
  const searchParams = useSearchParams();
  const preselectedFragrance = searchParams.get('fragrance');
  const brandReference = searchParams.get('brandReference');

  const [fragranceList, setFragranceList] = useState<Fragrance[]>([]);
  const [fragranceSearch, setFragranceSearch] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedFragrances, setSelectedFragrances] = useState<string[]>(() => preselectedFragrance ? [preselectedFragrance] : []);
  const [quantity, setQuantity] = useState<string>(QUANTITY_RANGES[0]);
  const [message, setMessage] = useState(() => brandReference ? `I am interested in creating a brand concept similar to "${brandReference}".` : '');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Rate limiting helper using sessionStorage
  const checkRateLimit = () => {
    let lastSubmit: string | null = null;
    try { lastSubmit = sessionStorage.getItem('last_inquiry_submit'); } catch { /* Storage may be unavailable. */ }
    if (lastSubmit) {
      const diff = Date.now() - parseInt(lastSubmit, 10);
      if (diff < 30000) {
        // Less than 30 seconds since last submission
        return false;
      }
    }
    return true;
  };

  useEffect(() => {
    async function loadFragrances() {
      try {
        const data = await getFragrances(true);
        if (data && data.length > 0) {
          setFragranceList(data);
        }
      } catch (err) {
        console.warn('Could not load fragrances for contact form:', err);
      }
    }
    loadFragrances();
  }, []);


  const handleFragranceToggle = (fragName: string) => {
    setSelectedFragrances((prev) =>
      prev.includes(fragName)
        ? prev.filter((name) => name !== fragName)
        : [...prev, fragName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');

    // Honeypot anti-spam check
    if (honeypot) {
      setErrorMessage('Unable to submit this request. Please contact us directly.');
      return;
    }

    // Rate limit check
    if (!checkRateLimit()) {
      setErrorMessage('Please wait a moment before submitting another request.');
      return;
    }

    // Validation
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMessage('Please fill in your name, email, and phone / WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        fullName: fullName.trim(),
        businessName: businessName.trim() || 'Undisclosed Brand',
        phone: phone.trim(),
        email: email.trim(),
        fragrances: selectedFragrances,
        quantity,
        message: message.trim(),
      });

      setSubmitted(true);
      try { sessionStorage.setItem('last_inquiry_submit', Date.now().toString()); } catch { /* The inquiry was already saved. */ }
    } catch (err: unknown) {
      console.error('Submission error:', err);
      setErrorMessage('We could not confirm receipt of your inquiry. Your details are still here. Please retry or contact us directly via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredFragrances = fragranceList.filter(frag => frag.name.toLowerCase().includes(fragranceSearch.trim().toLowerCase()));

  const whatsappDirectUrl = settings.whatsapp
    ? buildWhatsAppUrl(
        settings.whatsapp,
        `Hello Alfaisal Perfumes, I would like to request a quote for my brand${
          businessName ? ` (${businessName})` : ''
        }.`
      )
    : '';

  return (
    <div className="py-10 sm:py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <header className="relative overflow-hidden rounded-3xl bg-[#171411] text-[#FFF8EB] mb-10 sm:mb-14 px-6 py-12 sm:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-[#B08D57]/30 shadow-[0_0_0_32px_#B08D5710,0_0_0_64px_#B08D5708]" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9BC85] uppercase">The private label studio</p>
          <h1 className="mt-5 font-serif text-4xl sm:text-6xl leading-tight">Every signature scent begins with a conversation.</h1>
          <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-[#E1D5C4]">From your first fragrance idea to your next collection, tell us what you envision. We will help shape your private-label proposal.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#consultation" className="inline-flex items-center rounded-full bg-[#D9BC85] px-6 py-3 text-sm font-semibold text-[#171411] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Start your consultation <span aria-hidden="true" className="ml-3">↓</span></a>
            {whatsappDirectUrl && <a href={whatsappDirectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-[#D9BC85] px-6 py-3 text-sm font-semibold text-[#FFF8EB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Chat on WhatsApp</a>}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Form */}
        <div id="consultation" className="scroll-mt-28 lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 border border-[var(--color-borders)] shadow-sm">
          {submitted ? (
            <div className="text-center py-12 space-y-6">
              <div className="w-16 h-16 rounded-full bg-[var(--color-accent)]/15 text-[var(--color-accent-ink)] mx-auto flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--color-primary-text)]">
                Inquiry Received With Thanks
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-secondary-text)] max-w-md mx-auto leading-relaxed">
                Thank you, <span className="font-semibold text-[var(--color-primary-text)]">{fullName}</span>. One of our private-label fragrance consultants will review your brand details and reach out via WhatsApp / Email to discuss your next steps.
              </p>
              {whatsappDirectUrl && (
                <div className="pt-4">
                  <p className="text-xs text-[var(--color-secondary-text)] mb-3">
                    Prefer to continue the conversation on WhatsApp?
                  </p>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#146C43] hover:bg-[#105A38] transition-colors"
                  >
                    Open WhatsApp Chat Now
                  </a>
                </div>
              )}
              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFullName('');
                    setBusinessName('');
                    setPhone('');
                    setEmail('');
                    setMessage('');
                    setSelectedFragrances([]);
                    setFragranceSearch('');
                    setQuantity(QUANTITY_RANGES[0]);
                    setErrorMessage('');
                  }}
                  className="text-xs font-semibold text-[var(--color-accent-ink)] hover:underline"
                >
                  Submit another inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" aria-labelledby="consultation-title">
              <div className="border-b border-[var(--color-borders)] pb-6">
                <p className="text-xs uppercase tracking-widest text-[var(--color-accent-ink)]">Your consultation brief</p>
                <h2 id="consultation-title" className="mt-2 font-serif text-3xl text-[var(--color-primary-text)]">Tell us about your brand.</h2>
                <p className="mt-2 text-sm text-[var(--color-secondary-text)]">Fields marked * are required. You can leave fragrance preferences open.</p>
              </div>
              {errorMessage && (
                <div role="alert" className="p-4 rounded-brand-card bg-[var(--color-error-bg)] text-xs text-[var(--color-error)]">
                  {errorMessage}
                </div>
              )}

              {/* Honeypot field (hidden from real users) */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_anti_bot_check"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <h3 className="flex items-center gap-3 font-serif text-xl text-[var(--color-primary-text)]"><span aria-hidden="true" className="text-sm text-[var(--color-accent-ink)]">01</span> Your details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="quote-name" className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="e.g. Tariq Khan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="quote-business" className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                    Brand / Business Name
                  </label>
                  <input
                    id="quote-business"
                    type="text"
                    autoComplete="organization"
                    placeholder="e.g. Royal Scents Boutique"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                  />
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="quote-phone" className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                    Phone / WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    placeholder="e.g. +92 300 1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="quote-email" className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="e.g. brand@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                  />
                </div>
              </div>

              <h3 className="flex items-center gap-3 border-t border-[var(--color-borders)] pt-6 font-serif text-xl text-[var(--color-primary-text)]"><span aria-hidden="true" className="text-sm text-[var(--color-accent-ink)]">02</span> Your collection</h3>
              <div>
                <label htmlFor="quote-quantity" className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                  Estimated Batch Quantity (Bottles)
                </label>
                <select
                  id="quote-quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                >
                  {QUANTITY_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-[var(--color-secondary-text)]">
                  We support flexible batch sizes for new brand launches.
                </p>
              </div>

              {/* Fragrances Selection (Multi-select) */}
              <fieldset className="min-w-0">
                <legend className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                  Fragrances of Interest (Optional)
                </legend>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <p aria-live="polite" className="mr-auto text-xs text-[var(--color-secondary-text)]">{selectedFragrances.length} selected</p>
                  {selectedFragrances.length > 0 && <button type="button" onClick={() => setSelectedFragrances([])} className="min-h-11 px-2 text-xs font-semibold text-[var(--color-accent-ink)] underline">Clear all</button>}
                  {selectedFragrances.length > 0 && <div className="flex w-full flex-wrap gap-2">{selectedFragrances.map(name => <button key={name} type="button" aria-label={'Remove ' + name} onClick={() => handleFragranceToggle(name)} className="min-h-11 max-w-full break-words rounded-full border border-[var(--color-control-border)] bg-[var(--color-surface)] px-3 text-xs text-[var(--color-primary-text)]">{name} <span aria-hidden="true">×</span></button>)}</div>}
                </div>
                {fragranceList.length > 0 && <div className="mb-3">
                  <label htmlFor="fragrance-search" className="sr-only">Search fragrances</label>
                  <input id="fragrance-search" type="search" placeholder="Find a fragrance by name..." value={fragranceSearch} onChange={e => setFragranceSearch(e.target.value)} className="w-full min-h-12 rounded-xl border border-[var(--color-control-border)] px-4 text-base focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]" />
                </div>}
                <div className="max-h-64 overflow-y-auto p-3 rounded-xl border border-[var(--color-borders)] bg-[var(--color-background)]/50 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {fragranceList.length > 0 ? (
                    filteredFragrances.map((frag) => {
                      const isChecked = selectedFragrances.includes(frag.name);
                      return (
                        <label
                          key={frag.id}
                          className={`flex items-center gap-2 min-h-12 p-3 rounded-lg text-sm cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-[var(--color-accent)]/15 font-medium text-[var(--color-primary-text)]'
                              : 'hover:bg-white text-[var(--color-secondary-text)]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleFragranceToggle(frag.name)}
                            className="accent-[var(--color-accent-ink)]"
                          />
                          <span className="min-w-0 break-words">{frag.name}</span>
                          <span className="text-[10px] text-secondary-text ml-auto">
                            ({frag.gender})
                          </span>
                        </label>
                      );
                    })
                  ) : (
                    <p className="text-xs text-[var(--color-secondary-text)] p-2">
                      All fragrance library scents can be discussed during consultation.
                    </p>
                  )}
                  {fragranceList.length > 0 && filteredFragrances.length === 0 && <p className="col-span-full p-3 text-sm text-[var(--color-secondary-text)]">No matching fragrances. Try another name.</p>}
                </div>
              </fieldset>

              <h3 className="flex items-center gap-3 border-t border-[var(--color-borders)] pt-6 font-serif text-xl text-[var(--color-primary-text)]"><span aria-hidden="true" className="text-sm text-[var(--color-accent-ink)]">03</span> Your vision</h3>
              <div>
                <label htmlFor="quote-notes" className="block text-xs font-semibold text-[var(--color-primary-text)] mb-2 uppercase tracking-wider">
                  Your Vision, Bottle Preference & Special Notes
                </label>
                <textarea
                  id="quote-notes"
                  rows={4}
                  placeholder="Share details about your brand idea, target audience, preferred bottle styles, or any reference scents..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[var(--color-control-border)] text-sm text-[var(--color-primary-text)] placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
                />
              </div>

              <section aria-labelledby="brief-summary" className="rounded-2xl border border-[var(--color-borders)] bg-[var(--color-surface)] p-4 sm:p-5">
                <h3 id="brief-summary" className="font-serif text-xl text-[var(--color-primary-text)]">Your consultation at a glance</h3>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex flex-wrap justify-between gap-2"><dt className="text-[var(--color-secondary-text)]">Brand</dt><dd className="break-words font-medium text-[var(--color-primary-text)]">{businessName.trim() || 'To be discussed'}</dd></div>
                  <div className="flex flex-wrap justify-between gap-2"><dt className="text-[var(--color-secondary-text)]">Batch size</dt><dd className="font-medium text-[var(--color-primary-text)]">{quantity}</dd></div>
                  <div className="flex flex-wrap justify-between gap-2"><dt className="text-[var(--color-secondary-text)]">Fragrances</dt><dd className="font-medium text-[var(--color-primary-text)]">{selectedFragrances.length || 'Open to suggestions'}</dd></div>
                </dl>
              </section>
              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl text-xs font-semibold uppercase tracking-widest brand-action shadow-md hover:shadow-lg disabled:opacity-50 transition-all duration-300"
              >
                {submitting ? 'Submitting Consultation Request...' : 'Send Consultation Request'}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Contact Details Sidebar (Admin Driven) */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-[var(--color-surface)] rounded-3xl p-8 border border-[var(--color-borders)] space-y-6">
            <h3 className="font-serif text-2xl font-bold text-[var(--color-primary-text)]">
              Speak with our studio
            </h3>
            <p className="text-sm text-[var(--color-secondary-text)] leading-relaxed">
              We welcome prospective business owners, boutiques, and retail brands to reach out through our verified contact channels.
            </p>

            {settings.socialLinks?.tiktok && (
              <a href={settings.socialLinks.tiktok} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-2xl border border-[var(--color-borders)] bg-white p-4 text-[var(--color-primary-text)] hover:border-[var(--color-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-4">
                <svg aria-hidden="true" className="h-6 w-6 shrink-0 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.31-2.9V9.4A6.34 6.34 0 1 0 15.82 15.66V8.71a8.28 8.28 0 0 0 4.84 1.55V6.69z" /></svg>
                <span className="min-w-0 flex-1"><span className="block font-semibold">Follow us on TikTok</span><span className="block text-xs text-[var(--color-secondary-text)]">Explore Alfaisal Perfumes</span></span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <div className="space-y-4 pt-2">
              {/* Address */}
              {settings.address && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[var(--color-accent-ink)] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[var(--color-primary-text)] uppercase tracking-wider">
                      Location & Facility
                    </span>
                    <span className="text-sm text-[var(--color-secondary-text)]">
                      {settings.address}
                    </span>
                  </div>
                </div>
              )}

              {/* WhatsApp */}
              {settings.whatsapp && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[var(--color-primary-text)] uppercase tracking-wider">
                      WhatsApp Quick Chat
                    </span>
                    <a
                      href={whatsappDirectUrl || `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[var(--color-accent-ink)] hover:underline"
                    >
                      +{settings.whatsapp.replace(/[^0-9]/g, '')}
                    </a>
                  </div>
                </div>
              )}

              {/* Email */}
              {settings.email && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[var(--color-accent-ink)] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[var(--color-primary-text)] uppercase tracking-wider">
                      Official Inquiries
                    </span>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-sm font-medium text-[var(--color-accent-ink)] hover:underline"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              )}

              {/* Phone */}
              {settings.phone && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[var(--color-accent-ink)] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[var(--color-primary-text)] uppercase tracking-wider">
                      Direct Telephone
                    </span>
                    <a
                      href={`tel:${settings.phone}`}
                      className="text-sm font-medium text-[var(--color-accent-ink)] hover:underline"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <section className="rounded-3xl border border-[var(--color-borders)] bg-white p-6 sm:p-8" aria-labelledby="next-steps">
            <p className="text-xs uppercase tracking-widest text-[var(--color-accent-ink)]">The journey</p>
            <h2 id="next-steps" className="mt-2 font-serif text-3xl text-[var(--color-primary-text)]">What happens next?</h2>
            <ol className="mt-6 space-y-6">
              {[['Discovery', 'We review your brand brief and fragrance preferences.'], ['Consultation', 'Discuss scent direction, bottle styles and batch requirements.'], ['Proposal', 'Explore a private-label quotation tailored to your collection.']].map(([title, description], index) => (
                <li key={title} className="flex gap-4">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-borders)] font-serif text-lg text-[var(--color-accent-ink)]">0{index + 1}</span>
                  <div><h3 className="font-semibold text-[var(--color-primary-text)]">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[var(--color-secondary-text)]">{description}</p></div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <PublicLayout>
      <Suspense fallback={<div className="py-24 text-center">Loading contact consultation...</div>}>
        <ContactFormContent />
      </Suspense>
    </PublicLayout>
  );
}
