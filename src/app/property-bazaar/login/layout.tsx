import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Seller Login — Property Bazaar',
  robots: { index: false, follow: false },
};

export default function SellerLoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
