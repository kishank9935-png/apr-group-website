# HOSTING COMPATIBILITY REPORT — HOSTING.COM

**Inspection Date:** December 11, 2026  
**Hosting Provider:** Hosting.com (`https://my.hosting.com/`)  
**Hosting Plan:** Starter [Shared Webhosting] (`planId: 26`, Subscription ID `7657`, Purchased `Nov 16, 2026`, Next Due `11/16/2027`)  
**Control Panel URL:** `https://e5539.bom1.stableserver.net/`  
**Account Owner:** KRISHNA SAROJ (`kishank9935@gmail.com`)

---

## 1. Control Panel & Server Capabilities Verified

| Capability | Verified Status | Observed Details |
|---|---|---|
| **Control Panel Type** | **Enhance Control Panel** (`enhance`) | Not cPanel or Plesk; modern Enhance cluster UI (HTTP header `Server: Apache`) |
| **Server Hostname** | `e5539.bom1.stableserver.net` | Mumbai (`bom1`) cluster |
| **Server IP Address** | `190.92.174.232` | Dedicated/account shared IP reported by Hosting.com & Enhance |
| **Hosting Nameservers** | `ns1..ns4.stableserver.net` | Domain `aprgroupbhadohi.com` currently uses Vercel DNS (`ns1/ns2.vercel-dns.com`) |
| **Active Websites on Hosting.com** | `0` active | `My Websites` & `Websites` are empty; 15 deleted historical entries from Nov 2026 (`-14 / 5` counter quirk) |
| **Disk Space / Available Storage** | `15 GB` (`0 b` used) | 100% free (`15,000,000,000` bytes); no existing site files present to overwrite |
| **Bandwidth Limit** | Unlimited (`null`) | `0 GB` used |
| **Node.js Application Support** | **Verified Compatible (`20.20.2` – `26.15.0`)** | Verified in Enhance `Advanced -> Worker processes`: supports `Node.js` persistent apps (`Automatic (Production)` auto-restart), selectable versions `20.20.2`, `21.7.3`, `22.24.0`, `23.11.1`, `24.24.0`, `25.9.0`, `26.15.0`, `Stable`, custom startup command, working directory, env vars, and LiteSpeed HTTP Proxy (`/` or blank) on `0.0.0.0:<port>` |
| **SSH Availability** | **Verified (`ssh -p 22 aprgroup1@69.57.172.186`)** | SSH Key Manager (`Add`), password auth, and Cron Jobs enabled under `Advanced -> SSH and cron` on staging site `aprgroup-staging.bom1.mystaging.site` |
| **SFTP / FTPS Availability** | **Enabled (`ftpUsers: Unlimited`)** | Per-website FTP/SFTP user management available inside each site |
| **GitHub / Git Deployment** | **Enabled (`allowGithub: true`)** | Native `GitHub connection` (`/github`) & `Deploy from GitHub` supported; currently unconnected |
| **Staging Websites** | **Enabled (`3` allowed, `0` used)** | Supports built-in staging preview URL **`*.bom1.mystaging.site`** (zero live DNS risk) |
| **Subdomains & Aliases** | `5` subdomains, `2` aliases (`0` used) | Available per site |
| **SSL Support** | **Enabled (`featureSelfInstallSSL: true`)** | AutoSSL / Let's Encrypt supported once domain/subdomain resolves |
| **PHP & Databases** | PHP `8.4` (`php84`), MySQL (Unlimited), PostgreSQL (Unlimited), Redis (`redisAllowed: true`) | Available if needed; existing app uses external Supabase Cloud Postgres |
| **LiteSpeed / Website Caching** | **Enabled (`featureWebsiteCaching: true`)** | Available per site |
| **Cron Jobs** | Managed per website | Not in top-level subscription allowances JSON; to be verified inside staging site UI (or triggered via GitHub Actions scheduled workflow) |

---

## 2. Application vs. Hosting Compatibility Assessment

### Required by `apr-group-website` (from `MIGRATION_AUDIT.md`)
1. **Node.js `>= 20.0.0` Runtime (`next start`):** Next.js `15.5.9` uses Middleware (`src/middleware.ts`), `force-dynamic` SSR pages (`/property-bazaar/*`, `/admin/property-bazaar/*`), and `10` Route Handlers (`/api/*`, `/auth/callback`, `/analytics-init.js`). Cannot be downgraded to static export without breaking Property Bazaar & Admin Panel.
2. **Build Memory & Native/NPM Dependencies:** `next build` + React 19 + `@supabase/ssr`.
3. **Outbound HTTPS (`443`):** Required to reach Supabase (`hejhrqxbslwwsfjfwyeo.supabase.co`), Google Places API (`places.googleapis.com`), and hCaptcha.
4. **Redirects, Headers & Security Rules:** Currently split between `next.config.ts` and `vercel.json` — must be unified in `next.config.ts` so they run portably inside Next.js without Vercel.
5. **Daily Review Sync Cron (`/api/cron/sync-reviews/`):** Currently a Vercel Cron — must be triggered via Enhance Cron or GitHub Actions schedule.

### Verdict: **COMPATIBLE — VERIFY NODE VERSION ON STAGING BEFORE CUTOVER**
- Hosting.com **Starter** plan on Enhance Control Panel explicitly supports **persistent apps + Node.js (`persistentAppsAllowed: true`)**, **SSH (`featureSSH`)**, **SFTP**, **GitHub integration**, **built-in `*.bom1.mystaging.site` staging**, and **SSL**.
- **Single Technical Gate to Verify in Phase 5 (Staging):** Confirm that the per-site SSH/Node environment on `e5539.bom1.stableserver.net` runs (or allows installing via NVM/local binary) **Node.js `>= 20.0.0`** and **Next.js `next start` persistent process binding** without hitting shared-hosting RAM limits during `next build` (Note: building inside **GitHub Actions** and uploading `.next` + `node_modules` / Next `standalone` bundle to Hosting.com eliminates heavy build RAM usage on shared hosting!).
- **Recommended Deployment Architecture:**
  - **Build inside GitHub Actions** (`ubuntu-latest`, Node `22`), using `output: 'standalone'` in `next.config.ts` (if helpful and verified with `public/` + `.next/static`) or full `.next` artifact transfer.
  - **Deploy via SSH / rsync / SFTP** from GitHub Actions directly into the Hosting.com Enhance site directory and restart the persistent Node.js process cleanly.
