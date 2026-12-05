import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://aprgroupbhadohi.com'),
  title: {
    default: 'APR GROUP OF COMPANY - Plots & Property Bazaar in Bhadohi',
    template: '%s | APR GROUP OF COMPANY',
  },
  description:
    'Buy verified residential and commercial plots in Bhadohi with APR GROUP OF COMPANY, or buy, sell & list properties across Bhadohi on APR Property Bazaar.',
  keywords: [
    'APR Group Bhadohi',
    'Plots in Bhadohi',
    'Property Bazaar Bhadohi',
    'Buy property in Bhadohi',
    'Sell property in Bhadohi',
    'aprgroupbhadohi.com',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://aprgroupbhadohi.com',
    siteName: 'APR GROUP OF COMPANY',
    images: [{ url: '/images/apr-group-of-company-logo.png', width: 1024, height: 341, alt: 'APR Group of Company Logo' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-800">
        {children}
      </body>
    </html>
  );
}
