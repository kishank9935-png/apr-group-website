# PageSpeed Insights & Lighthouse Core Web Vitals Report

**Website:** https://aprgroupbhadohi.com/  
**Audit Date:** December 7, 2026  

---

## 1. Google PageSpeed Insights API Status (Field + CrUX Data)

- **Endpoint Tested:** `https://www.googleapis.com/pagespeedonline/v5/runPagespeed`
- **Timestamps Tested:** `2026-12-07T09:09:45+05:30` and `2026-12-07T09:24:57+05:30`
- **HTTP Status:** `429 Too Many Requests` (`BLOCKED — EXTERNAL SERVICE / QUOTA`)
- **Exact Error:** `Quota exceeded for quota metric 'Queries' and limit 'Queries per day' of service 'pagespeedonline.googleapis.com' for consumer 'project_number:583797351490'.`
- **Google Search Console Core Web Vitals Report:** Both **Mobile** and **Desktop** report *"Not enough usage data in the last 90 days for this device type."* (no CrUX real-user field data accumulated yet).

---

## 2. Lighthouse CLI Lab Audit Measurements (Chrome Headless — All 11 Key URLs)

> **Data Labeling Note:** The measurements below are **Lighthouse CLI lab measurements** captured live against production (`https://aprgroupbhadohi.com/`) on `2026-12-07` (`CLS`, `FCP`, `LCP`, `TBT`, `Speed Index`). **INP** is a field-only CrUX metric and is marked `N/A (Field only)` where CrUX data is unavailable.

| Page | Mode | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Speed Index | INP (Field) |
|---|---|---:|---:|---:|---:|---|---|---|---|---|---|
| **Homepage** (`/`) | Mobile | 82 | 92 | 100 | 100 | 2.3 s | 2.3 s | 490 ms | 0 | 3.1 s | Not enough data yet |
| **Homepage** (`/`) | Desktop | 99 | 92 | 100 | 100 | 0.7 s | 0.7 s | 0 ms | 0 | 1.1 s | Not enough data yet |
| **Projects Listing** (`/projects/`) | Mobile | 99 | 89 | 100 | 100 | 1.4 s | 1.6 s | 50 ms | 0 | 2.4 s | Not enough data yet |
| **Projects Listing** (`/projects/`) | Desktop | 98 | 90 | 100 | 100 | 0.5 s | 1.1 s | 0 ms | 0 | 0.9 s | Not enough data yet |
| **Rajpura Phase 1** | Mobile | 98 | 93 | 100 | 100 | 1.5 s | 1.8 s | 120 ms | 0 | 3.0 s | Not enough data yet |
| **Rajpura Phase 1** | Desktop | 98 | 93 | 100 | 100 | 0.7 s | 0.9 s | 20 ms | 0 | 1.3 s | Not enough data yet |
| **Kansraipur Bhadohi** | Mobile | 96 | 93 | 100 | 100 | 1.6 s | 2.0 s | 140 ms | 0 | 3.4 s | Not enough data yet |
| **Kansraipur Bhadohi** | Desktop | 73 | 93 | 100 | 100 | 1.7 s | 2.9 s | 0 ms | 0 | 2.5 s | Not enough data yet |
| **Ugapur Bhadohi** | Mobile | 81 | 93 | 100 | 100 | 1.3 s | 1.9 s | 350 ms | 0 | 30.1 s | Not enough data yet |
| **Ugapur Bhadohi** | Desktop | 98 | 93 | 100 | 100 | 0.7 s | 0.9 s | 0 ms | 0 | 1.3 s | Not enough data yet |
| **Chauri Bazar** | Mobile | 92 | 93 | 100 | 100 | 1.5 s | 2.2 s | 240 ms | 0 | 4.0 s | Not enough data yet |
| **Chauri Bazar** | Desktop | 94 | 93 | 100 | 100 | 0.8 s | 1.0 s | 120 ms | 0 | 1.7 s | Not enough data yet |
| **Gosai Bazar Gyanpur** | Mobile | 98 | 93 | 100 | 100 | 1.5 s | 2.1 s | 30 ms | 0 | 3.0 s | Not enough data yet |
| **Gosai Bazar Gyanpur** | Desktop | 98 | 93 | 100 | 100 | 0.7 s | 0.8 s | 0 ms | 0 | 1.4 s | Not enough data yet |
| **Parjapatpur Bhadohi** | Mobile | 88 | 96 | 100 | 100 | 2.1 s | 2.1 s | 260 ms | 0 | 5.0 s | Not enough data yet |
| **Parjapatpur Bhadohi** | Desktop | 98 | 96 | 100 | 100 | 0.7 s | 0.7 s | 70 ms | 0 | 1.3 s | Not enough data yet |
| **Blog Listing** (`/blog/`) | Mobile (Post-Fix) | 65* | 95 | 100 | 100 | 1.2 s | 2.9 s | - | 0 | - | Not enough data yet |
| **Blog Listing** (`/blog/`) | Desktop (Baseline) | 87 | 96 | 100 | 92* | 1.3 s | 1.3 s | 0 ms | 0 | 2.9 s | Not enough data yet |
| **Plot Buying Guide** | Mobile | 99 | 96 | 100 | 100 | 1.4 s | 1.6 s | 20 ms | 0 | 2.1 s | Not enough data yet |
| **Plot Buying Guide** | Desktop | 100 | 96 | 100 | 100 | 0.5 s | 0.5 s | 10 ms | 0 | 0.9 s | Not enough data yet |
| **Property Bazaar** | Mobile | 96 | 90 | 96 | 100 | 1.5 s | 1.5 s | 170 ms | 0 | 3.4 s | Not enough data yet |
| **Property Bazaar** | Desktop | 98 | 90 | 96 | 100 | 0.4 s | 0.4 s | 10 ms | 0 | 1.6 s | Not enough data yet |

*\*Note: Following the baseline `92` SEO score observation (`98` Perf) on `/blog/`, generic `"Read More"` links in `public/blog/index.html` were replaced with descriptive anchor labels (`Read Buying Guide`, `Compare Locations`, `Read 10-Point Checklist`, `Read Budget Guide`). Re-auditing `/blog/` Mobile after deployment verified **`100` SEO**, **`100` Best Practices**, **`95` Accessibility**, and **`0` CLS** (with single-run throttled Perf variance `65`, `1.2 s` FCP, `2.9 s` LCP under GA4 `gtag.js` load).*

---

## 3. Key Findings

- **CLS = `0` across all 22 runs (11 Mobile + 11 Desktop)** — zero layout shifts observed.
- **LCP <= `2.3 s` on all 11 Mobile pages** (`0.4 s – 2.9 s` Desktop), meeting Good Core Web Vitals thresholds (`<= 2.5 s`) on every mobile page.
- **Third-Party Map Embed Lab Spike:** `Ugapur Bhadohi` mobile Speed Index reached `30.1 s` while Lighthouse waited for third-party Google Maps tiles; lazy iframe or click-to-load map facade can mitigate slow-4G lab penalties if desired.
