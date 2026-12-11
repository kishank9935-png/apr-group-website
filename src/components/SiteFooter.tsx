import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, ExternalLink } from 'lucide-react';
import { APR_COMPANY_PROJECTS, SITE_CONFIG } from '@/lib/constants';

export default function SiteFooter() {
  return (
    <footer className="bg-[#0a1f3d] text-slate-300 pt-14 pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div>
            <a href="/" className="inline-block bg-white px-3.5 py-2 rounded-xl mb-4">
              <picture>
                <source srcSet="/images/apr-group-of-company-logo-nav.webp" type="image/webp" />
                <img
                  src="/images/apr-group-of-company-logo.png"
                  alt="APR Group Logo"
                  width={144}
                  height={48}
                  loading="lazy"
                  className="h-10 w-auto"
                />
              </picture>
            </a>
            <p className="text-sm text-slate-300 leading-relaxed mb-3">
              <strong className="text-white">APR GROUP</strong> offers residential plotting projects across six Bhadohi locations and operates <strong className="text-teal-300">Property Bazaar</strong> — Bhadohi&apos;s local real estate marketplace.
            </p>
            <p className="text-xs text-slate-300">
              Official Website: <span className="text-white font-semibold">aprgroupbhadohi.com</span>
            </p>
          </div>

          {/* Property Bazaar & Guides Links */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 pb-2 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-0.5 after:bg-[#168C91]">
              Property Bazaar &amp; Guides
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/property-bazaar/" className="hover:text-teal-300 transition">Marketplace</Link></li>
              <li><Link href="/property-bazaar/buy/" className="hover:text-teal-300 transition">Buy Property in Bhadohi</Link></li>
              <li><Link href="/property-bazaar/sell/" className="hover:text-teal-300 transition">Sell / List Property (Zero Fee)</Link></li>
              <li><Link href="/property-bazaar/dashboard/" className="hover:text-teal-300 transition">Seller Dashboard</Link></li>
              <li><a href="/blog/" className="hover:text-teal-300 transition">Plot Buying Blog</a></li>
              <li><a href="/contact-us/" className="hover:text-teal-300 transition">Contact Us</a></li>
            </ul>
          </div>

          {/* APR Company Projects */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 pb-2 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-0.5 after:bg-[#2785A8]">
              APR Group Projects
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {APR_COMPANY_PROJECTS.map((proj) => (
                <li key={proj.id}>
                  <a href={proj.href} className="hover:text-sky-300 transition">
                    {proj.shortName} (₹{proj.rate}/sqft)
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Office Address */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 pb-2 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-0.5 after:bg-[#43877D]">
              Head Office (Bhadohi)
            </h4>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#168C91] shrink-0 mt-1" />
                <span>{SITE_CONFIG.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#168C91] shrink-0" />
                <a href={`tel:${SITE_CONFIG.phone.replace(/\s+/g, '')}`} className="text-slate-200 hover:text-white">
                  {SITE_CONFIG.phone}
                </a>
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={SITE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/25 text-xs font-semibold text-white hover:bg-white/10 transition"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SITE_CONFIG.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/40 text-xs font-semibold text-amber-200 hover:bg-amber-400/10 transition"
                >
                  <span>Google Reviews</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-6 text-xs text-slate-300 space-y-3">
          <p className="leading-relaxed text-slate-300">
            <strong>Marketplace Notice:</strong> Properties displayed on Property Bazaar are listed by independent third-party property owners/sellers unless explicitly labeled as an APR-owned project. APR Group of Company acts as a marketplace facilitator and coordinates buyer enquiries and deals upon seller authorization.
          </p>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
            <span>© {new Date().getFullYear()} APR GROUP OF COMPANY. All Rights Reserved. Bhadohi, Uttar Pradesh.</span>
            <div className="flex flex-wrap items-center gap-4">
              <a href="/privacy-policy/" className="hover:text-slate-300 transition">Privacy Policy</a>
              <a href="/terms-and-conditions/" className="hover:text-slate-300 transition">Terms &amp; Conditions</a>
              <a href="/sitemap.xml" className="hover:text-slate-300 transition">Sitemap</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
