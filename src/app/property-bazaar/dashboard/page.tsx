import React from 'react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import SellerDashboardClient, {
  type SellerNotificationItem,
  type SellerPropertyItem,
} from '@/components/SellerDashboardClient';
import { getAuthContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getPublicCategories } from '@/lib/marketplace-queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Seller Dashboard — Property Bazaar',
  robots: { index: false, follow: false },
};

export default async function SellerDashboardPage() {
  const auth = await getAuthContext();
  if (!auth) {
    redirect('/property-bazaar/login/?next=/property-bazaar/dashboard/');
  }

  const supabase = await createClient();
  const [profileRes, propsRes, privRes, notifRes, categories] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, phone, city, is_blocked')
      .eq('id', auth.user.id)
      .single(),
    supabase
      .from('properties')
      .select(
        'id, property_code, slug, title, category_id, listing_type, description, area_value, area_unit, locality, pin_code, public_location_summary, status, availability, rejection_reason, admin_feedback, submitted_at, approved_at, category:property_categories(name), images:property_images(public_url,is_primary)'
      )
      .eq('seller_id', auth.user.id)
      .neq('status', 'deleted')
      .order('submitted_at', { ascending: false }),
    supabase
      .from('property_private_details')
      .select('property_id, original_asking_price, verification_status')
      .eq('seller_id', auth.user.id),
    supabase
      .from('notifications')
      .select('id, title, message, type, is_read, created_at')
      .eq('recipient_id', auth.user.id)
      .eq('recipient_role', 'seller')
      .order('created_at', { ascending: false })
      .limit(40),
    getPublicCategories(),
  ]);

  const privMap = new Map(
    (privRes.data || []).map((pv) => [pv.property_id, pv])
  );

  const mergedProps: SellerPropertyItem[] = ((propsRes.data as unknown as SellerPropertyItem[]) || []).map((p) => ({
    ...p,
    private_details: privMap.get(p.id) || null,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />
      <main className="flex-1 py-8 px-4 sm:px-6 max-w-7xl w-full mx-auto">
        <SellerDashboardClient
          user={auth.user}
          initialProfile={
            profileRes.data || {
              full_name: auth.fullName,
              phone: auth.phone,
              city: 'Bhadohi',
              is_blocked: auth.isBlocked,
            }
          }
          initialProperties={mergedProps}
          initialNotifications={(notifRes.data as SellerNotificationItem[]) || []}
          categories={categories}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
