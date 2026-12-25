# Tirta Jogja - secure backend (Cloudflare Pages + Functions)

Static site with a hardened backend for contact leads.

## Security controls
- No secrets in client code. Secrets via `wrangler secret put`.
- Turnstile verification on server (`/api/contact`).
- Strict input validation + allowlists + size limits.
- Origin / `Sec-Fetch-Site` checks, JSON-only POST.
- PII minimization: stores only name/area/service/message (optional phone rejected by default UI). Data encrypted at rest (AES-GCM) in D1.
- IP stored as salted hash for rate limiting only.
- Security headers in `_headers` (CSP, HSTS, nosniff, no-frame, Referrer/Permissions policy).
- No PII in logs.

## Setup
1. Install Wrangler: `npm i -D wrangler` (or use global).
2. Create D1 DB: `npx wrangler d1 create tirta-jogja-db` and paste `database_id` into `wrangler.jsonc`.
3. Apply schema: `npx wrangler d1 execute tirta-jogja-db --remote --file=./schema.sql`
4. Create Turnstile widget (Managed) for your domain and set site key in `Asset/js/main.js` (`CONFIG.turnstileSiteKey`).
5. Set secrets:
   - `npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name tirta-jogja`
   - `npx wrangler pages secret put DATA_KEY_B64 --project-name tirta-jogja` (32-byte random key, base64)
   - optional: `npx wrangler pages secret put ADMIN_NOTIFY_WEBHOOK --project-name tirta-jogja`
6. Set `ALLOWED_ORIGIN` in `wrangler.jsonc` to `https://yourdomain.com`.
7. Deploy: `npx wrangler pages deploy . --project-name tirta-jogja`.

## Generate DATA_KEY_B64
PowerShell: `[Convert]::ToBase64String((1..32|%{Get-Random -Max 256}))`

## Notes
- Keep D1 private; only Worker/Functions binding accesses it.
- For admin access to leads, build a separate protected route behind Cloudflare Access (MFA) and decrypt server-side only.
- Review retention and delete old rows periodically.
