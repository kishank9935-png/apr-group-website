import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Seller Registration — Property Bazaar',
  robots: { index: false, follow: false },
};

export default function SellerSignupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
