'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Maximize2,
  Share2,
  PhoneCall,
  ArrowRight,
  BadgeCheck,
  Sparkles,
  Check,
} from 'lucide-react';
import { formatINR } from '@/lib/constants';
import type { PublicProperty } from '@/lib/marketplace-queries';

interface PropertyCardProps {
  property: PublicProperty;
  onRequestCallback: (property: PublicProperty) => void;
}

export default function PropertyCard({ property, onRequestCallback }: PropertyCardProps) {
  const [copied, setCopied] = useState(false);

  const primaryImage = property.images?.[0]?.public_url;
  const listingBadge =
    property.listing_type === 'sale'
      ? 'For Sale'
      : property.listing_type === 'rent'
      ? 'For Rent'
      : 'For Lease';

  const listingColor =
    property.listing_type === 'sale'
      ? 'bg-[#123B68] text-white'
      : property.listing_type === 'rent'
      ? 'bg-[#168C91] text-white'
      : 'bg-[#43877D] text-white';

  async function handleShare() {
    const shareUrl = `${window.location.origin}/property-bazaar/property/${property.slug}/`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `${property.title} in ${property.public_location_summary}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden apr-card-shadow flex flex-col hover:-translate-y-1 transition duration-200">
      {/* Media */}
      <div className="relative h-52 bg-slate-200 overflow-hidden">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={property.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#123B68] to-[#2785A8] flex flex-col items-center justify-center text-white p-4 text-center">
            <span className="text-sm font-bold">{property.category?.name || 'Bhadohi Property'}</span>
            <span className="text-xs text-sky-200 mt-1">{property.property_code}</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow ${listingColor}`}>
            {listingBadge}
          </span>
          {property.is_featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400 text-slate-900 shadow">
              <Sparkles className="w-3 h-3" />
              Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleShare}
          title="Share property link"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-[#123B68] shadow transition"
          aria-label="Share property"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
        </button>

        {property.is_apr_verified && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/95 text-white text-[11px] font-bold shadow">
            <BadgeCheck className="w-3.5 h-3.5" />
            <span>Verified</span>
          </div>
        )}

        <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-slate-900/75 text-white text-[10px] font-mono">
          {property.property_code}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2785A8]">
            {property.category?.name || 'Property'}
          </span>
          <span className="text-[10px] font-semibold text-slate-500">
            {property.ownership_type === 'apr_owned' ? 'APR Project' : 'Listed by Owner'}
          </span>
        </div>

        <Link href={`/property-bazaar/property/${property.slug}/`} className="group">
          <h3 className="text-base font-extrabold text-[#123B68] group-hover:text-[#2785A8] transition line-clamp-2 mb-2">
            {property.title}
          </h3>
        </Link>

        <div className="space-y-1.5 text-xs text-slate-600 mb-4">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#168C91] shrink-0" />
            <span className="line-clamp-1">{property.public_location_summary}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-[#2785A8] shrink-0" />
            <span>
              <strong>{Number(property.area_value).toLocaleString('en-IN')}</strong> {property.area_unit}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-400">
                {property.listing_type === 'sale' ? 'Price' : 'Rent / Lease'}
              </div>
              <div className="text-xl font-extrabold text-[#168C91]">
                {formatINR(property.public_price)}
              </div>
            </div>
            {property.price_negotiable && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                Negotiable
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/property-bazaar/property/${property.slug}/`}
              className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl border border-[#123B68] text-[#123B68] font-bold text-xs hover:bg-[#123B68] hover:text-white transition"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => onRequestCallback(property)}
              className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-[#168C91] text-white font-bold text-xs hover:bg-[#43877D] transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Request Callback</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
