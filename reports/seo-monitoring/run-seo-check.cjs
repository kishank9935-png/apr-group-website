const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://aprgroupbhadohi.com';
const MONITORED_URLS = [
  '/',
  '/about-us/',
  '/projects/',
  '/projects/rajpura-phase-1/',
  '/projects/kanshraipur/',
  '/projects/ugapur-bhadohi/',
  '/projects/chauri-bazar/',
  '/projects/gosai-bazar-gyanpur/',
  '/projects/parjapatpur-bhadohi/',
  '/gallery/',
  '/reviews/',
  '/blog/',
  '/blog/guide-to-buying-residential-plots-in-bhadohi/',
  '/blog/best-locations-to-buy-residential-plots-in-bhadohi/',
  '/blog/up-bhulekh-khatauni-registry-checklist-bhadohi/',
  '/blog/bhadohi-plot-rates-locality-comparison-guide/',
  '/blog/buying-vs-selling-property-bhadohi-property-bazaar/',
  '/blog/plot-buying-guide-bhadohi/',
  '/blog/choose-residential-plot-bhadohi/',
  '/contact-us/',
  '/property-bazaar/',
  '/property-bazaar/buy/',
  '/sitemap.xml',
  '/robots.txt',
  '/api/reviews/',
  '/api/properties/public/',
];

async function fetchUrl(urlPath, attempt = 1) {
  const res = await new Promise((resolve) => {
    const fullUrl = BASE_URL + urlPath;
    const req = https.get(fullUrl, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({
          path: urlPath,
          status: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8'),
        });
      });
    });
    req.on('error', (err) => resolve({ path: urlPath, status: 0, error: err.message, headers: {}, body: '' }));
    req.setTimeout(20000, () => {
      req.destroy(new Error('timeout'));
    });
  });
  if (res.status === 0 && attempt < 2) {
    await new Promise((r) => setTimeout(r, 400));
    return fetchUrl(urlPath, attempt + 1);
  }
  return res;
}

(async () => {
  const checkedAt = new Date().toISOString();
  const labelArg = process.argv[2] || `snapshot-${checkedAt.slice(0, 10)}`;
  const results = [];

  for (const p of MONITORED_URLS) {
    const r = await fetchUrl(p);
    const entry = {
      path: p,
      status: r.status,
      xContentTypeOptions: r.headers['x-content-type-options'] || null,
      xFrameOptions: r.headers['x-frame-options'] || null,
      hsts: Boolean(r.headers['strict-transport-security']),
    };
    if (p === '/sitemap.xml') {
      entry.sitemapUrls = (r.body.match(/<loc>/g) || []).length;
    } else if (p === '/api/reviews/') {
      try {
        const parsed = JSON.parse(r.body);
        entry.rating = parsed.rating;
        entry.totalReviews = parsed.totalReviews;
        entry.syncMode = parsed.syncMode;
      } catch {
        entry.parseError = true;
      }
    } else if (p === '/api/properties/public/') {
      entry.leaksPrivateFields = r.body.includes('original_asking_price') || r.body.includes('seller_id');
    } else if (!p.startsWith('/api/') && p !== '/robots.txt') {
      entry.hasCanonical = /<link\s+rel=["']canonical["']/i.test(r.body);
      entry.hasGscMeta = r.body.includes('JK29wKFEsVj95s7r_Bd29xOFVj-JXm1opwdiOaRRTPw');
      entry.hasAnalyticsScript = r.body.includes('/analytics-init.js') || r.body.includes('googletagmanager.com/gtag');
    }
    results.push(entry);
  }

  const outDir = path.join(__dirname, 'snapshots');
  fs.mkdirSync(outDir, { recursive: true });
  const payload = { checkedAt, label: labelArg, baseUrl: BASE_URL, results };
  fs.writeFileSync(path.join(outDir, `${labelArg}.json`), JSON.stringify(payload, null, 2));

  const healthy = results.filter((x) => x.status === 200).length;
  console.log(`SEO Monitoring (${labelArg}) @ ${checkedAt}: ${healthy}/${results.length} HTTP 200`);
})();
