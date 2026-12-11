# BACKUP AND ROLLBACK PLAN — APR GROUP MIGRATION

**Created:** December 11, 2026  
**Live Production Baseline Commit:** `651edd3` (`main` on `kishank9935-png/apr-group-website`)  
**Current Active Production Deployment (Vercel):** `dpl_2f8KGnwumGpVdZLxH98wsZv8CEDz` (`https://apr-group-website-8yozw6qed-apr-group.vercel.app`, `● Ready`)

---

## 1. Completed Backups Inventory

| Asset | Backup Location / Status | Notes |
|---|---|---|
| **GitHub Repository Full History** | `C:\Users\DELL\.gemini\antigravity\brain\2b44b93c-f89d-4808-8fd0-13742086a9bd\scratch\migration-backup\apr-group-website-main-651edd3.bundle` (`20.15 MB`) | Offline `git bundle --all` containing full commit history and branches; kept outside web root |
| **Build & Routing Config Snapshot** | `scratch\migration-backup\{vercel.json,next.config.ts,package.json,package-lock.json}` | Exact production configs prior to `hosting-migration` edits |
| **Vercel Project Config Snapshot** | `scratch\migration-backup\vercel-project-backup.txt` | Project ID `prj_lQG1c3NZrHocYYhRbJRL3xGwBU5H`, Org `team_IJIJJVrQ4IUgSjNlloB6mAKP` |
| **Vercel Production Env Backup** | `scratch\migration-backup\.env.vercel.backup` (outside Git repo, never committed) | Public/config keys backed up locally; Vercel withheld 2 `Secret` keys (`GOOGLE_PLACES_API_KEY`, `CRON_SECRET`) as `[SENSITIVE]` placeholders — `GOOGLE_PLACES_API_KEY` must be copied from Google Cloud Console (or user vault) and a fresh `CRON_SECRET` can be generated for Hosting.com |
| **DNS Records Snapshot** | `scratch\migration-backup\vercel-dns-backup.txt` & `MIGRATION_AUDIT.md` Section 6 | Captures Vercel NS, A records (`64.29.17.1`, `216.198.79.65`), `www`, Google TXT, Resend DKIM/CNAMEs, and CAA |
| **Database & Storage (Supabase Cloud)** | External project `hejhrqxbslwwsfjfwyeo.supabase.co` | Unmodified and independent of Vercel; tables, auth users, RLS, `marketplace-admin` v4 Edge Function, and buckets (`property-images`, `property-documents`) remain intact |
| **Hosting.com Account Files** | Verified empty (`0` active websites, `0 b of 15 GB` used) | No existing files on `e5539.bom1.stableserver.net` to overwrite or archive |

---

## 2. Current Production File Inventory (Git HEAD `651edd3`)
- **Static Public Assets (`public/`):** `130` files total (`23` HTML pages, CSS, JS, JSON reviews baseline, `640w`/`800w`/`1200w` WebP & JPG media).
- **Dynamic Application (`src/`):** `56` TypeScript/TSX/CSS source files (`10` API/auth/analytics Route Handlers, `10` Next.js App Router pages, `1` Auth Middleware, Supabase SSR & admin/seller UI components).

---

## 3. Rollback Plan (Zero-Panic Production Recovery)

### Scenario A — Issue Discovered During Staging (Phases 5–8)
- **Impact on Live Users:** **Zero** (`aprgroupbhadohi.com` continues serving from Vercel `dpl_2f8KGnwumGpVdZLxH98wsZv8CEDz`; all changes are isolated on branch `hosting-migration` and staging domain `*.bom1.mystaging.site`).
- **Action:** Fix or discard changes on branch `hosting-migration`; `main` remains untouched.

### Scenario B — Issue Discovered Immediately After DNS Cutover (Phases 11–13)
Because Vercel project `apr-group-website` is **NOT** deleted until Phase 15 (after stability verification):
1. Restore DNS records (`A` / `ALIAS` / Nameservers) back to Vercel DNS:
   - Nameservers: `ns1.vercel-dns.com`, `ns2.vercel-dns.com` (if nameservers changed), OR
   - `A` (`@`) → `64.29.17.1` & `216.198.79.65`, `A` (`www`) → `216.198.79.65` & `64.29.17.65` (with low TTL set prior to cutover!).
2. Traffic immediately routes back to healthy Vercel Production (`dpl_2f8KGnwumGpVdZLxH98wsZv8CEDz`) using unchanged Supabase Cloud data.

### Scenario C — Source Code Rollback
- Re-deploy commit `651edd3` directly from GitHub tag/branch or restore offline bundle:
  `git clone apr-group-website-main-651edd3.bundle restored-apr`
