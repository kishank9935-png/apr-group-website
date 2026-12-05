import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/property-bazaar/', '/property-bazaar/buy/', '/property-bazaar/property/'],
        disallow: [
          '/admin/',
          '/api/',
          '/property-bazaar/dashboard/',
          '/property-bazaar/login/',
          '/property-bazaar/signup/',
          '/property-submitted/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
