'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Filter, RotateCcw, Search } from 'lucide-react';
import type { PublicLocation, PublicPropertyCategory } from '@/lib/marketplace-queries';

interface BuyFiltersClientProps {
  categories: PublicPropertyCategory[];
  locations: PublicLocation[];
  initial: {
    q: string;
    locality: string;
    category: string;
    listing_type: string;
    min_budget: string;
    max_budget: string;
    min_size: string;
    max_size: string;
    sort: string;
  };
}

export default function BuyFiltersClient({
  categories,
  locations,
  initial,
}: BuyFiltersClientProps) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [locality, setLocality] = useState(initial.locality);
  const [category, setCategory] = useState(initial.category);
  const [listingType, setListingType] = useState(initial.listing_type);
  const [minBudget, setMinBudget] = useState(initial.min_budget);
  const [maxBudget, setMaxBudget] = useState(initial.max_budget);
  const [minSize, setMinSize] = useState(initial.min_size);
  const [maxSize, setMaxSize] = useState(initial.max_size);
  const [sort, setSort] = useState(initial.sort || 'newest');

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (locality) params.set('locality', locality);
    if (category) params.set('category', category);
    if (listingType) params.set('listing_type', listingType);
    if (minBudget) params.set('min_budget', minBudget);
    if (maxBudget) params.set('max_budget', maxBudget);
    if (minSize) params.set('min_size', minSize);
    if (maxSize) params.set('max_size', maxSize);
    if (sort && sort !== 'newest') params.set('sort', sort);
    const qs = params.toString();
    router.push(qs ? `/property-bazaar/buy/?${qs}` : '/property-bazaar/buy/');
  }

  function resetFilters() {
    setQ('');
    setLocality('');
    setCategory('');
    setListingType('');
    setMinBudget('');
    setMaxBudget('');
    setMinSize('');
    setMaxSize('');
    setSort('newest');
    router.push('/property-bazaar/buy/');
  }

  return (
    <form
      onSubmit={applyFilters}
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 font-bold text-[#123B68] text-sm">
          <Filter className="w-4 h-4 text-[#2785A8]" />
          <span>Filter Bhadohi Properties</span>
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#123B68]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="buy-q" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Keyword / Property ID
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              id="buy-q"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title, locality or APR-PB..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="buy-locality" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Location in Bhadohi
          </label>
          <select
            id="buy-locality"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Bhadohi Localities</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.locality_name}>
                {loc.locality_name} {loc.pin_code ? `(${loc.pin_code})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="buy-category" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Property Category
          </label>
          <select
            id="buy-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="buy-listing-type" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Listing Type
          </label>
          <select
            id="buy-listing-type"
            value={listingType}
            onChange={(e) => setListingType(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">Sale, Rent &amp; Lease</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
            <option value="lease">For Lease</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
        <div>
          <label htmlFor="buy-min-budget" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Min Budget (₹)
          </label>
          <input
            id="buy-min-budget"
            type="number"
            min="0"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            placeholder="e.g. 500000"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label htmlFor="buy-max-budget" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Max Budget (₹)
          </label>
          <input
            id="buy-max-budget"
            type="number"
            min="0"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="e.g. 5000000"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label htmlFor="buy-min-size" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Min Size (Sq. Ft.)
          </label>
          <input
            id="buy-min-size"
            type="number"
            min="0"
            value={minSize}
            onChange={(e) => setMinSize(e.target.value)}
            placeholder="e.g. 600"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label htmlFor="buy-max-size" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Max Size (Sq. Ft.)
          </label>
          <input
            id="buy-max-size"
            type="number"
            min="0"
            value={maxSize}
            onChange={(e) => setMaxSize(e.target.value)}
            placeholder="e.g. 5000"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="buy-sort" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
            Sort By
          </label>
          <select
            id="buy-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="newest">Newest Listings</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm transition"
        >
          Apply Filters
        </button>
      </div>
    </form>
  );
}
