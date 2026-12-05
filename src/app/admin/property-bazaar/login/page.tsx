import React from 'react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import AdminLoginGate from '@/components/AdminLoginGate';
import { getAuthContext } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Login — APR Property Bazaar',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const auth = await getAuthContext();

  if (auth && ['admin', 'super_admin'].includes(auth.role) && !auth.isBlocked) {
    redirect('/admin/property-bazaar/');
  }

  if (auth) {
    return (
      <AdminLoginGate deniedReason="Unauthorized (403): Your signed-in account does not have Admin privileges for Property Bazaar." />
    );
  }

  return <AdminLoginGate />;
}
