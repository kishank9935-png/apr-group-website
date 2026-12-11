import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Search,
  ShoppingBag,
  Tag,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Home,
  MapPin,
  Store,
  Trees,
  Building,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyGridWithCallback from '@/components/PropertyGridWithCallback';
import {
  getBhadohiLocations,
  getCategoryListingCounts,
  getPublicCategories,
  getPublicProperties,
} from '@/lib/marketplace-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Property Bazaar — Buy, Sell & List Your Property in Bhadohi',
  description:
    'Bhadohi’s trusted real estate marketplace by APR Group. Buy verified houses, plots, shops, commercial spaces, agricultural land, and flats in Bhadohi, or list your property with zero listing fee.',
  alternates: { canonical: '/property-bazaar/' },
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'residential-house': <Home className="w-6 h-6 text-[#2785A8]" />,
  'residential-land-plot': <MapPin className="w-6 h-6 text-[#168C91]" />,
  'commercial-shop': <Store className="w-6 h-6 text-[#123B68]" />,
  'commercial-property': <Building2 className="w-6 h-6 text-[#43877D]" />,
  'agricultural-land': <Trees className="w-6 h-6 text-emerald-700" />,
  'flat-apartment': <Building className="w-6 h-6 text-[#2785A8]" />,
};

export default async function PropertyBazaarHomePage() {
  const [categories, locations, latestProps, counts] = await Promise.all([
    getPublicCategories(),
    getBhadohiLocations(),
    getPublicProperties({ limit: 6, sort: 'newest' }),
    getCategoryListingCounts(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav showAdminLink />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pb-gradient-hero text-white py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-teal-200 text-xs font-bold uppercase tracking-wider mb-5">
                APR Group Marketplace · Bhadohi, Uttar Pradesh
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
                Buy, Sell &amp; List Your Property
              </h1>
              <p className="text-slate-100 text-base sm:text-lg leading-relaxed mb-8">
                Discover Admin-reviewed houses, plots, shops, commercial spaces, and farmland across Bhadohi — or list your property free with zero upfront fees.
              </p>

              {/* Two Primary Actions */}
              <div className="flex flex-wrap justify-center gap-4 mb-10">
                <Link
                  href="/property-bazaar/buy/"
                  data-ga-event="buy_button_click"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#123B68] font-extrabold text-sm hover:bg-sky-50 transition shadow-lg"
                >
                  <ShoppingBag className="w-4 h-4 text-[#2785A8]" />
                  <span>Buy</span>
                </Link>
                <Link
                  href="/property-bazaar/sell/"
                  data-ga-event="sell_button_click"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#0D5E63] border border-white/25 text-white font-extrabold text-sm hover:bg-[#43877D] transition shadow-lg"
                >
                  <Tag className="w-4 h-4" />
                  <span>Sell</span>
                </Link>
              </div>
            </div>

            {/* Search Bar */}
            <form
              action="/property-bazaar/buy/"
              method="get"
              className="max-w-4xl mx-auto bg-white rounded-2xl p-4 sm:p-5 shadow-2xl grid grid-cols-1 sm:grid-cols-4 gap-3 text-slate-800"
            >
              <div>
                <label htmlFor="pb-locality" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Bhadohi Locality
                </label>
                <select
                  id="pb-locality"
                  name="locality"
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">All Bhadohi Areas</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.locality_name}>
                      {loc.locality_name} {loc.pin_code ? `(${loc.pin_code})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pb-category" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Property Category
                </label>
                <select
                  id="pb-category"
                  name="category"
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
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
                <label htmlFor="pb-max-budget" className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Max Budget
                </label>
                <select
                  id="pb-max-budget"
                  name="max_budget"
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Any Budget</option>
                  <option value="1000000">Up to ₹10 Lakh</option>
                  <option value="2000000">Up to ₹20 Lakh</option>
                  <option value="3500000">Up to ₹35 Lakh</option>
                  <option value="5000000">Up to ₹50 Lakh</option>
                  <option value="10000000">Up to ₹1 Crore</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-11 rounded-lg bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Property</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Latest Approved Listings */}
        <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0D5E63]">
                Live Bhadohi Inventory
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123B68]">
                Latest Approved Properties
              </h2>
            </div>
            <Link
              href="/property-bazaar/buy/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#176484] hover:text-[#123B68]"
            >
              <span>Browse All Available Properties ({latestProps.total})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <PropertyGridWithCallback
            properties={latestProps.items}
            emptyTitle="New Bhadohi listings are being reviewed"
            emptySubtitle="Be the first to list your Bhadohi house, plot, shop, or farmland for free — or check back shortly as Admin approves new properties."
          />
        </section>

        {/* Property Categories */}
        <section className="py-14 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123B68] mb-2">
                Browse by Property Category
              </h2>
              <p className="text-sm text-slate-500">
                Residential, commercial, and agricultural opportunities exclusively inside Bhadohi district.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/property-bazaar/buy/?category=${cat.slug}`}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-[#2785A8] transition text-center flex flex-col items-center"
                >
                  <div className="w-12 h-12 rounded-xl bg-white shadow-xs flex items-center justify-center mb-3">
                    {CATEGORY_ICONS[cat.slug] || <Building2 className="w-6 h-6 text-[#123B68]" />}
                  </div>
                  <h3 className="text-sm font-bold text-[#123B68] mb-1">{cat.name}</h3>
                  <span className="text-xs font-semibold text-[#0D5E63]">
                    {counts[cat.id] || 0} Available
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works & Seller CTA */}
        <section className="py-14 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123B68] mb-2">
                How Property Bazaar Works
              </h2>
              <p className="text-sm text-slate-500">
                Simple, protected, and transparent coordination for Bhadohi property owners and buyers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                {
                  step: '01',
                  title: 'Submit Your Listing Free',
                  desc: 'Register as a seller in seconds and submit your Bhadohi property details, photos, and optional verification documents with ₹0 listing fee.',
                },
                {
                  step: '02',
                  title: 'Admin Review & Approval',
                  desc: 'Our team reviews every submission for Bhadohi eligibility and clarity before publishing it on Buy.',
                },
                {
                  step: '03',
                  title: 'Managed Buyer Callbacks',
                  desc: 'Buyers click Request a Callback instead of calling sellers directly. APR coordinates genuine enquiries and earns commission only when a deal closes.',
                },
              ].map((item) => (
                <div key={item.step} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-extrabold text-[#0D5E63] uppercase tracking-widest mb-2">
                    Step {item.step}
                  </div>
                  <h3 className="text-lg font-bold text-[#123B68] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Seller CTA Banner */}
            <div className="rounded-2xl bg-[#123B68] text-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-extrabold mb-2">
                  Own a Property in Bhadohi? List It for Free!
                </h3>
                <p className="text-sm text-slate-200 max-w-2xl">
                  Zero registration fee, zero listing charge, and no upfront commission. APR earns a transparent facilitation fee only when your property deal is successfully finalized.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/property-bazaar/signup/"
                  className="px-6 py-3 rounded-xl bg-[#0D5E63] hover:bg-[#43877D] text-white font-bold text-sm transition"
                >
                  Register as Seller
                </Link>
                <Link
                  href="/property-bazaar/sell/"
                  className="px-6 py-3 rounded-xl bg-white text-[#123B68] hover:bg-sky-50 font-bold text-sm transition"
                >
                  Submit Property Now
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Trust, Safety & Marketplace Disclaimer */}
        <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-[#123B68]">
                <ShieldCheck className="w-6 h-6 text-[#168C91]" />
                <h2 className="text-xl font-extrabold">Trust, Privacy &amp; Legal Safety</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#168C91] shrink-0 mt-0.5" />
                  <span><strong>Private Contact Protection:</strong> Seller and buyer mobile numbers are never published on public pages.</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#168C91] shrink-0 mt-0.5" />
                  <span><strong>Private Ownership Documents:</strong> Khatauni / registry uploads are stored privately and viewable only by authorized Admin reviewers.</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#168C91] shrink-0 mt-0.5" />
                  <span><strong>Clear Marketplace Distinction:</strong> Third-party listings belong to their respective owners and are facilitated by APR Group. APR-owned projects remain separately labeled.</span>
                </li>
              </ul>
            </div>

            {/* FAQ */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-[#123B68]">
                <HelpCircle className="w-6 h-6 text-[#2785A8]" />
                <h2 className="text-xl font-extrabold">Frequently Asked Questions</h2>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <h3 className="font-bold text-[#123B68]">Is there any fee to list my property on Property Bazaar?</h3>
                  <p className="text-slate-600 text-xs mt-0.5">
                    No. Seller registration and listing submission are 100% free. APR Group earns commission only when a deal is successfully finalized.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#123B68]">Which locations are accepted right now?</h3>
                  <p className="text-slate-600 text-xs mt-0.5">
                    Currently, Property Bazaar operates exclusively for properties located within Bhadohi district, Uttar Pradesh (including Gyanpur, Gopiganj, Aurai, Chauri, Suriyawan, and surrounding localities).
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-[#123B68]">How do buyers contact sellers?</h3>
                  <p className="text-slate-600 text-xs mt-0.5">
                    Buyers submit a &ldquo;Request a Callback&rdquo; form on any listing. Our property team verifies interest and coordinates site visits and negotiations privately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
