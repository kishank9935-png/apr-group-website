import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import BuyFiltersClient from '@/components/BuyFiltersClient';
import PropertyGridWithCallback from '@/components/PropertyGridWithCallback';
import {
  getBhadohiLocations,
  getPublicCategories,
  getPublicProperties,
} from '@/lib/marketplace-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buy Property in Bhadohi — Property Bazaar',
  description:
    'Browse all approved and available houses, plots, shops, commercial properties, flats, and agricultural land for sale, rent, or lease in Bhadohi, Uttar Pradesh.',
  alternates: { canonical: '/property-bazaar/buy/' },
};

export default async function BuyPropertyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const getParam = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : '');

  const page = Math.max(1, Number(getParam('page')) || 1);
  const limit = 12;

  const filters = {
    q: getParam('q'),
    locality: getParam('locality'),
    category: getParam('category'),
    listing_type: getParam('listing_type'),
    min_budget: getParam('min_budget'),
    max_budget: getParam('max_budget'),
    min_size: getParam('min_size'),
    max_size: getParam('max_size'),
    sort: (getParam('sort') as 'newest' | 'price_asc' | 'price_desc') || 'newest',
  };

  const [categories, locations, listings] = await Promise.all([
    getPublicCategories(),
    getBhadohiLocations(),
    getPublicProperties({
      q: filters.q || undefined,
      locality: filters.locality || undefined,
      categorySlug: filters.category || undefined,
      listingType: filters.listing_type || undefined,
      minBudget: filters.min_budget ? Number(filters.min_budget) : undefined,
      maxBudget: filters.max_budget ? Number(filters.max_budget) : undefined,
      minSize: filters.min_size ? Number(filters.min_size) : undefined,
      maxSize: filters.max_size ? Number(filters.max_size) : undefined,
      sort: filters.sort,
      page,
      limit,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(listings.total / limit));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />

      <main className="flex-1 py-10 max-w-7xl w-full mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D5E63]">
              Bhadohi, Uttar Pradesh · Approved Listings Only
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123B68]">
              Buy, Rent &amp; Lease Properties in Bhadohi
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Showing {listings.items.length} of {listings.total} approved and currently available properties.
            </p>
          </div>
          <Link
            href="/property-bazaar/sell/"
            className="px-5 py-2.5 rounded-xl bg-[#0D5E63] text-white font-bold text-sm hover:bg-[#43877D] transition shrink-0"
          >
            + List Your Property Free
          </Link>
        </div>

        <BuyFiltersClient
          categories={categories}
          locations={locations}
          initial={filters}
        />

        <PropertyGridWithCallback properties={listings.items} />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              const params = new URLSearchParams();
              Object.entries(filters).forEach(([k, v]) => {
                if (v && !(k === 'sort' && v === 'newest')) params.set(k, v);
              });
              params.set('page', String(p));
              return (
                <Link
                  key={p}
                  href={`/property-bazaar/buy/?${params.toString()}`}
                  className={`px-4 py-2 rounded-lg text-sm font-bold border ${
                    p === page
                      ? 'bg-[#123B68] text-white border-[#123B68]'
                      : 'bg-white text-[#123B68] border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
