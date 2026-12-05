import React from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export default function PropertyNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <h1 className="text-2xl font-extrabold text-[#123B68]">Property Not Available</h1>
          <p className="text-sm text-slate-600">
            This property listing may have been sold, rented, placed on hold, or is still pending Admin approval.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/property-bazaar/buy/"
              className="px-5 py-2.5 rounded-xl bg-[#123B68] text-white font-bold text-sm"
            >
              Browse Available Bhadohi Properties
            </Link>
            <Link
              href="/property-bazaar/"
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-[#123B68] font-bold text-sm"
            >
              Marketplace Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
