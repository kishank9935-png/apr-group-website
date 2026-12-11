# MIGRATION AUDIT REPORT — APR GROUP WEBSITE

**Audit Date:** December 11, 2026  
**Target Website:** `https://aprgroupbhadohi.com` (`https://www.aprgroupbhadohi.com`)  
**Current Hosting:** Vercel  
**Target Hosting:** Hosting.com (`https://my.hosting.com/`) via GitHub Actions  
**Live Status During Audit:** Preserved untouched on Vercel (zero DNS or live production changes made).

---

## 1. Repository & Git Configuration
- **GitHub Repository URL:** `https://github.com/kishank9935-png/apr-group-website.git`
- **GitHub Account & Access:** `kishank9935-png` (authenticated via Git Credential Manager)
- **Production Branch:** `main`
- **Current Head Commit (Local & `origin/main`):** `651edd3` (`Add 800w WebP responsive srcset and accessible link contrast across HTML pages`)
- **Existing GitHub Workflows (`.github/workflows/`):** None (`Test-Path .github` = `False`)

---

## 2. Current Vercel Project & Build Configuration
- **Vercel Project Name:** `apr-group-website`
- **Vercel Project ID:** `prj_lQG1c3NZrHocYYhRbJRL3xGwBU5H`
- **Vercel Team / Org ID:** `apr-group` (`team_IJIJJVrQ4IUgSjNlloB6mAKP`)
- **Root Directory:** `.`
- **Framework Preset:** Next.js (`15.5.9`)
- **Programming Language:** TypeScript (`5.8.3`), React (`19.1.0`), Tailwind CSS (`4.1.4`)
- **Package Manager:** `npm` (`package-lock.json` present)
- **Build Command:** `npm run build` (`next build`)
- **Production Runtime Start Command:** `npm run start` (`next start`)
- **Build Output Directory:** `.next` (hybrid SSR + static public assets)
- **Node.js Version Requirement:** `>=20.0.0` (`package.json` `engines.node`); Vercel runs `26.x`; local environment runs `v26.13.1` / `npm 11.20.0`
- **Vercel Sandbox Region:** `iad1`

---

## 3. Environment Variables Inventory (Names Only — Zero Secrets Exposed)

Configured on Vercel (`Development`, `Preview`, `Production`) and/or `.env.example`:

| Variable Name | Visibility | Purpose | Required on Hosting.com? |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public Config | Supabase project URL (`https://hejhrqxbslwwsfjfwyeo.supabase.co`) | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Config | Supabase publishable client key | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Config | Supabase anon key (Auth / SSR / Edge invocations) | Yes |
| `NEXT_PUBLIC_SITE_URL` | Public Config | Canonical URL (`https://aprgroupbhadohi.com`) | Yes |
| `NEXT_PUBLIC_HCAPTCHA_SITE_KEY` | Public Config | hCaptcha widget public site key | Yes |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public Config | Google Analytics 4 (`G-02Y916JJCY`) | Yes |
| `GOOGLE_PLACE_ID` | Config | Google Business Profile Place ID (`ChIJgVOK7QDdjzkRQ2d0h1MVp88`) | Yes |
| `GOOGLE_PLACES_API_KEY` | Server Secret | Google Places API v1 key for live review sync | Yes |
| `CRON_SECRET` | Server Secret | Bearer auth token protecting `/api/cron/sync-reviews` | Yes |
| `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` | Optional Secret | Persistent Redis snapshot store for reviews | Optional (not configured on Vercel) |
| `KV_REST_API_TOKEN` / `UPSTASH_REDIS_REST_TOKEN` | Optional Secret | Token for optional Redis snapshot store | Optional (not configured on Vercel) |

---

## 4. Backend, Database, Auth & API Architecture

### Critical Architectural Fact (Not a Static-Only Site)
This website combines **static marketing pages** in `public/` (`130` files including `23` HTML pages) with a **server-rendered Next.js 15 App Router web application** (`src/`):
- **Dynamic SSR Pages (`export const dynamic = 'force-dynamic'`):**
  - `/property-bazaar/`, `/property-bazaar/buy/`, `/property-bazaar/sell/`, `/property-bazaar/dashboard/`, `/property-bazaar/property/[slug]/`, `/property-bazaar/login/`, `/property-bazaar/signup/`, `/property-bazaar/reset-password/`, `/property-submitted/`
  - `/admin/property-bazaar/` & `/admin/property-bazaar/login/`
- **Next.js Middleware (`src/middleware.ts`):**
  - Runs `updateSession(request)` across requests to refresh Supabase SSR auth cookies.
- **Server-Side Route Handlers (`src/app/`):**
  - `/analytics-init.js` (`GET` — dynamically injects GA4 script with server env ID)
  - `/api/admin/action` (`POST` — checks `isAdminSession()` then proxies to Supabase Edge Function `marketplace-admin`)
  - `/api/cron/sync-reviews` (`GET`, `POST` — refreshes Google Places reviews)
  - `/api/enquiries` (`GET`, `POST` — buyer callback enquiries)
  - `/api/feedback` (`POST` — website/listing feedback)
  - `/api/properties/public` (`GET` — public approved listings JSON)
  - `/api/properties/submit` (`POST` — authenticated seller property submission)
  - `/api/properties/[id]` (`GET`, `PATCH`, `DELETE`)
  - `/api/reports` (`POST` — property report submission)
  - `/api/reviews` (`GET` — cached + live Google Places v1 reviews)
  - `/auth/callback` (`GET` — Supabase auth email/OAuth code exchange)
  - Metadata routes: `/robots.txt` (`src/app/robots.ts`) and `/sitemap.xml` (`src/app/sitemap.ts`)

**Implication for Hosting.com Compatibility:**  
Converting this app to a static HTML export (`output: 'export'`) would **break** Middleware, SSR pages (`/property-bazaar/*`, `/admin/property-bazaar/*`), API routes (`/api/*`), authentication callbacks (`/auth/callback`), and live review syncing. Hosting.com **must** provide a running **Node.js `>=20` runtime** (or equivalent container/VPS/Node app process running `next start` / standalone server behind HTTPS reverse proxy).

### External Services (Hosted Outside Vercel — Preserved During Migration)
- **Supabase Cloud (`https://hejhrqxbslwwsfjfwyeo.supabase.co`):**
  - **Postgres Tables Referenced in Code:** `properties`, `property_private_details`, `property_categories`, `property_locations`, `property_images`, `property_documents`, `property_admin_notes`, `buyer_enquiries`, `enquiry_activity`, `deals`, `commission_records`, `profiles`, `user_roles`, `website_feedback`, `property_reports`, `notifications`, `admin_activity_logs`.
  - **Supabase Edge Function:** `marketplace-admin` (v4 active — handles Admin dashboard dataset, property moderation/permanent delete, deals, sellers, enquiries, CSV exports).
  - **Supabase Storage:** `property-images` (public bucket) & `property-documents` (private bucket accessed via signed URLs).
  - **Supabase Auth + hCaptcha:** Cookie-based SSR auth with hCaptcha widget (`js.hcaptcha.com`).
- **Google APIs:** Places API v1 (`places.googleapis.com`), Google Analytics 4 (`G-02Y916JJCY`), Google Search Console verification.
- **Outbound Network Requirement on Hosting.com:** Server must allow outbound HTTPS (`443`) to `hejhrqxbslwwsfjfwyeo.supabase.co` and `places.googleapis.com`.

---

## 5. Routing, Redirects, Headers & Scheduled Tasks (`next.config.ts` & `vercel.json`)

- **Rewrites (`next.config.ts` `beforeFiles`):** Maps clean trailing-slash & non-trailing-slash URLs (`/`, `/about-us/`, `/projects/`, `/projects/:slug/`, `/gallery/`, `/reviews/`, `/blog/`, `/blog/:slug/`, `/contact-us/`, `/privacy-policy/`, `/terms-and-conditions/`) to `public/*/index.html`. These run **inside Next.js itself** and remain portable to any Node.js host.
- **Vercel-Specific Redirects & Headers in `vercel.json` (Must Be Ported Before Leaving Vercel!):**
  - `14` permanent redirects (`/index.html` → `/`, legacy `.html` project URLs → `/projects/*/`, `/projects/kansraipur` → `/projects/kanshraipur/`).
  - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`), long-lived cache headers (`/images/*`, `/css/*`, `/js/*`), and `X-Robots-Tag: noindex` headers (`/admin/*`, `/property-bazaar/dashboard|login|signup|reset-password`, `/property-submitted`).
  - **Migration Action Needed Later:** Port `vercel.json` `redirects` and `headers` into `next.config.ts` (`async redirects()` and `async headers()`) so they work identically on Hosting.com without depending on Vercel!
- **Vercel Cron Job (`vercel.json`):**
  - `0 6 * * *` → `/api/cron/sync-reviews/`.
  - **Migration Action Needed Later:** Replicate daily cron trigger using Hosting.com Cron Jobs or a scheduled GitHub Actions workflow calling `/api/cron/sync-reviews/` with `Authorization: Bearer <CRON_SECRET>`.

---

## 6. Current Domain & DNS Snapshot (Verified Read-Only)
- **Authoritative DNS Provider:** Vercel DNS (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`)
- **Apex (`aprgroupbhadohi.com`):**
  - `A`: `64.29.17.1`, `216.198.79.65` (Vercel)
  - `ALIAS`: `cname.vercel-dns-017.com.`, `596e202c2541a05f.vercel-dns-017.com`
  - `TXT`: `google-site-verification=JK29wKFEsVj95s7r_Bd29xOFVj-JXm1opwdiOaRRTPw`
  - Resend Email Verification Records: `send` (`CNAME send.forge.rmta.net.`), `rsend` (`CNAME rsend.forge.rmta.net.`), `resend._domainkey` (`TXT p=MIGf...`) — **MUST BE PRESERVED**
  - `CAA`: `pki.goog`, `sectigo.com`, `letsencrypt.org`
- **`www.aprgroupbhadohi.com`:**
  - `A`: `216.198.79.65`, `64.29.17.65` (308 redirect to `https://aprgroupbhadohi.com/`)

---

## 7. Inspected Project Files Summary
- Checked & verified: `package.json`, `package-lock.json`, `next.config.ts`, `vercel.json`, `.env.example`, `.gitignore`, `.vercel/project.json`, `src/` (`56` TypeScript/TSX/CSS files), `public/` (`130` files across `23` HTML pages, CSS, JS, JSON data, and images).
- No `.github/workflows/` exists yet; no `vite.config.*` exists (Next.js project).
- **Important Security Hygiene:** `.env.local` exists locally (gitignored via `.env.*` in `.gitignore`) and must never be committed.
