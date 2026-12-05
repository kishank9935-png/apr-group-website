import React from 'react';
import type { Metadata } from 'next';
import AdminLoginGate from '@/components/AdminLoginGate';
import AdminPanelClient from '@/components/AdminPanelClient';
import { getAuthContext } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel — APR Property Bazaar',
  robots: { index: false, follow: false },
};

export default async function AdminPropertyBazaarPage() {
  const auth = await getAuthContext();

  if (!auth) {
    return <AdminLoginGate />;
  }

  if (!['admin', 'super_admin'].includes(auth.role) || auth.isBlocked) {
    return (
      <AdminLoginGate deniedReason="403 Access Denied: Your account does not have authorized Admin privileges for Property Bazaar." />
    );
  }

  return <AdminPanelClient adminEmail={auth.user.email} />;
}
