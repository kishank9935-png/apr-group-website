import React from 'react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import SellPropertyWizard from '@/components/SellPropertyWizard';
import { getAuthContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getBhadohiLocations, getPublicCategories } from '@/lib/marketplace-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sell / List Your Property in Bhadohi — Property Bazaar',
  description:
    'Submit your residential house, plot, shop, commercial property, or agricultural land in Bhadohi with zero listing fee.',
  alternates: { canonical: '/property-bazaar/sell/' },
};

export default async function SellPropertyPage() {
  const auth = await getAuthContext();
  if (!auth) {
    redirect('/property-bazaar/login/?next=/property-bazaar/sell/');
  }

  if (auth.isBlocked) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <SiteHeader showBazaarSubnav />
        <main className="flex-1 py-16 px-4 max-w-xl mx-auto text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-red-700">Seller Account Suspended</h1>
          <p className="text-sm text-slate-600">
            Your seller account is currently suspended and cannot submit new listings. Please contact APR Group Admin for assistance.
          </p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const supabase = await createClient();
  const [categories, locations, agreementRes] = await Promise.all([
    getPublicCategories(),
    getBhadohiLocations(),
    supabase
      .from('seller_agreements')
      .select('id, version, title, summary, full_terms, default_commission_terms')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single(),
  ]);

  const agreement = agreementRes.data || {
    id: '',
    version: 'v1.0',
    title: 'APR Group Property Bazaar Seller Listing & Commission Agreement',
    summary: 'Zero listing fee, zero registration fee. Commission applies only when a deal closes.',
    full_terms: 'Zero upfront fees. Commission applies only on deal finalization.',
    default_commission_terms: 'Agreed facilitation commission upon deal finalization.',
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />
      <main className="flex-1 py-10 px-4 sm:px-6 max-w-5xl w-full mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-teal-50 text-[#168C91] text-xs font-bold uppercase tracking-wider mb-2">
            Zero Listing Fee · Bhadohi Only
          </span>
          <h1 className="text-3xl font-extrabold text-[#123B68]">Sell or List Your Property</h1>
          <p className="text-sm text-slate-500 mt-1">
            Submit your property securely. Every listing is reviewed by our Admin team before going live on Buy Now.
          </p>
        </div>

        <SellPropertyWizard
          userId={auth.user.id}
          initialProfile={{
            fullName: auth.fullName,
            phone: auth.phone,
            email: auth.user.email || '',
          }}
          categories={categories}
          locations={locations}
          agreement={agreement}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
