'use client';

import { isDesignPreview } from '@/lib/firebase';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Droplets, Layers, Clock, ArrowRight } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import type {
  HomeContent,
  Fragrance,
  ProcessStep,
  PortfolioItem,
  Testimonial,
} from '@/types';
import {
  getHomeContent,
  getFeaturedFragrances,
  getProcessSteps,
  getPortfolio,
  getTestimonials,
} from '@/lib/firestore';
import { buildWhatsAppUrl, placeholderImage } from '@/lib/utils';
import { useSettings } from '@/hooks/useSettings';
import FragranceCard from '@/components/fragrances/FragranceCard';
import FragranceModal from '@/components/fragrances/FragranceModal';

// ─── Default Fallback Data ────────────────────────────────────────────────
const DEFAULT_HOME_CONTENT: HomeContent = {
  heroTitle: 'Your Name. Your Scent. Your Perfume Brand.',
  heroSubtitle: 'We build your perfume business, from the first fragrance to the finished bottle.',
  heroImage: 'https://res.cloudinary.com/daw7lhirm/image/upload/v1796818292/hero-background.jpg',
  heroCtaText: 'Get a Free Quote',
  heroSecondaryCtaText: 'See How It Works',
  trustStrip: [
    { icon: 'shield', text: 'Your Brand Name on Every Bottle' },
    { icon: 'droplets', text: 'Premium Concentration (EDP / EDT)' },
    { icon: 'layers', text: 'Low Minimum Order Quantities' },
    { icon: 'clock', text: 'Fast, Personal Turnkey Service' },
  ],
  whatWeDoTitle: 'Private-Label Spray Perfume Manufacturing',
  whatWeDoText:
    'Alfaisal Perfumes creates custom-branded spray perfumes (EDP / EDT) for other businesses. You bring your brand name, and we manufacture the perfumes under that brand: fragrance formulation, bottle selection, cap pairing, custom label finishing, and luxury presentation box production.',
  whyChooseTitle: 'Why Fragrance Brands Partner With Alfaisal',
  whyChooseItems: [
    {
      title: 'Artisan Oil Formulations',
      description: 'Masterfully blended fragrance oils with long-lasting sillage and projection, rigorously tested for stability.',
      icon: '01',
    },
    {
      title: 'Turnkey Hardware & Packaging',
      description: 'From heavy-base glass flacons to foil-stamped labels and rigid gift boxes, every detail is handled seamlessly.',
      icon: '02',
    },
    {
      title: 'Low Startup MOQs',
      description: 'Test your target market without crippling upfront capital. We support flexible batch quantities for emerging brands.',
      icon: '03',
    },
    {
      title: 'Authentic Local Craft',
      description: 'Formulated and crafted in Malakand, KPK, Pakistan, ensuring direct communication, transparent pricing, and rapid delivery.',
      icon: '04',
    },
  ],
  ctaTitle: 'Ready to Launch Your Signature Perfume Brand?',
  ctaText:
    'Whether you run a boutique, fashion salon, or are launching a new consumer brand, we make custom fragrance manufacturing straightforward, prestigious, and profitable.',
  sectionVisibility: {
    trustStrip: true,
    whatWeDo: true,
    process: true,
    featuredFragrances: true,
    whyChoose: true,
    portfolio: true,
    testimonials: true,
    cta: true,
  },
};

const DEFAULT_STEPS: ProcessStep[] = [
  {
    id: 's-1',
    title: 'Consultation',
    description: 'Tell us about your brand vision, target demographic, and preferred fragrance families.',
    icon: '1',
    sortOrder: 1,
  },
  {
    id: 's-2',
    title: 'Choose Fragrances',
    description: 'Select your signature scent profiles from our library of French and Oriental formulations.',
    icon: '2',
    sortOrder: 2,
  },
  {
    id: 's-3',
    title: 'Design Packaging',
    description: 'Customize your flacon, atomiser, metal caps, foil labels, and rigid luxury gift box.',
    icon: '3',
    sortOrder: 3,
  },
  {
    id: 's-4',
    title: 'Sample Approval',
    description: 'Experience pre-production physical samples and refine notes until completely satisfied.',
    icon: '4',
    sortOrder: 4,
  },
  {
    id: 's-5',
    title: 'Batch Production & Dispatch',
    description: 'We blend, bottle, label, crimp, box, and deliver your finished perfumes across Pakistan.',
    icon: '5',
    sortOrder: 5,
  },
];

const DEFAULT_FEATURED: Fragrance[] = [
  {
    id: 'feat-1',
    name: 'Midnight Amber Oud',
    description: 'A regal and hypnotic blend of Cambodian agarwood, roasted tonka, and golden amber.',
    family: 'Woody',
    gender: 'Unisex',
    notesTop: 'Bergamot, Pink Pepper, Saffron',
    notesHeart: 'Smoky Oud, Bulgarian Rose',
    notesBase: 'Golden Amber, Tonka Bean',
    imageUrl: placeholderImage(400, 530, 'Midnight Amber Oud', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'feat-2',
    name: 'Velvet Jasmine Mist',
    description: 'An ethereal and radiant bouquet of night-blooming white jasmine draped in crystalline neroli.',
    family: 'Floral',
    gender: 'Women',
    notesTop: 'Neroli, Mandarin Blossom',
    notesHeart: 'Sambac Jasmine, Damask Rose',
    notesBase: 'Cashmeran, White Musk',
    imageUrl: placeholderImage(400, 530, 'Velvet Jasmine Mist', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'feat-3',
    name: 'Cedar & Black Pepper',
    description: 'Crisp Atlas cedarwood, cracked black peppercorn, and smoky vetiver roots.',
    family: 'Woody',
    gender: 'Men',
    notesTop: 'Cracked Black Pepper, Bergamot',
    notesHeart: 'Cedar Needle, Clary Sage',
    notesBase: 'Atlas Cedarwood, Vetiver',
    imageUrl: placeholderImage(400, 530, 'Cedar & Black Pepper', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'feat-4',
    name: 'Imperial Saffron Noir',
    description: 'Kashmiri saffron laced over dark plum liqueur and aged oak casks.',
    family: 'Oriental',
    gender: 'Unisex',
    notesTop: 'Dark Plum, Wild Saffron',
    notesHeart: 'Tobacco Flower, Cistus',
    notesBase: 'Aged Oak, Indonesian Patchouli',
    imageUrl: placeholderImage(400, 530, 'Imperial Saffron Noir', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 4,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'p-1',
    brandName: 'Nocturne Atelier',
    description: 'Luxury 50ml flacons with heavy gold caps and custom saffron-oud juice for a boutique in Lahore.',
    imageUrl: placeholderImage(600, 450, 'Nocturne Atelier', 'brand'),
    visible: true,
    sortOrder: 1,
  },
  {
    id: 'p-2',
    brandName: 'Maison Khyber',
    description: 'Heritage private-label fragrance line celebrating northern botanicals in green frosted glass.',
    imageUrl: placeholderImage(600, 450, 'Maison Khyber', 'brand'),
    visible: true,
    sortOrder: 2,
  },
  {
    id: 'p-3',
    brandName: 'Aura Bloom Couture',
    description: 'French floral bouquet private line for a bridal couture house in Islamabad.',
    imageUrl: placeholderImage(600, 450, 'Aura Bloom Couture', 'brand'),
    visible: true,
    sortOrder: 3,
  },
];

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    name: 'Kamran Siddiqui',
    role: 'Founder',
    company: 'Siddiqui Apparel & Lifestyle',
    text: 'Alfaisal Perfumes made launching our signature brand effortless. The fragrance quality rivals imported designer scents, and our customers constantly ask where we had it made.',
    imageUrl: '',
    visible: true,
    sortOrder: 1,
  },
  {
    id: 't-2',
    name: 'Dr. Fatima Noor',
    role: 'Managing Director',
    company: 'Lumière Aesthetics & Spa',
    text: 'Finding a reliable private-label manufacturer in Pakistan with low MOQs and luxury bottle finishes was nearly impossible until we met the Alfaisal team. Exceptional service and prompt delivery.',
    imageUrl: '',
    visible: true,
    sortOrder: 2,
  },
  {
    id: 't-3',
    name: 'Bilal Afridi',
    role: 'Creative Director',
    company: 'Northwind Boutique',
    text: 'From the initial scent consultation in KPK to the arrival of our embossed gift boxes, the entire process was transparent, professional, and world-class.',
    imageUrl: '',
    visible: true,
    sortOrder: 3,
  },
];

export default function HomePage() {
  const { settings } = useSettings();
  const [homeContent, setHomeContent] = useState<HomeContent>(DEFAULT_HOME_CONTENT);
  const [fragrances, setFragrances] = useState<Fragrance[]>(isDesignPreview ? DEFAULT_FEATURED : []);
  const [steps, setSteps] = useState<ProcessStep[]>(isDesignPreview ? DEFAULT_STEPS : []);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(isDesignPreview ? DEFAULT_PORTFOLIO : []);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(isDesignPreview ? DEFAULT_TESTIMONIALS : []);
  const [selectedFragrance, setSelectedFragrance] = useState<Fragrance | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [hc, fr, st, po, te] = await Promise.all([
          getHomeContent(),
          getFeaturedFragrances(),
          getProcessSteps(),
          getPortfolio(true),
          getTestimonials(true),
        ]);
        if (hc) setHomeContent({ ...hc, heroImage: hc.heroImage?.trim() || DEFAULT_HOME_CONTENT.heroImage });
        if (!isDesignPreview) setFragrances(fr);
        if (!isDesignPreview) setSteps(st);
        if (!isDesignPreview) setPortfolio(po);
        if (!isDesignPreview) setTestimonials(te);
      } catch (err) {
        console.warn('Using default home data:', err);
      }
    }
    loadData();
  }, []);

  const vis = homeContent.sectionVisibility || DEFAULT_HOME_CONTENT.sectionVisibility;
  const hasProcess = vis?.process !== false && steps.length > 0;
  const whatsappUrl = settings.whatsapp
    ? buildWhatsAppUrl(
        settings.whatsapp,
        settings.whatsappMessage || "Hi, I'm interested in building a perfume brand with Alfaisal Perfumes."
      )
    : '';

  return (
    <PublicLayout>
      {/* ══════════ HERO SECTION ══════════ */}
      <section className="relative min-h-[min(760px,85svh)] lg:min-h-[88vh] flex items-center justify-center overflow-hidden bg-[var(--color-dark-bg)] text-white">
        {/* Atmosphere Background */}
        <div className="absolute inset-0">
          {homeContent.heroImage ? (
            <Image
              src={homeContent.heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-[42%_center] sm:object-center opacity-90"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,#423326_0%,#211a15_42%,#14110F_78%)]" />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,17,15,.86)_0%,rgba(20,17,15,.62)_45%,rgba(20,17,15,.74)_75%,#14110F_100%)] md:bg-[linear-gradient(90deg,rgba(20,17,15,.88)_0%,rgba(20,17,15,.74)_38%,rgba(20,17,15,.12)_100%)]" /><div className="absolute inset-0 bg-gradient-to-t from-[#14110F] via-transparent to-[#14110F]/35" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl w-full mx-auto px-6 sm:px-10 lg:px-12 text-center md:text-left pt-28 pb-20 sm:pt-36 sm:pb-28 md:max-w-7xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-[var(--color-accent)]/25 bg-[var(--color-accent)]/10 mb-5 sm:mb-6">
            <span className="text-[11px] sm:text-xs font-medium tracking-wide text-[var(--color-accent)]">
              Bespoke Private Label Perfumes (EDP / EDT)
            </span>
          </div>

          <h1 className="font-serif text-[clamp(2.6rem,6vw,5rem)] md:max-w-[60%] font-normal tracking-tight text-white leading-[1.02] text-balance mb-6 sm:mb-8">
            {homeContent.heroTitle}
          </h1>

          <p className="max-w-xl mx-auto md:mx-0 text-base sm:text-lg text-[#D1C9BE] font-normal leading-relaxed mb-8 sm:mb-10">
            {homeContent.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3 sm:gap-4">
            <Link
              href="/contact"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-8 py-3 rounded-lg text-xs font-semibold tracking-wide uppercase text-[#14110F] bg-[var(--color-accent)] hover:bg-[var(--color-accent-dark)] transition-colors duration-150"
            >
              {homeContent.heroCtaText || 'Get a Free Quote'}
            </Link>
            <Link
              href={hasProcess ? '#how-it-works' : '/services'}
              className="w-full sm:w-auto min-h-[44px] px-7 py-3 rounded-lg text-xs font-medium tracking-wide uppercase text-[#FAF7F2] border border-[#453D34] hover:bg-white/5 transition-colors duration-150 flex items-center justify-center gap-2"
            >
              <span>{homeContent.heroSecondaryCtaText || 'See How It Works'}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════ TRUST STRIP ══════════ */}
      {vis?.trustStrip !== false && homeContent.trustStrip && (
        <section className="bg-white border-y border-[var(--color-borders)] py-5 sm:py-7">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-6 items-center text-center">
              {homeContent.trustStrip.map((item, idx) => {
                const iconsMap: Record<string, typeof ShieldCheck> = {
                  shield: ShieldCheck,
                  droplets: Droplets,
                  layers: Layers,
                  clock: Clock,
                };
                const IconComponent = iconsMap[item.icon] || ShieldCheck;
                return (
                  <div key={idx} className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                    <IconComponent className="w-5 h-5 text-[var(--color-accent)] flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-medium text-[var(--color-primary-text)]">
                      {item.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ══════════ WHAT WE DO ══════════ */}
      {vis?.whatWeDo !== false && (
        <section className="py-14 sm:py-20 md:py-24 bg-[var(--color-background)]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-xs font-medium tracking-wider text-[var(--color-accent-dark)] uppercase">
              Private Label Perfume House
            </span>
            <h2 className="mt-3 font-serif text-2xl sm:text-4xl md:text-5xl font-normal text-[var(--color-primary-text)] tracking-tight">
              {homeContent.whatWeDoTitle}
            </h2>
            <p className="mt-5 sm:mt-6 text-sm sm:text-lg text-[var(--color-secondary-text)] leading-relaxed font-normal">
              {homeContent.whatWeDoText}
            </p>
            <div className="mt-7 sm:mt-8">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium uppercase tracking-wider text-[var(--color-accent-dark)] hover:text-[var(--color-accent)] transition-colors"
              >
                <span>Learn more about our turnkey services</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ OUR PROCESS ══════════ */}
      {hasProcess && (
        <section id="how-it-works" className="scroll-mt-28 py-14 sm:py-20 md:py-24 bg-[var(--color-surface)] border-y border-[var(--color-borders)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
              <span className="text-xs font-medium tracking-wider text-[var(--color-accent-dark)] uppercase">
                Our Process
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[var(--color-primary-text)]">
                Our Creation Process
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[var(--color-secondary-text)]">
                We make launching a professional private perfume brand straightforward and transparent.
              </p>
            </div>

            {/* Desktop 5-Column Timeline */}
            <div className="hidden lg:grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-6 relative">
              <div className="absolute top-7 left-12 right-12 h-px bg-[var(--color-borders)] z-0" />
              {steps.map((step, idx) => (
                <div key={step.id || idx} className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-lg bg-white border border-[var(--color-borders)] flex items-center justify-center font-mono text-sm font-medium text-[var(--color-accent-dark)] shadow-sm mb-5">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[var(--color-primary-text)] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[var(--color-secondary-text)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Mobile / Tablet Vertical Timeline */}
            <div className="lg:hidden space-y-4">
              {steps.map((step, idx) => (
                <div
                  key={step.id || idx}
                  className="bg-white p-5 rounded-xl border border-[var(--color-borders)] flex items-start gap-4 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)] text-white font-mono text-xs font-medium flex items-center justify-center flex-shrink-0">
                    0{idx + 1}
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-medium text-[var(--color-primary-text)] mb-1">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--color-secondary-text)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════ FEATURED FRAGRANCES ══════════ */}
      {vis?.featuredFragrances !== false && fragrances.length > 0 && (
        <section className="py-14 sm:py-20 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12">
            <div>
              <span className="text-xs font-medium tracking-wider text-[var(--color-accent-dark)] uppercase">
                Fragrance Library Preview
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[var(--color-primary-text)]">
                Signature Formulations
              </h2>
            </div>
            <Link
              href="/fragrances"
              className="mt-4 md:mt-0 text-xs font-medium uppercase tracking-wider text-[var(--color-accent-dark)] hover:text-[var(--color-accent)] inline-flex items-center gap-1 transition-colors"
            >
              <span>Explore full collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {fragrances.slice(0, 4).map((frag) => (
              <FragranceCard
                key={frag.id}
                fragrance={frag}
                onClick={(item) => setSelectedFragrance(item)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ══════════ WHY CHOOSE ALFAISAL ══════════ */}
      {vis?.whyChoose !== false && homeContent.whyChooseItems && (
        <section className="py-14 sm:py-20 md:py-24 bg-[var(--color-dark-bg)] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
              <span className="text-xs font-medium tracking-wider text-[var(--color-accent)] uppercase">
                The Alfaisal Difference
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-white">
                {homeContent.whyChooseTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {homeContent.whyChooseItems.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#1C1815] border border-[#2D2722] rounded-xl p-6 hover:border-[var(--color-accent)]/40 transition-colors"
                >
                  <span className="font-mono text-xs font-medium text-[var(--color-accent)] block mb-4">
                    {item.icon}
                  </span>
                  <h3 className="font-serif text-lg font-medium text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A0988D] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════ BRANDS WE'VE BUILT ══════════ */}
      {vis?.portfolio !== false && portfolio.length > 0 && (
        <section className="py-14 sm:py-20 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-medium tracking-wider text-[var(--color-accent-dark)] uppercase">
              Client Portfolio
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[var(--color-primary-text)]">
              Brands We’ve Built
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {portfolio.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl overflow-hidden border border-[var(--color-borders)] shadow-sm hover:border-[var(--color-accent)]/40 transition-colors group"
              >
                <div className="relative aspect-[16/10] bg-[var(--color-dark-bg)]">
                  <Image
                    src={item.imageUrl || placeholderImage(600, 450, item.brandName, 'brand')}
                    alt={item.brandName}
                    fill
                    sizes="(max-width: 767px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg font-medium text-[var(--color-primary-text)] mb-1.5">
                    {item.brandName}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-secondary-text)] line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--color-accent-dark)] hover:text-[var(--color-accent)] transition-colors"
            >
              <span>View all private-label case studies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* ══════════ TESTIMONIALS ══════════ */}
      {vis?.testimonials !== false && testimonials.length > 0 && (
        <section className="py-14 sm:py-20 md:py-24 bg-[var(--color-surface)]/70 border-t border-[var(--color-borders)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
              <span className="text-xs font-medium tracking-wider text-[var(--color-accent-dark)] uppercase">
                Reputation & Trust
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[var(--color-primary-text)]">
                What Brand Owners Say
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-xl p-6 sm:p-7 border border-[var(--color-borders)] shadow-sm flex flex-col justify-between"
                >
                  <p className="text-xs sm:text-sm text-[var(--color-secondary-text)] italic leading-relaxed mb-6">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="pt-4 border-t border-[var(--color-borders)]/60">
                    <p className="font-serif font-medium text-[var(--color-primary-text)] text-base">
                      {t.name}
                    </p>
                    <p className="text-xs text-[var(--color-accent-dark)] font-medium mt-0.5">
                      {t.role} • {t.company}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════ FINAL CTA BAND ══════════ */}
      {vis?.cta !== false && (
        <section className="py-14 sm:py-20 md:py-24 bg-[var(--color-dark-bg)] text-white text-center relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-white tracking-tight leading-tight text-balance">
              {homeContent.ctaTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#D1C9BE] leading-relaxed font-normal">
              {homeContent.ctaText}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/contact"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-7 py-3 rounded-lg text-xs font-medium tracking-wide uppercase text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-dark)] transition-colors duration-150"
              >
                Request a Free Quote
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[44px] px-7 py-3 rounded-lg text-xs font-medium tracking-wide uppercase text-[#25D366] border border-[#25D366]/40 hover:bg-[#25D366] hover:text-white transition-colors duration-150 flex items-center justify-center gap-2"
                >
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Fragrance Details Modal */}
      <FragranceModal
        fragrance={selectedFragrance}
        whatsappNumber={settings.whatsapp}
        onClose={() => setSelectedFragrance(null)}
      />
    </PublicLayout>
  );
}
