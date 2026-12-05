import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ExternalLink,
  Star,
} from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import SubmittedFeedbackForm from '@/components/SubmittedFeedbackForm';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Property Submitted Successfully — APR Property Bazaar',
  robots: { index: false, follow: false },
};

export default async function PropertySubmittedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const propertyCode = typeof sp.code === 'string' ? sp.code : 'Pending Assignment';
  const propertyId = typeof sp.pid === 'string' ? sp.pid : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-3xl w-full mx-auto space-y-8">
        {/* Confirmation Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-7 sm:p-9 text-center space-y-5">
          <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
          <div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase">
              <Clock className="w-3.5 h-3.5" />
              <span>Pending Admin Approval</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123B68] mt-3">
              Your Property Has Been Submitted!
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-xl mx-auto">
              Thank you for listing your Bhadohi property on APR Property Bazaar. Your submission has been saved securely in our system.
            </p>
          </div>

          <div className="inline-block px-6 py-3 rounded-xl bg-sky-50 border border-sky-200">
            <div className="text-[11px] uppercase font-bold text-[#2785A8]">Assigned Property ID</div>
            <div className="text-xl font-mono font-extrabold text-[#123B68]">{propertyCode}</div>
          </div>

          <div className="text-left bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-2">
            <h2 className="text-sm font-extrabold text-[#123B68]">What Happens Next?</h2>
            <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <li>1. Our Admin team verifies your Bhadohi location, details, photos, and any optional documents you attached.</li>
              <li>2. Your listing will remain private under <strong>Pending</strong> status until Admin approval.</li>
              <li>3. Once approved, you will receive an in-app notification on your Seller Dashboard and your property will go live on <strong>Buy Now</strong>.</li>
              <li>4. Remember: there is zero listing fee. APR earns commission only when a deal is successfully finalized.</li>
            </ul>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/property-bazaar/dashboard/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Go to Seller Dashboard</span>
            </Link>
            <Link
              href="/property-bazaar/sell/"
              className="px-6 py-3 rounded-xl border border-slate-300 text-[#123B68] font-bold text-sm hover:bg-slate-50 transition"
            >
              Submit Another Property
            </Link>
          </div>
        </div>

        {/* Optional Website Feedback Form */}
        <SubmittedFeedbackForm propertyId={propertyId} />

        {/* Separate Optional Google Review Link */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#123B68]">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>Optional: Share Your Experience on Google</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Posting a Google review is completely optional and never affects your property approval or timeline.
            </p>
          </div>
          <a
            href={SITE_CONFIG.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 font-bold text-xs hover:bg-amber-100 shrink-0"
          >
            <span>Leave a Google Review</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
