'use client';

import { isDesignPreview } from '@/lib/firebase';

import { ReactNode, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import Header from './Header';
import BrandSignature from './BrandSignature';
import Footer from './Footer';
import WhatsAppButton from './WhatsAppButton';
import { useSettings } from '@/hooks/useSettings';
import { NAV_LINKS } from '@/lib/constants';
import type { SiteSettings } from '@/types';

interface PublicLayoutProps {
  children: ReactNode;
  initialSettings?: SiteSettings;
}

export default function PublicLayout({ children, initialSettings }: PublicLayoutProps) {
  const { settings } = useSettings(initialSettings);
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [openDrawerPath, setOpenDrawerPath] = useState<string | null>(null);
  const mobileMenuOpen = openDrawerPath === pathname;
  if (openDrawerPath !== null && !mobileMenuOpen) setOpenDrawerPath(null);

  const drawer = useRef<HTMLElement>(null);
  const pageContent = useRef<HTMLDivElement>(null);

  // Close on Escape and prevent background scroll when drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpenDrawerPath(null); };
    const focusable = () => Array.from(drawer.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDrawerPath(null);
      if (e.key === 'Tab') {
        const elements = focusable();
        const first = elements[0], last = elements[elements.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && (document.activeElement === first || !drawer.current?.contains(document.activeElement))) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !drawer.current?.contains(document.activeElement))) {
          e.preventDefault(); first.focus();
        }
      }
    };
    focusable()[0]?.focus();
    if (pageContent.current) pageContent.current.inert = true;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();
    const content = pageContent.current;
    return () => {
      if (content) content.inert = false;
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      desktop.removeEventListener('change', closeOnDesktop);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [mobileMenuOpen]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--color-dark-bg)]">
      {/* Mobile Push Side Navigation Drawer */}
      <aside
        ref={drawer}
        id="mobile-push-nav"
        role="dialog"
        aria-modal={mobileMenuOpen ? true : undefined}
        inert={!mobileMenuOpen}
        aria-label="Mobile Navigation"
        aria-hidden={!mobileMenuOpen}
        className={`brand-dark lg:hidden fixed top-0 right-0 bottom-0 z-40 w-[min(272px,85vw)] bg-[var(--color-dark-bg)] text-[var(--color-on-dark)] border-l border-[var(--color-dark-border)] flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[var(--color-dark-border)] flex items-center justify-between">
          <BrandSignature settings={settings} tone="dark" />
          <button
            type="button"
            onClick={() => setOpenDrawerPath(null)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--color-dark-subtle)] hover:text-white hover:bg-[var(--color-dark-surface)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-ink)]"
            tabIndex={mobileMenuOpen ? 0 : -1}
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpenDrawerPath(null)}
                tabIndex={mobileMenuOpen ? 0 : -1}
                className={`min-h-[44px] flex items-center px-3.5 rounded-lg text-sm font-medium tracking-wide transition-colors ${
                  isActive
                    ? 'brand-action font-semibold'
                    : 'text-[var(--color-dark-muted)] hover:bg-[var(--color-dark-surface)] hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-[var(--color-dark-border)] space-y-2.5">
          <Link
            href="/contact"
            onClick={() => setOpenDrawerPath(null)}
            tabIndex={mobileMenuOpen ? 0 : -1}
            className="w-full min-h-[44px] flex items-center justify-center rounded-lg text-xs font-medium tracking-wide uppercase brand-action transition-colors"
          >
            Get a Free Quote
          </Link>
        </div>
      </aside>

      {/* Pushed Page Container */}
      <div
        className={`relative z-10 min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-primary-text)] font-sans transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileMenuOpen ? '-translate-x-[min(272px,85vw)] lg:translate-x-0 shadow-2xl' : ''
        }`}
      >
        {/* Tap-to-close overlay on pushed content */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/25"
            onClick={() => setOpenDrawerPath(null)}
            aria-hidden="true"
          />
        )}

        <div ref={pageContent} className="flex min-h-screen flex-1 flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3 focus:text-black">Skip to content</a>
        <Header
          settings={settings}
          mobileMenuOpen={mobileMenuOpen}
          onMenuToggle={() => setOpenDrawerPath(mobileMenuOpen ? null : pathname)}
        />
        <main id="main-content" tabIndex={-1} className={`flex-1 ${isHome ? (isDesignPreview ? 'pt-[72px]' : 'pt-0') : 'pt-20 sm:pt-24 md:pt-28'}`}>
          {isDesignPreview && <p role="status" className="bg-amber-100 text-amber-950 text-center text-sm p-2">Design preview — sample content only. Inquiries are not active.</p>}
          {children}
        </main>
        <Footer settings={settings} />
        <WhatsAppButton
          whatsappNumber={settings.whatsapp}
          defaultMessage={settings.whatsappMessage}
        />
        </div>
      </div>
    </div>
  );
}
