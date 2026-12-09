'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import BrandSignature from './BrandSignature';
import { isDesignPreview } from '@/lib/firebase';
import { usePathname } from 'next/navigation';
import { SiteSettings } from '@/types';
import { NAV_LINKS } from '@/lib/constants';

interface HeaderProps {
  settings: SiteSettings;
  mobileMenuOpen?: boolean;
  onMenuToggle?: () => void;
}

export default function Header({ settings, mobileMenuOpen = false, onMenuToggle }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const onHero = !isScrolled && pathname === '/' && !isDesignPreview;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        onHero
          ? 'brand-dark bg-dark-bg/30 text-[var(--color-on-dark)] py-5'
          : 'bg-background/95 text-primary-text backdrop-blur-md shadow-sm border-b border-borders py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group min-w-0 rounded-brand-control">
            <BrandSignature settings={settings} tone={onHero ? 'dark' : 'light'} />
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-4 xl:gap-7">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-xs xl:text-sm font-medium tracking-wide transition-colors duration-200 relative py-1.5 whitespace-nowrap ${
                    isActive
                      ? 'text-[var(--color-accent-ink)] font-semibold'
                      : onHero ? 'text-[var(--color-dark-muted)] hover:text-white' : 'text-secondary-text hover:text-primary-text'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-accent)] rounded-full animate-fadeIn" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action Button & Mobile Menu Trigger */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 min-h-[40px] rounded-lg text-xs font-medium tracking-wide uppercase brand-action transition-colors duration-150 whitespace-nowrap"
            >
              Get a Free Quote
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={onMenuToggle}
              className={`lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-current/5 ${mobileMenuOpen ? 'opacity-0' : ''}`}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-push-nav"
            >
              <svg
                className="w-6 h-6 transition-transform duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
