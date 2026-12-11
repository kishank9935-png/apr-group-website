# DEPLOYMENT GUIDE — HOSTING.COM + GITHUB ACTIONS

**Last Updated:** December 11, 2026  
**Hosting Control Panel:** Hosting.com Enhance Control Panel (`https://e5539.bom1.stableserver.net/`)  
**Target Server:** `69.57.172.186` (SSH Port `22`, User `aprgroup1`, Node.js `22.24.0`)

---

## 1. Deployment Architecture

```
Google Antigravity
  ↓ git push
GitHub Repository (kishank9935-png/apr-group-website)
  ↓ GitHub Actions (.github/workflows/deploy-hosting.yml)
  ├─ npm ci + tsc --noEmit + npm run build (Next.js standalone)
  ├─ Strict SSH/SCP upload (with HOSTING_KNOWN_HOSTS verification)
  ├─ Atomic directory swap: apr-app-tmp -> apr-app (preserving apr-env/.env)
  └─ Updates apr-env/.deploy-trigger -> enhance-worker.mjs restarts Next.js
  ↓
Hosting.com LiteSpeed Reverse Proxy -> Node.js 22 Worker (127/0.0.0.0:3000)
```

---

## 2. Server Directory Layout (Staging)
- Website Home: `/var/www/a69c8cb7-2fa5-43a2-ad96-4fd9da299ec1`
- Persistent Environment & Supervisor: `/var/www/a69c8cb7-2fa5-43a2-ad96-4fd9da299ec1/apr-env/`
  - `.env` (`chmod 600` — server secrets & runtime env vars; untouched by code swaps)
  - `enhance-worker.mjs` (supervisor script from `scripts/enhance-worker.mjs`)
  - `.deploy-trigger` (updated with `<git_sha>-<timestamp>` at the end of every deploy)
- Application Release Folder: `/var/www/a69c8cb7-2fa5-43a2-ad96-4fd9da299ec1/apr-app/`
  - Contains Next.js `output: 'standalone'` (`server.js`, `.next/static`, `public/`, traced `node_modules/`).
- Unrelated system files (`.bashrc`, `.profile`, `.my.cnf`, `.ssh/`, `public_html/`) are **never overwritten or deleted**.

---

## 3. Enhance Worker Configuration
- **Mode:** `Automatic (Production)`
- **Type:** `Node.js`
- **Node.js Version:** `22.24.0`
- **Working Directory:** `apr-app`
- **Startup Command:** `node ../apr-env/enhance-worker.mjs`
- **HTTP Proxy:** Enabled (`Proxy Path: /`, `Port: 3000`, `WebSocket Proxy Upgrade: Enabled`)

---

## 4. Required GitHub Repository Secrets
Store these strictly in GitHub **Settings -> Secrets and variables -> Actions** (never commit values):
- `HOSTING_HOST` (`69.57.172.186`)
- `HOSTING_PORT` (`22`)
- `HOSTING_USERNAME` (`aprgroup1`)
- `HOSTING_PRIVATE_KEY` (dedicated `ed25519` private key)
- `HOSTING_KNOWN_HOSTS` (`69.57.172.186 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMyfCVLIxxfIjW3sOI/xD7uIWqVMILsxGig586OwqHfh`)
- `DEPLOY_PATH` (`/var/www/a69c8cb7-2fa5-43a2-ad96-4fd9da299ec1`)
- `STAGING_URL` (`http://aprgroup-staging.bom1.mystaging.site`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_HCAPTCHA_SITE_KEY`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`

*(After Phase 10 Production approval, a separate `deploy-production.yml` triggered on `main` pushes will be added pointing to the production website directory & `https://aprgroupbhadohi.com`.)*
