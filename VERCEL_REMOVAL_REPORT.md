# VERCEL REMOVAL REPORT — `aprgroupbhadohi.com`

**Removal Date:** December 12, 2026  
**Status:** **COMPLETED & VERIFIED**

---

## 1. Pre-Removal Conditions Satisfied
All mandatory safety conditions were verified before touching Vercel:
- Primary nameservers switched to `ns1.stableserver.net`, `ns2.stableserver.net`, `ns3.stableserver.net`, and `ns4.stableserver.net` and propagated across `8.8.8.8`, `1.1.1.1`, and `9.9.9.9`.
- Full DNS backup saved offline (`vercel-dns-final-backup.txt` and `pre-ns-cutover-backup-2026-12-12.txt`).
- All DNS records verified on Hosting.com nameservers: `A` (`69.57.172.186`), `www` `CNAME` (`aprgroupbhadohi.com.`), Google Search Console `TXT`, Resend (`send`, `rsend`, `resend._domainkey`), `agency` (`cname.vercel-dns-017.com.`), `SPF`, `_dmarc`, `MX`, and `CAA` (`pki.goog`, `sectigo.com`, `letsencrypt.org`).
- Hosting.com `Server: LiteSpeed` serving `https://aprgroupbhadohi.com/` (`HTTP 200`), `https://www.aprgroupbhadohi.com/` (`HTTP 308 -> https://aprgroupbhadohi.com/`), and Let's Encrypt SSL (`Active`, valid until `Mar 11 2027`).
- `https://agency.aprgroupbhadohi.com/` (`HTTP 200 OK`) preserved intact on `digital-agency-website`.
- GitHub Actions automated deployment (`main` -> Hosting.com) verified `completed / success` (`Run 48981297570`, post-nameserver switch).

---

## 2. Vercel Resources Removed
1. **Domains Detached from `apr-group-website` (`prj_lQG1c3NZrHocYYhRbJRL3xGwBU5H`):**
   - Removed `www.aprgroupbhadohi.com` binding (`HTTP 200`).
   - Removed `aprgroupbhadohi.com` binding (`HTTP 200`).
2. **GitHub Integration Disconnected:**
   - Unlinked repository `kishank9935-png/apr-group-website` from Vercel project `apr-group-website` (`HTTP 200`).
   - Confirmed `0` remaining Vercel webhooks on `https://github.com/kishank9935-png/apr-group-website`.
3. **Vercel Project Deleted:**
   - Deleted project `apr-group-website` (`prj_lQG1c3NZrHocYYhRbJRL3xGwBU5H`) (`HTTP 204`).
4. **Repository Cleanup (`main`):**
   - Removed obsolete `vercel.json` and simplified `next.config.ts` (`output: 'standalone'`).
   - Removed obsolete local `.vercel/` directory (gitignored).

---

## 3. Preserved Services & Billing Note
- **Preserved Completely Intact:**
  - GitHub repository `https://github.com/kishank9935-png/apr-group-website` and branch `main`.
  - Supabase Cloud database, auth, storage buckets, and edge functions (`hejhrqxbslwwsfjfwyeo.supabase.co`).
  - Hosting.com DNS records, Resend email setup, and Google Search Console verification.
  - Other unrelated Vercel team projects (including `digital-agency-website` serving `https://agency.aprgroupbhadohi.com/`).
- **Vercel Plan / Billing Check:**
  - Team `APR GROUP` (`team_IJIJJVrQ4IUgSjNlloB6mAKP`) is on the **free `hobby` plan** — no paid Vercel subscription is active on this team. If you ever wish to close or remove the Hobby account completely later (note: `digital-agency-website` / `agency.aprgroupbhadohi.com` currently still runs there), you may first migrate `digital-agency-website` off Vercel before deleting the team/account under **Vercel Dashboard -> Team Settings -> Billing / Delete Team**.
