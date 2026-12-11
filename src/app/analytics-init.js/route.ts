import { NextResponse } from 'next/server';

export function GET() {
  const gaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
  const valid = /^G-[A-Z0-9]+$/i.test(gaId);

  if (!valid) {
    return new NextResponse('/* GA4 awaiting NEXT_PUBLIC_GA_MEASUREMENT_ID */', {
      status: 200,
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
      },
    });
  }

  const script = `
(function(){
  if (window.__aprStaticGaInit) return;
  window.__aprStaticGaInit = true;
  var id = ${JSON.stringify(gaId)};
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: true, anonymize_ip: true });

  var loaded = false;
  function loadGtag() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }

  function scheduleGtag() {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadGtag, { timeout: 2000 });
    } else {
      setTimeout(loadGtag, 1200);
    }
  }

  if (document.readyState === 'complete') {
    scheduleGtag();
  } else {
    window.addEventListener('load', scheduleGtag, { once: true });
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function(evt){
    window.addEventListener(evt, loadGtag, { once: true, passive: true });
  });

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('a, button') : null;
    if (!t) return;
    if (t.tagName === 'A') {
      var href = t.getAttribute('href') || '';
      if (href.indexOf('tel:') === 0) {
        window.gtag('event', 'phone_click', { page_path: location.pathname });
      } else if (href.indexOf('wa.me/') !== -1) {
        window.gtag('event', 'whatsapp_click', { page_path: location.pathname });
      } else if (href.indexOf('/property-bazaar/buy') !== -1) {
        window.gtag('event', 'buy_button_click', { page_path: location.pathname });
      } else if (href.indexOf('/property-bazaar/sell') !== -1) {
        window.gtag('event', 'sell_button_click', { page_path: location.pathname });
      }
    }
  }, { passive: true });
})();
`;

  return new NextResponse(script, {
    status: 200,
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=2592000, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
}
