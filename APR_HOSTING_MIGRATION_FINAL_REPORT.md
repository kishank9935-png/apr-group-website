# APR GROUP — FINAL HOSTING.COM MIGRATION & HANDOVER REPORT

**Migration Completed:** December 12, 2026  
**Architecture Achieved:**  
`Google Antigravity` -> `GitHub (kishank9935-png/apr-group-website)` -> `GitHub Actions` -> `Hosting.com Enhance (LiteSpeed + Node.js 22.24.0)` -> `https://aprgroupbhadohi.com/`  
**Vercel Dependency for `aprgroupbhadohi.com`:** **NONE (Removed & Decommissioned)**

---

## 1. Executive Summary
- **Existing Website Audit (`MIGRATION_AUDIT.md`):** Next.js `15.5.9` (`React 19.1.0`, `TypeScript 5.8.3`), standalone Node server (`output: 'standalone'`), static public pages served cleanly via `/api/static-page/[[...slug]]/route.ts` and `next.config.ts` `beforeFiles`, Supabase backend (`hejhrqxbslwwsfjfwyeo.supabase.co`), Plot Price Calculator, Property Bazaar + Admin Panel.
- **Hosting.com Plan & Compatibility (`HOSTING_COMPATIBILITY_REPORT.md`):**
  - **Plan:** `Starter [Shared Webhosting]` (`https://my.hosting.com/`), Enhance Control Panel (`https://e5539.bom1.stableserver.net/`).
  - **Runtime:** `LiteSpeed` HTTP/WebSocket proxy -> persistent `Node.js v22.24.0` Worker (`scripts/enhance-worker.mjs`), SSH (`port 22`), Cron Jobs, `15 GB` storage.
  - **Server IPv4:** **`69.57.172.186`**.

---

## 2. Deployment, Directory & URL Inventory
- **GitHub Repository:** `https://github.com/kishank9935-png/apr-group-website`
- **Production Branch:** `main`
- **Staging Branch:** `hosting-migration`
- **GitHub Actions Workflow:** [deploy-hosting.yml](file:///C:/Users/DELL/.gemini/antigravity/scratch/apr-live-repo/.github/workflows/deploy-hosting.yml)
  - Builds with Node.js `22`, runs `npm ci`, `npx tsc --noEmit`, `npm run build`, packages `.next/standalone` + `.next/static` + `public`, transfers securely via SSH (`StrictHostKeyChecking=yes` + `HOSTING_KNOWN_HOSTS`), atomically swaps `apr-app/`, bumps `apr-env/.deploy-trigger` to gracefully restart `enhance-worker.mjs`, and checks live routes return `HTTP 200`.
- **Production Website (Enhance):**
  - **Production URL:** `https://aprgroupbhadohi.com/` (`https://www.aprgroupbhadohi.com/` `308 -> https://aprgroupbhadohi.com/`)
  - **Enhance Website ID:** `bd0d3ef5-2264-4ddc-8d71-452c72b05eaa`
  - **Hosting Directory:** `/var/www/bd0d3ef5-2264-4ddc-8d71-452c72b05eaa` (`apr-app/` + `apr-env/.env` + `apr-env/enhance-worker.mjs`)
  - **Worker ID:** `f7762070-9c07-4645-b74c-4e780d0828c3` (`Node.js 22.24.0`, `Automatic`, Proxy `/ -> 3000`)
  - **Daily Cron:** `0 6 * * *` calling `https://aprgroupbhadohi.com/api/cron/sync-reviews/` with `CRON_SECRET`.
- **Staging Website (Enhance):**
  - **Staging URL:** `http://aprgroup-staging.bom1.mystaging.site/`
  - **Enhance Website ID / Worker ID:** `a69c8cb7-2fa5-43a2-ad96-4fd9da299ec1` / `566ba464-cc7e-40e0-9961-467c0cc3bb34`

---

## 3. SSL, DNS & Database Verification
- **SSL Status:** Let's Encrypt `Active` (`Issuer: CN=YE2, O=Let's Encrypt, C=US`, valid until `Mar 11 2027`), covers `aprgroupbhadohi.com` and `www.aprgroupbhadohi.com`, `Force https` enabled (`http:// -> https://`).
- **DNS Status (`ns1..ns4.stableserver.net`):**
  - Authoritative nameservers switched to `ns1.stableserver.net`, `ns2.stableserver.net`, `ns3.stableserver.net`, `ns4.stableserver.net` (verified across `8.8.8.8`, `1.1.1.1`, `9.9.9.9`).
  - Preserved all critical records: `@ A 69.57.172.186`, `www CNAME aprgroupbhadohi.com.`, Google Search Console `TXT`, Resend (`send`, `rsend`, `resend._domainkey`), `agency.aprgroupbhadohi.com` (`cname.vercel-dns-017.com.`), `SPF`, `_dmarc`, `MX`, and `CAA` (`letsencrypt.org`, `pki.goog`, `sectigo.com`).
  - Confirmed `https://agency.aprgroupbhadohi.com/` stays live (`HTTP 200 OK`).
- **Database & Supabase Status:** Existing Supabase Cloud project (`hejhrqxbslwwsfjfwyeo.supabase.co`) untouched and connected cleanly (`/api/properties/public/` `200`, outbound TLS `401` handshake verified).

---

## 4. Feature, SEO, Security & Performance Summary
- **Routes & Browser QA (`STAGING_TEST_REPORT.md` & `PRODUCTION_VERIFICATION_REPORT.md`):**
  - `24 / 24` main routes/APIs + `8 / 8` sitemap blog URLs (`25` total canonical URLs in `sitemap.xml`) return `HTTP 200` with `Server: LiteSpeed`.
  - Desktop (`1280x800`), Tablet (`768x1024`), Mobile (`390x844`): `0` console errors, `0` failed requests, `0` broken images, `0` horizontal overflow.
  - All 6 project pages (including `Kansraipur` spelling & `Gosai Bazar Gyanpur` `₹951/sq ft`), Plot Price Calculator (`₹25,00,000` Rajpura Phase 1, `₹9,51,000` Gosai Bazar Gyanpur, Budget, Reset, `0` alerts), Blog, Gallery, About Us, Contact Us verified cleanly.
- **Property Bazaar & Admin Panel:**
  - Admin Panel link is hidden on `/` and visible only on `/property-bazaar/`.
  - `0` seller phone numbers leaked publicly.
  - Unauthenticated seller routes redirect (`307 -> /property-bazaar/login/`), unauthenticated admin/submit/cron APIs return `401`, `/admin/property-bazaar/` renders only `<AdminLoginGate>` (`noDashboardLeak=true`).
  - *(Note: Interactive post-login Admin CRUD and live Seller form DB writes were deliberately not executed to avoid creating test data in production Supabase; hCaptcha protects `/admin/property-bazaar/login/`.)*
- **Security:** `/.env`, `/.git/HEAD`, `/apr-env/.env` return `403`, `/package.json` returns `404`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-Robots-Tag: noindex` enforced on private routes. No secrets are committed to Git.
- **Performance (Lighthouse on live Hosting.com):**
  - Desktop Homepage: Performance `83`, Accessibility `100`, Best Practices `100`, SEO `100` (`LCP 0.6s`, `CLS 0`).
  - Mobile Homepage: Performance `76`, Accessibility `100`, Best Practices `100`, SEO `100` (`LCP 2.0s`, `CLS 0`).
- **Google Reviews (`/api/reviews/`):** Live endpoint returns `5.0` rating / `8` reviews (`syncMode: verified-baseline`). Adding `GOOGLE_PLACES_API_KEY` to `~/apr-env/.env` on Hosting.com (via SSH or Enhance File Manager) enables live Google Places API refresh if desired later.
- **Vercel Removal (`VERCEL_REMOVAL_REPORT.md`):** `apr-group-website` domains detached, GitHub link removed, project deleted (`HTTP 204`).

---

## 5. Rollback & Future Updates Guide
### Emergency Rollback (`BACKUP_AND_ROLLBACK_PLAN.md`)
- Full pre-migration Git bundle + DNS backups are stored locally in `migration-backup/`.
- To roll back to an earlier GitHub commit: reset/checkout the desired commit on `main` (e.g., `git revert` or deploy a previous commit via GitHub Actions `workflow_dispatch`), and GitHub Actions automatically rebuilds and restarts the previous `apr-app/` release in ~90 seconds.

### Future Update Instructions (English)
1. Open `C:\Users\DELL\.gemini\antigravity\scratch\apr-live-repo` in **Google Antigravity**.
2. Make edits and verify locally (`npx tsc --noEmit` / `npm run build`), OR test first on `hosting-migration` (`http://aprgroup-staging.bom1.mystaging.site/`).
3. Commit and push to GitHub **`main`**: `git push origin main`.
4. GitHub Actions automatically builds Next.js, uploads to Hosting.com (`69.57.172.186`), restarts the Node.js worker cleanly, and verifies HTTP `200` on `https://aprgroupbhadohi.com/`.

---

## 6. भविष्य में वेबसाइट अपडेट करने की सरल हिंदी गाइड (Antigravity + GitHub)

अब आपकी वेबसाइट पूरी तरह स्वचालित (Automatic) हो गई है — भविष्य में आपको Hosting.com पर बार-बार कोई फ़ाइल अपलोड करने की ज़रूरत नहीं होगी। कोई भी बदलाव करने के लिए बस ये **4 आसान कदम** अपनाएं:

1. **Google Antigravity खोलें:** अपने कंप्यूटर पर **Google Antigravity** में अपना प्रोजेक्ट फ़ोल्डर (`apr-live-repo`) खोलें और जो बदलाव करना हो (जैसे नया ब्लॉग, नया प्लॉट रेट, फ़ोटो या टेक्स्ट अपडेट), वह Antigravity से करवाएं।
2. **(वैकल्पिक) पहले Staging पर जांचें:** अगर आप बड़ा बदलाव कर रहे हैं, तो Antigravity से कहें कि बदलाव को पहले **`hosting-migration`** ब्रांच पर पुश करे। कुछ ही मिनट में बदलाव आपकी टेस्ट साइट (`http://aprgroup-staging.bom1.mystaging.site/`) पर दिख जाएगा।
3. **लाइव वेबसाइट पर पब्लिश करें (`main` ब्रांच):** जब सब सही लगे, तो Antigravity से बस इतना कहें: **"यह बदलाव GitHub की `main` ब्रांच पर commit और push कर दो"**।
4. **स्वचालित डिप्लॉय (अपने आप लाइव):**
   - जैसे ही कोड GitHub `main` पर जाएगा, **GitHub Actions** अपने आप चालू हो जाएगा (~1.5 से 2 मिनट लगेंगे)।
   - यह खुद नया बिल्ड बनाएगा, Hosting.com सर्वर (`69.57.172.186`) पर भेजेगा, वेबसाइट सर्वर को बिना डाउनटाइम रीस्टार्ट करेगा और जांच लेगा कि `https://aprgroupbhadohi.com/` सही खुल रही है या नहीं।
   - बस 2 मिनट बाद आप ब्राउज़र रिफ्रेश करके **`https://aprgroupbhadohi.com/`** पर अपना नया बदलाव लाइव देख सकते हैं!

*(नोट: कोई भी बदलाव करते समय `apr-env/.env` के पासवर्ड या Supabase की सेटिंग्स को न छेड़ें — वे सर्वर पर पहले से सुरक्षित हैं।)*
