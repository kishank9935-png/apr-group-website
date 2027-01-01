import type { Metadata } from 'next';
import Script from 'next/script';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import './globals.css';

const gscToken =
  process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim() ||
  'JK29wKFEsVj95s7r_Bd29xOFVj-JXm1opwdiOaRRTPw';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://aprgroupbhadohi.com'),
  title: {
    default: 'Plots for Sale in Bhadohi | APR GROUP',
    template: '%s | APR GROUP',
  },
  description:
    'Looking for residential plots in Bhadohi? Explore plot options in Rajpura, Kansraipur, Ugapur, Chauri Bazar, Gosai Bazar Gyanpur, and Parjapatpur with APR GROUP, or browse APR Property Bazaar.',
  keywords: [
    'Plots for Sale in Bhadohi',
    'Residential Plots in Bhadohi',
    'APR GROUP Bhadohi',
    'Property Bazaar Bhadohi',
    'Plots in Kansraipur Bhadohi',
    'Land for Sale in Bhadohi',
  ],
  verification: {
    ...(gscToken ? { google: gscToken } : {}),
    other: {
      'msvalidate.01': '1771EDC6C09AAC5C02431E8A4CFFBE13',
    },
  },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://aprgroupbhadohi.com',
    siteName: 'APR GROUP',
    images: [{ url: '/images/apr-group-of-company-logo.png', width: 1024, height: 341, alt: 'APR GROUP Logo' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-800">
        {children}
        <GoogleAnalytics />
        <Script src="/js/new-year-2027.js?v=20270101" strategy="afterInteractive" />
      </body>
    </html>
  );
}
