# DNS MIGRATION PLAN — `aprgroupbhadohi.com` (VERCEL -> HOSTING.COM)

**Prepared:** December 11–12, 2026  
**Domain:** `aprgroupbhadohi.com` & `www.aprgroupbhadohi.com`  
**Registrar:** Hosting.com (`Locked: Yes`, Expires `2027-11-17`)  
**Target Hosting.com Server IPv4 (Enhance):** **`69.57.172.186`**  
**Current Status:** **NO DNS CHANGES APPLIED** (awaiting explicit user approval per Phase 10).

---

## 1. Current Authoritative DNS Inventory (Vercel DNS)

- **Current Nameservers:**
  - `ns1.vercel-dns.com`
  - `ns2.vercel-dns.com`

| Type | Host / Name | Current Value | Purpose | Action Required |
|---|---|---|---|---|
| `A` / `ALIAS` | `@` (`aprgroupbhadohi.com`) | `64.29.17.1`, `216.198.79.65`, `ALIAS 596e202c2541a05f.vercel-dns-017.com` | Points website to Vercel | **UPDATE** to `69.57.172.186` |
| `A` / `ALIAS` | `www` (`www.aprgroupbhadohi.com`) | `216.198.79.65`, `64.29.17.65` (`* ALIAS cname.vercel-dns-017.com.`) | Points `www` to Vercel | **UPDATE** to `69.57.172.186` (or `CNAME aprgroupbhadohi.com.`) |
| `TXT` | `@` | `google-site-verification=JK29wKFEsVj95s7r_Bd29xOFVj-JXm1opwdiOaRRTPw` | Google Search Console Domain Verification | **PRESERVE EXACTLY** |
| `CNAME` | `send` | `send.forge.rmta.net.` | Resend / Email Authentication | **PRESERVE EXACTLY** |
| `CNAME` | `rsend` | `rsend.forge.rmta.net.` | Resend / Email Authentication | **PRESERVE EXACTLY** |
| `TXT` | `resend._domainkey` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDVDYZj4mVhjOSO3ovBSgvy429p3OdtlTDRQx+vCP1obGSi9NCxXPS4b9g0gwOnLYq2Yky21UU17GeaCxfuUgmTalJRwtMDgYdK3aHonvq0yaLPh58R8gO8qfWUtyREd6c1nkW4147e/mnuZUGqhXPDzwWmYAhIpk1icjF8vCD4LQIDAQAB` | Resend DKIM Key | **PRESERVE EXACTLY** |
| `CAA` | `@` | `0 issue "pki.goog"`, `0 issue "sectigo.com"`, `0 issue "letsencrypt.org"` | SSL Issuance Authorization (`letsencrypt.org` included!) | **PRESERVE EXACTLY** |
| `MX` / `SPF` / `DMARC` | `@` / `_dmarc` | None currently configured on Vercel DNS | Not present | Preserve empty or add if mail enabled later |

---

## 2. Two Safe Cutover Paths (Choose / Approve One)

### Option A (Zero Vercel Dependency Immediately — Nameserver Cutover to Hosting.com DNS)
1. **Before switching nameservers:** Create the production website `aprgroupbhadohi.com` inside Enhance (`69.57.172.186`), deploy the production build + `main` GitHub Actions workflow, AND copy **every single preserved DNS record** (`google-site-verification`, `send`, `rsend`, `resend._domainkey`, `CAA`) into Hosting.com's DNS zone (`ns1..ns4.stableserver.net`), pointing `@` and `www` `A` records to **`69.57.172.186`** (`TTL: 300`).
2. Update Nameservers at Hosting.com Registrar from `ns1.vercel-dns.com` / `ns2.vercel-dns.com` to:
   - `ns1.stableserver.net`
   - `ns2.stableserver.net`
   - `ns3.stableserver.net`
   - `ns4.stableserver.net`
3. Wait for global DNS propagation (~15 min to 4–24 hours; cached ISPs continue hitting Vercel cleanly until refreshed), then issue **Let's Encrypt SSL** & enable **Force https** inside Enhance!
4. **Pros:** Zero Vercel dependency from Day 1 (Vercel can be safely disconnected later without ever touching DNS again).
5. **Risk:** Nameserver changes take slightly longer to propagate (though both Vercel & Hosting.com serve identical code during overlap!).

### Option B (Ultra-Low-Risk Record-Only Cutover First, Nameserver Move Later)
1. Keep `ns1.vercel-dns.com` / `ns2.vercel-dns.com` active temporarily for cutover.
2. First create the production website `aprgroupbhadohi.com` on Enhance (`69.57.172.186`) and verify locally via host header / `curl --resolve`.
3. Update **only** the `A` / `ALIAS` records for `@` and `www` inside Vercel DNS to **`69.57.172.186`** (`TTL: 60`), preserving all Resend, Google TXT, and CAA records in place.
4. Once `aprgroupbhadohi.com` resolves to `69.57.172.186`, issue **Let's Encrypt SSL** on Enhance and monitor stability (`Phase 12–13`).
5. Before removing Vercel completely (`Phase 15`), copy all preserved DNS records into Hosting.com DNS and switch nameservers to `ns1..ns4.stableserver.net`.
6. **Pros:** Instant 60-second rollback via single IP edit if needed; **Note:** Requires pre-creating `aprgroupbhadohi.com` on Enhance before flipping DNS so LiteSpeed accepts the `Host: aprgroupbhadohi.com` header immediately!

---

## 3. Before & After DNS Summary (Target State)

| Record | Before (Vercel) | After (Hosting.com Target) |
|---|---|---|
| `@` (`aprgroupbhadohi.com`) `A` | `64.29.17.1`, `216.198.79.65` | **`69.57.172.186`** |
| `www.aprgroupbhadohi.com` `A` / `CNAME` | `216.198.79.65`, `64.29.17.65` | **`69.57.172.186`** (or `CNAME aprgroupbhadohi.com.`) |
| `TXT` (`google-site-verification`) | `JK29wKFEsVj95s7r_Bd29xOFVj-JXm1opwdiOaRRTPw` | **Unchanged** |
| `send`, `rsend`, `resend._domainkey` | `send.forge.rmta.net.`, `rsend.forge.rmta.net.`, `p=MIGf...` | **Unchanged** |
| `CAA` (`pki.goog`, `sectigo.com`, `letsencrypt.org`) | Present | **Unchanged** |

---

## 4. SSL Brief Cutover Risk & Rollback Steps
- **Downtime / SSL Consideration:** Because Let's Encrypt HTTP-01 validation requires `aprgroupbhadohi.com` to already resolve to `69.57.172.186`, there can be a brief **1–3 minute window** right after DNS propagates where Enhance serves its default self-signed SSL certificate until we click **Request Let's Encrypt certificate** (minimized by keeping `Force https` off until Let's Encrypt turns Active, and keeping Vercel active!). We cannot guarantee absolute 0ms risk across third-party ISP caches, so we monitor continuously right after cutover.
- **Instant Rollback:** Keep Vercel project `apr-group-website` active and untouched (`dpl_2f8KGnwumGpVdZLxH98wsZv8CEDz`). Point `@` and `www` back to `64.29.17.1` / `216.198.79.65` (or `ns1/ns2.vercel-dns.com`) to restore Vercel immediately.
