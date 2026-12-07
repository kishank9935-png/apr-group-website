'use client';

import React, { Suspense, useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import { GA_MEASUREMENT_ID, isGaConfigured, trackGaEvent } from '@/lib/analytics';

function GaPageAndClickTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRef = useRef<string>('');

  useEffect(() => {
    if (!isGaConfigured()) return;
    const qs = searchParams?.toString();
    const urlPath = qs ? `${pathname}?${qs}` : pathname || '/';
    if (lastTrackedRef.current === urlPath) return;

    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    if (typeof w.gtag !== 'function') {
      w.gtag = function gtagProxy() {
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments);
      };
    }
    lastTrackedRef.current = urlPath;
    w.gtag('event', 'page_view', {
      page_path: urlPath,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!isGaConfigured()) return;
    function onDocClick(ev: MouseEvent) {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      const el = target.closest('a, button') as HTMLElement | null;
      if (!el) return;

      const explicitEvent = el.getAttribute('data-ga-event');
      if (explicitEvent) {
        trackGaEvent(explicitEvent, {
          label: el.getAttribute('data-ga-label') || (el.textContent || '').trim().slice(0, 60),
          page_path: window.location.pathname,
        });
        return;
      }

      if (el instanceof HTMLAnchorElement) {
        const href = el.getAttribute('href') || '';
        if (href.startsWith('tel:')) {
          trackGaEvent('phone_click', { page_path: window.location.pathname });
        } else if (href.includes('wa.me/')) {
          trackGaEvent('whatsapp_click', { page_path: window.location.pathname });
        }
      }
    }

    document.addEventListener('click', onDocClick, { passive: true });
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  return null;
}

export default function GoogleAnalytics() {
  if (!isGaConfigured()) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="apr-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          if (!window.__aprGaConfigured) {
            window.__aprGaConfigured = true;
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false, anonymize_ip: true });
          }
        `}
      </Script>
      <Suspense fallback={null}>
        <GaPageAndClickTracker />
      </Suspense>
    </>
  );
}
