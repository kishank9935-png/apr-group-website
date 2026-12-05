'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MapPin,
  Phone,
  Clock,
  ChevronDown,
  Menu,
  X,
  Building2,
  ShoppingBag,
  Tag,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';
import { APR_COMPANY_PROJECTS, SITE_CONFIG } from '@/lib/constants';

interface SiteHeaderProps {
  showBazaarSubnav?: boolean;
}

export default function SiteHeader({ showBazaarSubnav = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [bazaarOpen, setBazaarOpen] = useState(false);

  const isBazaar = pathname?.startsWith('/property-bazaar') || pathname?.startsWith('/property-submitted');

  return (
    <>
      {/* Top Info Bar */}
      <div className="bg-[#0a1f3d] text-slate-200 text-xs py-2 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap justify-between items-center gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-[#168C91]" />
              <span>{SITE_CONFIG.address}</span>
            </span>
            <a
              href={`tel:${SITE_CONFIG.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-[#168C91]" />
              <span>{SITE_CONFIG.phone}</span>
            </a>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-[#2785A8]" />
            <span>Mon - Sun: 9:00 AM - 7:00 PM (All 7 Days Open)</span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center shrink-0" aria-label="APR Group Homepage">
            <img
              src="/images/apr-group-of-company-logo.png"
              alt="APR GROUP OF COMPANY Logo"
              className="h-12 sm:h-13 w-auto object-contain"
            />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5 flex-nowrap" aria-label="Main Navigation">
            <a
              href="/"
              className={`px-2.5 py-2 rounded-lg text-[13.5px] font-semibold whitespace-nowrap transition ${
                pathname === '/'
                  ? 'text-[#2785A8] bg-sky-50'
                  : 'text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50'
              }`}
            >
              Home
            </a>

            <a
              href="/about-us/"
              className="px-2.5 py-2 rounded-lg text-[13.5px] font-semibold text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50 whitespace-nowrap transition"
            >
              About Us
            </a>

            {/* APR Projects Dropdown */}
            <div className="relative group shrink-0">
              <a
                href="/projects/"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-[13.5px] font-semibold text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50 whitespace-nowrap transition"
              >
                <span>Our Projects</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
              </a>
              <div className="absolute left-0 top-full pt-2 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-2">
                  {APR_COMPANY_PROJECTS.map((proj) => (
                    <a
                      key={proj.id}
                      href={proj.href}
                      className="flex flex-col px-3 py-2 rounded-lg hover:bg-sky-50 transition"
                    >
                      <span className="text-sm font-semibold text-[#123B68]">{proj.shortName}</span>
                      <span className="text-xs text-[#168C91] font-medium">
                        ₹{proj.rate.toLocaleString('en-IN')}/sq.ft · {proj.badge}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Property Bazaar Dropdown */}
            <div className="relative group shrink-0">
              <Link
                href="/property-bazaar/"
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13.5px] font-bold whitespace-nowrap transition ${
                  isBazaar
                    ? 'bg-[#123B68] text-white shadow-sm'
                    : 'bg-teal-50 text-[#168C91] border border-teal-200 hover:bg-[#168C91] hover:text-white'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Property Bazaar</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
              </Link>
              <div className="absolute left-0 top-full pt-2 w-60 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-2 space-y-0.5">
                  <Link
                    href="/property-bazaar/"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-[#123B68] hover:bg-sky-50"
                  >
                    <Building2 className="w-4 h-4 text-[#2785A8]" />
                    <span>Marketplace Home</span>
                  </Link>
                  <Link
                    href="/property-bazaar/buy/"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-[#123B68] hover:bg-sky-50"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#168C91]" />
                    <span>Buy Property (Bhadohi)</span>
                  </Link>
                  <Link
                    href="/property-bazaar/sell/"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-[#123B68] hover:bg-sky-50"
                  >
                    <Tag className="w-4 h-4 text-[#43877D]" />
                    <span>Sell / List Property Free</span>
                  </Link>
                  <Link
                    href="/property-bazaar/dashboard/"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-[#123B68] hover:bg-sky-50"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#123B68]" />
                    <span>Seller Dashboard</span>
                  </Link>
                </div>
              </div>
            </div>

            <a
              href="/gallery/"
              className="px-2.5 py-2 rounded-lg text-[13.5px] font-semibold text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50 whitespace-nowrap transition"
            >
              Gallery
            </a>
            <a
              href="/reviews/"
              className="px-2.5 py-2 rounded-lg text-[13.5px] font-semibold text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50 whitespace-nowrap transition"
            >
              Reviews
            </a>
            <a
              href="/blog/"
              className="px-2.5 py-2 rounded-lg text-[13.5px] font-semibold text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50 whitespace-nowrap transition"
            >
              Blog
            </a>
            <a
              href="/contact-us/"
              className="px-2.5 py-2 rounded-lg text-[13.5px] font-semibold text-[#123B68] hover:text-[#2785A8] hover:bg-slate-50 whitespace-nowrap transition"
            >
              Contact
            </a>
            <Link
              href="/admin/property-bazaar/login/"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-[13px] font-bold text-[#123B68] bg-slate-100 hover:bg-[#123B68] hover:text-white whitespace-nowrap transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </Link>
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2">
            {isBazaar ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/property-bazaar/buy/"
                  className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#2785A8] text-white hover:bg-[#123B68] transition"
                >
                  Buy Now
                </Link>
                <Link
                  href="/property-bazaar/sell/"
                  className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#168C91] text-white hover:bg-[#43877D] transition"
                >
                  Sell Now
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <a
                  href={`https://wa.me/${SITE_CONFIG.whatsappPhone}?text=${encodeURIComponent(
                    'Hello APR Group, I am interested in plots in Bhadohi.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#25D366] text-white hover:bg-[#1fb858] transition"
                >
                  WhatsApp
                </a>
                <a
                  href={`tel:${SITE_CONFIG.phone.replace(/\s+/g, '')}`}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#123B68] text-white hover:bg-[#2785A8] transition"
                >
                  Call Now
                </a>
              </div>
            )}

            <button
              onClick={() => setDrawerOpen(true)}
              className="xl:hidden p-2.5 rounded-lg bg-slate-100 text-[#123B68] hover:bg-slate-200"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Optional Secondary Property Bazaar Subnav */}
        {showBazaarSubnav && (
          <div className="bg-[#123B68] text-white border-t border-white/10">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2 text-xs font-semibold">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1 sm:gap-2 w-full md:w-auto">
                <Link
                  href="/property-bazaar/"
                  className={`px-3 py-1.5 rounded-md transition ${
                    pathname === '/property-bazaar' ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Marketplace Home
                </Link>
                <Link
                  href="/property-bazaar/buy/"
                  className={`px-3 py-1.5 rounded-md transition ${
                    pathname?.startsWith('/property-bazaar/buy') ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Buy Property
                </Link>
                <Link
                  href="/property-bazaar/sell/"
                  className={`px-3 py-1.5 rounded-md transition ${
                    pathname?.startsWith('/property-bazaar/sell') ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Sell Property
                </Link>
                <Link
                  href="/property-bazaar/dashboard/"
                  className={`px-3 py-1.5 rounded-md transition ${
                    pathname?.startsWith('/property-bazaar/dashboard') ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Seller Dashboard
                </Link>
                <Link
                  href="/admin/property-bazaar/login/"
                  className={`px-3 py-1.5 rounded-md transition inline-flex items-center gap-1 ${
                    pathname?.startsWith('/admin') ? 'bg-white/20 text-white' : 'text-teal-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </Link>
              </div>
              <div className="hidden md:flex items-center gap-3 whitespace-nowrap text-teal-200">
                <span>Operating Area: Bhadohi, Uttar Pradesh</span>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl flex flex-col overflow-y-auto z-50">
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <img src="/images/apr-group-of-company-logo.png" alt="APR Group" className="h-9 w-auto" />
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-1 flex-1">
              <a
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="block px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50"
              >
                Home
              </a>
              <a
                href="/about-us/"
                onClick={() => setDrawerOpen(false)}
                className="block px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50"
              >
                About Us
              </a>

              <div>
                <button
                  onClick={() => setBazaarOpen(!bazaarOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-bold bg-teal-50 text-[#168C91]"
                >
                  <span>Property Bazaar</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${bazaarOpen ? 'rotate-180' : ''}`} />
                </button>
                {bazaarOpen && (
                  <div className="pl-4 py-1 space-y-1">
                    <Link href="/property-bazaar/" onClick={() => setDrawerOpen(false)} className="block py-1.5 text-sm text-slate-700">
                      Marketplace Home
                    </Link>
                    <Link href="/property-bazaar/buy/" onClick={() => setDrawerOpen(false)} className="block py-1.5 text-sm text-slate-700">
                      Buy Property
                    </Link>
                    <Link href="/property-bazaar/sell/" onClick={() => setDrawerOpen(false)} className="block py-1.5 text-sm text-slate-700">
                      Sell / List Property
                    </Link>
                    <Link href="/property-bazaar/dashboard/" onClick={() => setDrawerOpen(false)} className="block py-1.5 text-sm text-slate-700">
                      Seller Dashboard
                    </Link>
                    <Link href="/property-bazaar/login/" onClick={() => setDrawerOpen(false)} className="block py-1.5 text-sm text-slate-700">
                      Seller Login / Register
                    </Link>
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() => setProjectsOpen(!projectsOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50"
                >
                  <span>Our Projects</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${projectsOpen ? 'rotate-180' : ''}`} />
                </button>
                {projectsOpen && (
                  <div className="pl-4 py-1 space-y-1">
                    {APR_COMPANY_PROJECTS.map((p) => (
                      <a
                        key={p.id}
                        href={p.href}
                        onClick={() => setDrawerOpen(false)}
                        className="block py-1.5 text-sm text-slate-600"
                      >
                        {p.shortName} (₹{p.rate}/sqft)
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <a href="/gallery/" onClick={() => setDrawerOpen(false)} className="block px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50">
                Photo Gallery
              </a>
              <a href="/reviews/" onClick={() => setDrawerOpen(false)} className="block px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50">
                Customer Reviews
              </a>
              <a href="/blog/" onClick={() => setDrawerOpen(false)} className="block px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50">
                Blog &amp; Guides
              </a>
              <a href="/contact-us/" onClick={() => setDrawerOpen(false)} className="block px-3 py-2.5 rounded-lg font-semibold text-[#123B68] hover:bg-slate-50">
                Contact Us
              </a>
              <Link
                href="/admin/property-bazaar/login/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg font-bold text-[#123B68] bg-slate-100 hover:bg-slate-200"
              >
                <ShieldCheck className="w-4 h-4 text-[#168C91]" />
                <span>Admin Panel</span>
              </Link>
            </div>
            <div className="p-4 border-t border-slate-200 space-y-2.5">
              <Link
                href="/property-bazaar/sell/"
                onClick={() => setDrawerOpen(false)}
                className="block w-full text-center py-2.5 rounded-lg font-bold bg-[#168C91] text-white"
              >
                List Your Property Free
              </Link>
              <a
                href={`tel:${SITE_CONFIG.phone.replace(/\s+/g, '')}`}
                className="block w-full text-center py-2.5 rounded-lg font-bold bg-[#123B68] text-white"
              >
                Call {SITE_CONFIG.phone}
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
