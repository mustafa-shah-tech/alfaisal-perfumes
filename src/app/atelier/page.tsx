'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Droplets, Inbox, LayoutTemplate, Package, Palette, Settings } from 'lucide-react';
import { getInquiries, getFragrances, getPortfolio } from '@/lib/firestore';
import { Inquiry, Fragrance, PortfolioItem } from '@/types';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [fragrances, setFragrances] = useState<Fragrance[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [inqData, fragData, portData] = await Promise.all([
          getInquiries(),
          getFragrances(false),
          getPortfolio(false),
        ]);
        setInquiries(inqData);
        setFragrances(fragData);
        setPortfolio(portData);
      } catch (err) {
        console.warn('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const unreadInquiries = inquiries.filter((i) => !i.read);
  const recentInquiries = inquiries.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="brand-texture bg-white rounded-brand-panel p-8 border border-borders shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-ink)]">
            Management Overview
          </span>
          <h2 className="font-serif text-3xl font-bold text-[var(--color-primary-text)] mt-1">
            Welcome to Alfaisal Perfumes
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-secondary-text)] mt-1">
            Review incoming quote submissions, update catalog fragrances, and manage your private-label website.
          </p>
        </div>
        <Link
          href="/atelier/inquiries"
          className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider brand-action transition-colors whitespace-nowrap shadow-sm"
        >
          View All Inquiries →
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Inquiries */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--color-borders)] shadow-sm">
          <span className="text-xs font-semibold text-[var(--color-secondary-text)] uppercase tracking-wider block mb-1">
            Total Inquiries
          </span>
          <span className="font-serif text-4xl font-bold text-[var(--color-primary-text)]">
            {loading ? '...' : inquiries.length}
          </span>
          <span className="text-[11px] text-[var(--color-secondary-text)] block mt-1">
            Quote consultation requests
          </span>
        </div>

        {/* Unread Inquiries */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--color-borders)] shadow-sm">
          <span className="text-xs font-semibold text-[var(--color-secondary-text)] uppercase tracking-wider block mb-1">
            New / Unread
          </span>
          <span className="font-serif text-4xl font-bold text-red-600">
            {loading ? '...' : unreadInquiries.length}
          </span>
          <span className="text-[11px] text-[var(--color-secondary-text)] block mt-1">
            Awaiting response
          </span>
        </div>

        {/* Active Fragrances */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--color-borders)] shadow-sm">
          <span className="text-xs font-semibold text-[var(--color-secondary-text)] uppercase tracking-wider block mb-1">
            Fragrance Library
          </span>
          <span className="font-serif text-4xl font-bold text-[var(--color-primary-text)]">
            {loading ? '...' : fragrances.length}
          </span>
          <span className="text-[11px] text-[var(--color-secondary-text)] block mt-1">
            Active formulations
          </span>
        </div>

        {/* Portfolio Showcase */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--color-borders)] shadow-sm">
          <span className="text-xs font-semibold text-[var(--color-secondary-text)] uppercase tracking-wider block mb-1">
            Portfolio Brands
          </span>
          <span className="font-serif text-4xl font-bold text-[var(--color-primary-text)]">
            {loading ? '...' : portfolio.length}
          </span>
          <span className="text-[11px] text-[var(--color-secondary-text)] block mt-1">
            Brands displayed
          </span>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="bg-white rounded-3xl p-8 border border-[var(--color-borders)] shadow-sm">
        <h3 className="font-serif text-xl font-bold text-[var(--color-primary-text)] mb-6">
          Quick Management Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Inquiries Inbox', href: '/atelier/inquiries', Icon: Inbox },
            { label: 'Site Settings', href: '/atelier/settings', Icon: Settings },
            { label: 'Edit Fragrances', href: '/atelier/fragrances', Icon: Droplets },
            { label: 'Packaging Options', href: '/atelier/packaging', Icon: Package },
            { label: 'Home Content', href: '/atelier/home-content', Icon: LayoutTemplate },
            { label: 'Theme Colors', href: '/atelier/theme', Icon: Palette },
          ].map(({ Icon, href, label }) => (
            <Link
              key={href}
              href={href}
              className="p-4 rounded-2xl border border-[var(--color-borders)] hover:border-[var(--color-accent)] bg-[var(--color-background)]/60 hover:bg-[var(--color-background)] text-center transition-all group"
            >
              <Icon aria-hidden="true" strokeWidth={1.5} className="mx-auto mb-2 size-5 text-[var(--color-accent-ink)]" />
              <span className="text-xs font-semibold text-[var(--color-primary-text)] group-hover:text-[var(--color-accent-ink)] transition-colors">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Inquiries List */}
      <div className="bg-white rounded-3xl p-8 border border-[var(--color-borders)] shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-serif text-xl font-bold text-[var(--color-primary-text)]">
              Recent Quote Requests
            </h3>
            <p className="text-xs text-[var(--color-secondary-text)]">
              Latest submissions received from prospective brand owners
            </p>
          </div>
          <Link
            href="/atelier/inquiries"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-ink)] hover:underline"
          >
            Open Inbox →
          </Link>
        </div>

        {recentInquiries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--color-borders)] text-[var(--color-secondary-text)] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Brand / Company</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-borders)]/60">
                {recentInquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[var(--color-background)]/60 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-[var(--color-primary-text)]">
                      <div className="flex items-center gap-2">
                        {!inq.read && (
                          <span className="w-2 h-2 rounded-full bg-red-600 flex-shrink-0" title="Unread" />
                        )}
                        <div>
                          <p className="font-semibold">{inq.fullName}</p>
                          <p className="text-[11px] text-[var(--color-secondary-text)]">{inq.phone || inq.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--color-secondary-text)]">{inq.businessName || '—'}</td>
                    <td className="py-3.5 px-4 text-[var(--color-secondary-text)]">{inq.quantity || '—'}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[var(--color-accent)]/15 text-[var(--color-accent-ink)]">
                        {inq.status || 'New'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--color-secondary-text)]">
                      {inq.createdAt ? formatDate(inq.createdAt) : 'Recent'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href="/atelier/inquiries"
                        className="text-xs font-semibold text-[var(--color-accent-ink)] hover:underline"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 bg-[var(--color-background)]/40 rounded-2xl border border-dashed border-[var(--color-borders)]">
            <p className="text-xs text-[var(--color-secondary-text)]">
              No quote inquiries received yet. They will appear here automatically when visitors submit the contact form.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
