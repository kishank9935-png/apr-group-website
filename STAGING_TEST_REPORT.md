# STAGING TEST REPORT — HOSTING.COM (`aprgroup-staging.bom1.mystaging.site`)

**Test Date:** December 11–12, 2026  
**Staging URL:** `http://aprgroup-staging.bom1.mystaging.site/`  
**Production Baseline Compared:** `https://aprgroupbhadohi.com/` (Vercel)  
**Deployed Branch / Commit:** `hosting-migration` (`3cc6c72`, GitHub Actions Run `48874003951` — `success`)  
**Runtime:** Hosting.com Enhance (`LiteSpeed` proxy -> `Node.js v22.24.0` Next.js `15.5.9` standalone)

---

## Summary
- **HTTP & Route Verification:** `32 / 32` public routes/assets returned `200`, `5 / 5` legacy redirects returned `308`, `404` handler returned `404`.
- **Browser QA (Desktop `1280x800`, Tablet `768x1024`, Mobile `390x844`):** `0` console errors, `0` horizontal overflow, `0` broken images across tested marketing pages, calculator & project pages passed.
- **Honest Limitations Explicitly Documented Below:** Authenticated interactive CRUD flows (Admin dashboard actions, live Seller form submission) were NOT executed end-to-end on staging due to hCaptcha protection (`BOT_CHECK_DETECTED`) and to avoid altering live Supabase records; live Google Places API key was `[SENSITIVE]` on Vercel so staging runs `verified-baseline` fallback (`5.0` avg, `8` reviews); `.mystaging.site` uses Enhance's default self-signed SSL cert until production domain Let's Encrypt issuance.

---

## Detailed Test Matrix

### A. General Website Tests
| Test Name | Expected Result | Actual Result | Status | Notes |
|---|---|---|---|---|
| Homepage (`/`) | HTTP `200`, full UI & hero | HTTP `200`, `88,574 B`, `445 ms` | **PASS** | Parity with production |
| Header Navigation & Admin Visibility | 7 nav items, Admin hidden on `/` | 7 items verified; `0` Admin links on `/` | **PASS** | Both DOM & Desktop/Mobile menu verified |
| Footer Links & Info | Official links & copyright present | Verified intact | **PASS** | — |
| About Us (`/about-us/`) | HTTP `200`, 0 errors | HTTP `200`, 4 images, 0 errors | **PASS** | — |
| Our Projects (`/projects/`) | HTTP `200`, 21 images | HTTP `200`, 21 images, 0 broken | **PASS** | — |
| Gallery (`/gallery/`) | HTTP `200`, 21 images | HTTP `200`, 21 images, 0 broken | **PASS** | — |
| Blog (`/blog/` & 5 posts) | HTTP `200`, 0 errors | HTTP `200` on `/blog/` & sample posts | **PASS** | Verified in HTTP & Browser QA |
| Contact Us (`/contact-us/`) | HTTP `200`, 0 errors | HTTP `200`, 1 image, 0 errors | **PASS** | — |
| Property Bazaar (`/property-bazaar/`) | HTTP `200`, Admin link visible | HTTP `200`, Admin link visible in subnav | **PASS** | Verified Desktop & Mobile |
| Desktop (`1280x800`), Tablet (`768x1024`), Mobile (`390x844`) | `scrollWidth <= clientWidth` | `1264.8<=1280`, `752.8<=768`, `375.2<=390` | **PASS** | Zero horizontal overflow |
| 404 Handling (`/this-route-does-not-exist-999/`) | HTTP `404` | HTTP `404` | **PASS** | — |

### B. APR Project & Plot Price Calculator Tests
| Test Name | Expected Result | Actual Result | Status | Notes |
|---|---|---|---|---|
| Calculator Location: Rajpura Phase 1 (`1,000 sq ft`) | `₹25,00,000` | `₹25,00,000`, `0` `alert()` dialogs | **PASS** | Tested interactively in browser |
| Calculator Location: Gosai Bazar Gyanpur (`1,000 sq ft`) | `₹9,51,000` | `₹9,51,000` | **PASS** | Verified ₹951/sq ft preserved |
| Calculator Budget (`Up to ₹15 Lakh`) & Reset | 6 estimates + clean reset | Calculated `600`–`1,577 Sq. Ft.`, Reset cleared all fields | **PASS** | — |
| Rajpura Phase 1 (`/projects/rajpura-phase-1/`) | HTTP `200`, ₹2,500, 5 images | HTTP `200`, ₹25,00,000 calc, `86 ms` | **PASS** | — |
| Kansraipur (`/projects/kanshraipur/`) | HTTP `200`, ₹2,300, 4 images | HTTP `200`, `Kansraipur` spelling, ₹23,00,000 | **PASS** | — |
| Kansraipur Legacy Redirect (`/projects/kansraipur/`) | `308 -> /projects/kanshraipur/` | `308 -> /projects/kanshraipur/` | **PASS** | Ported `next.config.ts` redirect |
| Ugapur Bhadohi (`/projects/ugapur-bhadohi/`) | HTTP `200`, ₹1,300, 5 images | HTTP `200`, ₹13,00,000 calc | **PASS** | — |
| Chauri Bazar (`/projects/chauri-bazar/`) | HTTP `200`, ₹1,300, 3 images | HTTP `200`, ₹13,00,000 calc | **PASS** | — |
| Gosai Bazar Gyanpur (`/projects/gosai-bazar-gyanpur/`) | HTTP `200`, ₹951, 7 images | HTTP `200`, ₹9,51,000 calc | **PASS** | — |
| Parjapatpur Bhadohi (`/projects/parjapatpur-bhadohi/`) | HTTP `200`, ₹1,200, 2 images | HTTP `200`, ₹12,00,000 calc | **PASS** | — |

### C. Property Bazaar & D. Admin Panel Tests
| Test Name | Expected Result | Actual Result | Status | Notes |
|---|---|---|---|---|
| Public Listings API (`/api/properties/public/`) | HTTP `200` JSON | HTTP `200` JSON | **PASS** | Connected to Supabase Cloud |
| Seller Phone Privacy on `/property-bazaar/` | Zero seller phone numbers exposed | `0` seller numbers found (only official `+91 63921 99296`) | **PASS** | Verified in DOM |
| Seller Auth Guard (`/property-bazaar/sell/`, `/dashboard/`) | `307` redirect to login | Both returned `307 -> /property-bazaar/login/?next=...` | **PASS** | Middleware auth guard working |
| Submit API Unauthenticated Guard (`POST /api/properties/submit/`) | HTTP `401` | HTTP `401` | **PASS** | — |
| Enquiry Validation (`POST /api/enquiries/` missing fields) | HTTP `400` | HTTP `400` | **PASS** | Mandatory fields enforced |
| Admin Page Unauth Isolation (`/admin/property-bazaar/`) | No dashboard leaked | Renders `<AdminLoginGate>` only (`no_dashboard_leak: true`) | **PASS** | Dashboard hidden behind server session |
| Admin API Unauth Protection (`POST /api/admin/action/`) | HTTP `401` | HTTP `401` | **PASS** | — |
| Admin Login Interactive + hCaptcha + CRUD | Admin dashboard actions post-login | **NOT TESTED (Blocked by hCaptcha)** | **BLOCKED (Bot Check)** | Stopped at hCaptcha challenge on login; test manually or after DNS cutover |
| Authenticated Seller Submit & Buyer Callback DB Insert | Live DB write test | **NOT TESTED (Preserving Production DB)** | **NOT TESTED** | Deliberately skipped to avoid polluting live Supabase DB |

### E. Integration, F. SEO, G. Security & H. Performance Tests
| Test Name | Expected Result | Actual Result | Status | Notes |
|---|---|---|---|---|
| Supabase Cloud Outbound TLS | Hosting.com -> `*.supabase.co` | Verified `401` REST handshake + SSR queries (`1,452 ms`) | **PASS** | Working cleanly |
| WhatsApp, Call & Google Maps Links | Valid links | Verified `wa.me/916392199296`, `tel:+916392199296`, Maps URLs | **PASS** | — |
| Analytics (`/analytics-init.js`) | Serves `G-02Y916JJCY` | HTTP `200`, `G-02Y916JJCY` verified | **PASS** | — |
| Google Reviews API (`/api/reviews/`) | HTTP `200` JSON (`5.0` avg, `8` reviews) | HTTP `200`, `syncMode: verified-baseline` (`apiKeyConfigured: false`) | **PASS (Fallback)** | Needs `GOOGLE_PLACES_API_KEY` from Google Cloud Console for live Places API sync |
| Reviews Cron Auth (`GET /api/cron/sync-reviews/`) | `401` without `CRON_SECRET` | HTTP `401` | **PASS** | — |
| SEO Tags, GSC, Bing & JSON-LD | Title, canonical, GSC, Bing, 5 JSON-LD | All verified present on `/` | **PASS** | Staging `/sitemap.xml` uses `STAGING_URL` as configured |
| Legacy HTML Redirects (`.html` -> clean URL) | `308` permanent redirect | `/index.html`, `/about.html`, `/projects.html`, `/project-rajpura.html` -> `308` | **PASS** | Ported cleanly into `next.config.ts` |
| Private Files Exposure (`/.env`, `/.git/HEAD`, `/apr-env/.env`, `/package.json`) | `403` / `404` | `403` / `403` / `403` / `404` | **PASS** | No secrets exposed |
| Security & Noindex Headers | `SAMEORIGIN`, `nosniff`, `noindex` on admin | `x-frame-options: SAMEORIGIN`, `x-robots-tag: noindex, nofollow, noarchive`, `nosniff` | **PASS** | Verified live from Enhance |
| Asset Caching & HTTP Latency | `max-age=31536000, immutable`, fast TTFB | `img: 74ms (28KB, immutable)`, `project page: 86ms`, `home: 445ms` | **PASS** | — |
| HTTPS & Lighthouse on `.mystaging.site` | Valid TLS & Lighthouse run | Self-signed staging SSL triggered headless Chromium `NO_FCP` | **PENDING PROD SSL** | Real Let's Encrypt SSL + `Force https` applies when live domain resolves in Phase 11 |

---

## Phase 8 Issue Resolution Log
1. **Static HTML `404` in Next.js Standalone (`next.config.ts` `beforeFiles`):** Fixed during Phase 4/5 via `src/app/api/static-page/[[...slug]]/route.ts` and verified (`200` on all static routes).
2. **Non-Blocking Middleware Auth (`src/middleware.ts`):** Optimized to run Supabase session refresh only on auth/marketplace/API routes, keeping marketing pages fast (`86–445 ms`).
3. **Worker Reload Across Isolated Enhance Containers:** Implemented `scripts/enhance-worker.mjs` watching `apr-env/.deploy-trigger`; verified green automatic rebuild & restart in GitHub Actions Run `48874003951`.
4. **Pending Item Before/During Cutover:** Retrieve `GOOGLE_PLACES_API_KEY` from Google Cloud Console / Vercel UI if live Places sync (beyond baseline `5.0 / 8` reviews) is desired immediately at cutover.
