import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Maximize2,
  BadgeCheck,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Tag,
} from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyDetailClient from '@/components/PropertyDetailClient';
import PropertyGridWithCallback from '@/components/PropertyGridWithCallback';
import {
  getPublicPropertyBySlug,
  getSimilarPublicProperties,
} from '@/lib/marketplace-queries';
import { SITE_CONFIG, formatINR } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);

  if (!property) {
    return {
      title: 'Property Not Available',
      robots: { index: false, follow: false },
    };
  }

  const priceText = property.public_price ? formatINR(property.public_price) : 'Price on Request';
  const title = `${property.title} in ${property.locality}, Bhadohi`;
  const description = `${property.category?.name || 'Property'} (${property.area_value} ${property.area_unit}) at ${property.public_location_summary} — ${priceText}. Listed on APR Group Property Bazaar.`;
  const ogImg = property.images?.[0]?.public_url || '/images/apr-group-of-company-logo.png';

  return {
    title,
    description,
    alternates: { canonical: `/property-bazaar/property/${property.slug}/` },
    openGraph: {
      title,
      description,
      url: `${SITE_CONFIG.siteUrl}/property-bazaar/property/${property.slug}/`,
      images: [{ url: ogImg }],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const similar = await getSimilarPublicProperties(property.category_id, property.id);

  const listingLabel =
    property.listing_type === 'sale'
      ? 'For Sale'
      : property.listing_type === 'rent'
      ? 'For Rent'
      : 'For Lease';

  const featureEntries = Object.entries(property.features || {}).filter(
    ([, val]) => val !== null && val !== undefined && val !== ''
  );

  // Public-safe JSON-LD (zero seller private details, zero commission, zero original price)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: `${SITE_CONFIG.siteUrl}/property-bazaar/property/${property.slug}/`,
    image: property.images?.map((i) => i.public_url) || [],
    offers: property.public_price
      ? {
          '@type': 'Offer',
          price: property.public_price,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        }
      : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.locality,
      addressRegion: 'Uttar Pradesh',
      postalCode: property.pin_code,
      addressCountry: 'IN',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />

      <main className="flex-1 py-8 max-w-7xl w-full mx-auto px-4 sm:px-6 space-y-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <div>
          <Link
            href="/property-bazaar/buy/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2785A8] hover:text-[#123B68]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Bhadohi Properties</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Gallery & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <PropertyDetailClient property={property} />

            {/* Description */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h2 className="text-xl font-extrabold text-[#123B68]">Property Overview</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>

              {featureEntries.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-[#123B68] mb-3">
                    Specifications &amp; Features
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {featureEntries.map(([key, val]) => (
                      <div key={key} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="text-[11px] uppercase font-bold text-slate-400">
                          {key.replace(/_/g, ' ')}
                        </div>
                        <div className="text-sm font-bold text-[#123B68] mt-0.5">
                          {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary & Safety Box */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#123B68] text-white text-xs font-bold">
                  {listingLabel}
                </span>
                <span className="px-3 py-1 rounded-full bg-sky-50 text-[#2785A8] text-xs font-bold">
                  {property.category?.name}
                </span>
                {property.is_featured && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-bold">
                    <Sparkles className="w-3 h-3" />
                    Featured
                  </span>
                )}
                {property.is_apr_verified && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <div>
                <div className="text-xs font-mono text-slate-500 mb-1">
                  Property ID: <strong>{property.property_code}</strong>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123B68] leading-snug">
                  {property.title}
                </h1>
              </div>

              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                <div className="text-xs font-bold uppercase text-teal-800">
                  {property.listing_type === 'sale' ? 'Public Price' : 'Public Rent / Lease'}
                </div>
                <div className="text-3xl font-extrabold text-[#168C91] mt-0.5">
                  {formatINR(property.public_price)}
                </div>
                {property.price_negotiable && (
                  <span className="inline-block mt-1 text-xs font-semibold text-teal-700">
                    Price Negotiable
                  </span>
                )}
              </div>

              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#168C91] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase">Public Location</div>
                    <div className="font-semibold text-[#123B68]">{property.public_location_summary}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Maximize2 className="w-4 h-4 text-[#2785A8] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase">Property Area</div>
                    <div className="font-semibold text-[#123B68]">
                      {Number(property.area_value).toLocaleString('en-IN')} {property.area_unit}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Tag className="w-4 h-4 text-[#43877D] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase">Listing Ownership</div>
                    <div className="font-semibold text-[#123B68]">
                      {property.ownership_type === 'apr_owned'
                        ? 'APR Group Company-Owned Project'
                        : 'Independent Third-Party Seller (Facilitated by APR)'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#123B68]">
                  <ShieldCheck className="w-4 h-4 text-[#168C91]" />
                  <span>Buyer Protection &amp; Marketplace Notice</span>
                </div>
                <p>
                  {property.ownership_type === 'apr_owned'
                    ? 'This property is directly developed by APR Group of Company.'
                    : 'This property is listed by a third-party seller on Property Bazaar. APR acts solely as a marketplace facilitator. Click "Request a Callback" above to arrange an inspection through our team.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <section className="pt-6 border-t border-slate-200">
            <h2 className="text-2xl font-extrabold text-[#123B68] mb-6">
              Similar Properties in Bhadohi
            </h2>
            <PropertyGridWithCallback properties={similar} />
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
