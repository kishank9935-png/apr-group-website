# PRODUCTION VERIFICATION REPORT — `https://aprgroupbhadohi.com/` (HOSTING.COM ENHANCE)

**Cutover & Audit Date:** December 11–12, 2026  
**Primary Production URL:** `https://aprgroupbhadohi.com/`  
**WWW Canonical Redirect URL:** `https://www.aprgroupbhadohi.com/` (`308 -> https://aprgroupbhadohi.com/`)  
**Hosting Platform:** Hosting.com Enhance (`LiteSpeed` reverse proxy -> `Node.js v22.24.0`, Next.js `15.5.9` standalone)  
**Server IPv4:** `69.57.172.186`  
**Enhance Website ID / Worker ID:** `bd0d3ef5-2264-4ddc-8d71-452c72b05eaa` / `f7762070-9c07-4645-b74c-4e780d0828c3`  
**Deployed Branch / Commit:** `main` (`10bc6fb6d8780ee3588296d23a17fc8f3bbffa32`)  
**GitHub Actions Run:** `48882207184` (`Deploy to Hosting.com` — `completed / success`, verifying live `https://aprgroupbhadohi.com/` routes automatically)  
**Vercel Status (Preserved Rollback Option):** Active (`dpl_2f8KGnwumGpVdZLxH98wsZv8CEDz`); NOT removed yet pending Phase 14 approval.

---

## 1. DNS, SSL & Canonical Domain Verification (Checked Across Multiple Intervals)
| Check | Time Check #1 (Immediate Cutover ~21:38–21:46 UTC) | Time Check #2 (Post-Propagation ~21:50–21:51 UTC) | Status |
|---|---|---|---|
| `@` (`aprgroupbhadohi.com`) DNS `A` | `69.57.172.186` (`ns1.vercel-dns.com`, `8.8.8.8`, `1.1.1.1`) | `69.57.172.186` | **PASS** |
| `www.aprgroupbhadohi.com` DNS `A` | `69.57.172.186` (`8.8.8.8`, `ns1.vercel-dns.com`; local OS cache warming) | `remote_ip=69.57.172.186` (`Server: LiteSpeed`) | **PASS** |
| Preserved TXT / Resend / CAA DNS Records | Unchanged on Vercel DNS zone (`JK29w...`, `send`, `rsend`, `resend._domainkey`, `CAA`) | Unchanged | **PASS** |
| Let's Encrypt TLS Certificate (`aprgroupbhadohi.com` + `www`) | `authorized=true`, `Issuer: CN=YE2, O=Let's Encrypt, C=US`, Expiry `Mar 11 20:42:15 2027 GMT` | Valid | **PASS** |
| HTTP -> HTTPS Redirect (`http://aprgroupbhadohi.com/`) | `301 -> https://aprgroupbhadohi.com/` (`Server: LiteSpeed`, `Force https` ON) | `301 -> https://aprgroupbhadohi.com/` | **PASS** |
| WWW -> Apex Redirect (`https://www.aprgroupbhadohi.com/`) | Tested via `--resolve 69.57.172.186` -> `308 -> https://aprgroupbhadohi.com/` (`Server: LiteSpeed`) | Direct `curl -4sI` -> `308 -> https://aprgroupbhadohi.com/`, `Server: LiteSpeed`, `remote_ip=69.57.172.186` | **PASS** |

---

## 2. Server Response, Routes, Redirects & SEO Verification (`Server: LiteSpeed`)
- **All `24 / 24` tested primary routes & API endpoints returned HTTP `200` with `Server: LiteSpeed`:**
  - `/`, `/about-us/`, `/projects/`, `/projects/rajpura-phase-1/`, `/projects/kanshraipur/`, `/projects/ugapur-bhadohi/`, `/projects/chauri-bazar/`, `/projects/gosai-bazar-gyanpur/`, `/projects/parjapatpur-bhadohi/`, `/gallery/`, `/reviews/`, `/blog/`, `/contact-us/`, `/privacy-policy/`, `/terms-and-conditions/`
  - `/property-bazaar/`, `/property-bazaar/login/`, `/property-bazaar/signup/`, `/admin/property-bazaar/login/`
  - `/sitemap.xml` (`25` canonical `https://aprgroupbhadohi.com/` URLs), `/robots.txt`, `/analytics-init.js`, `/api/properties/public/`, `/api/reviews/`
- **All `8 / 8` blog & listing URLs inside `/sitemap.xml` returned HTTP `200`.**
- **Legacy Redirects:** `/index.html -> /` (`308`), `/projects/kansraipur/ -> /projects/kanshraipur/` (`308`).
- **SEO & Analytics Tags Verified on `/`:** Canonical `https://aprgroupbhadohi.com/`, Google Search Console verification tag, Bing Webmaster `msvalidate.01` tag, Google Analytics `analytics-init.js` (`G-02Y916JJCY`), and `adminHidden=true`.

---

## 3. Security & Privacy Verification (`Server: LiteSpeed`)
- **Private Files Blocked:** `/.env -> 403`, `/.git/HEAD -> 403`, `/apr-env/.env -> 403`, `/package.json -> 404`, `/this-route-does-not-exist-999/ -> 404`.
- **Auth & API Guards:**
  - `/property-bazaar/sell/` & `/property-bazaar/dashboard/` -> `307 -> /property-bazaar/login/?next=...`
  - `POST /api/admin/action/`, `POST /api/properties/submit/`, `GET /api/cron/sync-reviews/` (unauthenticated) -> `401`
  - `POST /api/enquiries/` (empty body) -> `400`
- **Admin Isolation:** `/admin/property-bazaar/` returns HTTP `200` rendering only `<AdminLoginGate>` (`hasLoginGate=true`, `noDashboardLeak=true`). `X-Robots-Tag: noindex, nofollow, noarchive` on `/admin/property-bazaar/login/`, `X-Frame-Options: SAMEORIGIN` across routes.
- **Seller Phone Privacy:** `0` non-APR seller phone numbers leaked on `/property-bazaar/` and `/property-bazaar/buy/`.
- **Enhance Scheduled Cron:** Configured daily (`0 6 * * *`) on Enhance (`bd0d3ef5-2264-4ddc-8d71-452c72b05eaa/devtools`) to call `/api/cron/sync-reviews/` with `CRON_SECRET`.

---

## 4. Browser QA Across Desktop (`1280×800`), Tablet (`768×1024`) & Mobile (`390×844`)
- **Console Errors & Layout:** `0` console errors across tested pages; `0` horizontal overflow (`1264.8<=1280`, `752.8<=768`, `375.2<=390`); `0` broken `<img>` elements (`34` on `/`, `21` on `/projects/`, `20` on `/gallery/`, `8` on `/blog/`, `5` on guide article).
- **Navigation & Admin Visibility Rule:** `7` nav items rendered cleanly; mobile hamburger menu verified; `0` Admin links on `/`; `1` Admin Panel link visible on `/property-bazaar/` -> `/admin/property-bazaar/login/`.
- **Plot Price Calculator:** `0` `alert()` dialogs; `Rajpura Phase 1` (`1,000 sq ft`) = `₹25,00,000`; `Gosai Bazar Gyanpur` (`1,000 sq ft`) = `₹9,51,000`; Budget filter & Reset verified cleanly.
- **All 6 Project Pages:** Verified custom calculations (`₹25,00,000`, `₹23,00,000` with `Kansraipur` display spelling, `₹13,00,000`, `₹13,00,000`, `₹9,51,000`, `₹12,00,000`).
- **Google Reviews API (`/api/reviews/`):** Live endpoint returned `rating: 5`, `totalReviews: 8`, `syncMode: verified-baseline` (`apiKeyConfigured: false` — live Places API sync optional if `GOOGLE_PLACES_API_KEY` is added later).
- **Deliberately Untested / Preserved Flows:** Authenticated Admin CRUD (gated by hCaptcha) and live Seller/Enquiry form database writes were not executed so production Supabase data stays completely untouched.

---

## 5. Post-Cutover Lighthouse Audit (`https://aprgroupbhadohi.com/` on Hosting.com)
| Page & Device Mode | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
|---|---:|---:|---:|---:|---:|---:|
| Homepage (`/`) — Mobile | 76 | **100** | **100** | **100** | 2.0 s | **0** |
| Homepage (`/`) — Desktop | 83 | **100** | **100** | **100** | 0.6 s | **0** |
| Property Bazaar (`/property-bazaar/`) — Mobile | 69 | **100** | 96 | **100** | 1.9 s | **0** |

*(Note: Local Lighthouse runs in emulated headless CPU mode; `TBT` was `1,110 ms` mobile / `380 ms` desktop / `1,810 ms` Property Bazaar mobile.)*
