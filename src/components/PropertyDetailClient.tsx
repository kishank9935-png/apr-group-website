'use client';

import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  Share2,
  Flag,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import CallbackModal from '@/components/CallbackModal';
import { trackGaEvent } from '@/lib/analytics';
import type { PublicProperty } from '@/lib/marketplace-queries';

export default function PropertyDetailClient({ property }: { property: PublicProperty }) {
  const [activeImg, setActiveImg] = useState(0);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    trackGaEvent('property_detail_view', {
      property_code: property.property_code,
      locality: property.locality,
      listing_type: property.listing_type,
      category: property.category?.slug || 'property',
    });
  }, [property.property_code, property.locality, property.listing_type, property.category?.slug]);

  // Report state
  const [repName, setRepName] = useState('');
  const [repContact, setRepContact] = useState('');
  const [repReason, setRepReason] = useState('Incorrect location or price');
  const [repDetails, setRepDetails] = useState('');
  const [repStatus, setRepStatus] = useState('');
  const [repLoading, setRepLoading] = useState(false);

  const images = property.images || [];

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `${property.title} - ${property.public_location_summary}`,
          url,
        });
        return;
      } catch {
        // fallback
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRepLoading(true);
    setRepStatus('');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: property.id,
          reporter_name: repName,
          reporter_contact: repContact,
          reason: repReason,
          details: repDetails,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRepStatus('Thank you. Our team has received your report and will review it.');
        setRepName('');
        setRepContact('');
        setRepDetails('');
      } else {
        setRepStatus(data.error || 'Could not submit report.');
      }
    } catch {
      setRepStatus('Network error.');
    } finally {
      setRepLoading(false);
    }
  }

  return (
    <>
      {/* Image Gallery */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="relative h-72 sm:h-96 bg-slate-200">
          {images.length > 0 ? (
            <img
              src={images[activeImg]?.public_url}
              alt={`${property.title} image ${activeImg + 1}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#123B68] to-[#2785A8] flex flex-col items-center justify-center text-white">
              <div className="text-xl font-bold">{property.category?.name}</div>
              <div className="text-sm text-sky-200 mt-1">{property.property_code}</div>
            </div>
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveImg((prev) => (prev - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-[#123B68] shadow"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveImg((prev) => (prev + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-[#123B68] shadow"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="p-3 flex gap-2 overflow-x-auto bg-slate-50 border-t border-slate-200">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImg(i)}
                className={`w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                  i === activeImg ? 'border-[#168C91]' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img.public_url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons Bar */}
      <div className="flex flex-wrap gap-3 mt-5">
        <button
          type="button"
          onClick={() => setCallbackOpen(true)}
          className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white font-bold text-sm transition shadow"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Request a Callback</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-white border border-slate-300 text-[#123B68] font-bold text-sm hover:bg-slate-50 transition"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? 'Link Copied' : 'Share Property'}</span>
        </button>

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-white border border-slate-300 text-slate-600 font-semibold text-sm hover:text-red-600 hover:border-red-300 transition"
        >
          <Flag className="w-4 h-4" />
          <span>Report Listing</span>
        </button>
      </div>

      {/* Callback Modal */}
      <CallbackModal
        isOpen={callbackOpen}
        onClose={() => setCallbackOpen(false)}
        property={property}
      />

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#123B68] font-bold">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                <h3>Report Listing ({property.property_code})</h3>
              </div>
              <button onClick={() => setReportOpen(false)} className="text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reason *</label>
                <select
                  value={repReason}
                  onChange={(e) => setRepReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Incorrect location or price">Incorrect location or price</option>
                  <option value="Outside Bhadohi district">Outside Bhadohi district</option>
                  <option value="Already sold or unavailable">Already sold or unavailable</option>
                  <option value="Suspected duplicate or misleading info">Suspected duplicate or misleading info</option>
                  <option value="Other concern">Other concern</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name (Optional)</label>
                <input
                  type="text"
                  value={repName}
                  onChange={(e) => setRepName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Info (Optional)</label>
                <input
                  type="text"
                  value={repContact}
                  onChange={(e) => setRepContact(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Additional Details</label>
                <textarea
                  rows={3}
                  value={repDetails}
                  onChange={(e) => setRepDetails(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              {repStatus && <p className="text-xs font-semibold text-[#168C91]">{repStatus}</p>}
              <button
                type="submit"
                disabled={repLoading}
                className="w-full py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm"
              >
                {repLoading ? 'Submitting...' : 'Submit Report'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
