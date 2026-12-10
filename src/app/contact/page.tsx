import PublicLayout from '@/components/layout/PublicLayout';
import { getSettings } from '@/lib/firestore';
import { mergeSiteSettings } from '@/lib/site-settings';
import { buildWhatsAppUrl } from '@/lib/utils';
import ContactQuotation from './ContactQuotation';

// Prerender the page with the current public contact settings and refresh them periodically.
export const revalidate = 60;

async function loadContactSettings() {
  // Keep the public page available even if the settings read stalls.
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<null>(resolve => {
      timeout = setTimeout(() => resolve(null), 1500);
    });
    return mergeSiteSettings(await Promise.race([getSettings(), deadline]));
  } finally {
    clearTimeout(timeout);
  }
}

export default async function ContactPage() {
  const settings = await loadContactSettings();
  const whatsappDirectUrl = settings.whatsapp ? buildWhatsAppUrl(settings.whatsapp, 'Hello Alfaisal Perfumes, I would like to request a quote for my brand.') : '';

  return (
    <PublicLayout initialSettings={settings}>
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
          <div id="consultation" className="scroll-mt-28 lg:col-span-7 min-w-0">
            <ContactQuotation whatsapp={settings.whatsapp || ''} />
          </div>

          {/* Right Column: Contact Details Sidebar (Admin Driven) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[var(--color-surface)] rounded-3xl p-8 border border-[var(--color-borders)] space-y-6">
              <h2 className="font-serif text-2xl font-bold text-[var(--color-primary-text)]">
                Speak with our studio
              </h2>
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
    </PublicLayout>
  );
}
