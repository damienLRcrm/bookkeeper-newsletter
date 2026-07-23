# Deploying the backend

The app is a standard Node service (Express + SQLite). Two supported paths:

## Path A — Render.com (managed, no server admin)  ★ recommended

Render runs the always-on service, gives HTTPS automatically, and keeps the SQLite
file on a persistent disk. No SSH required.

1. Put this folder in a Git repo and push to GitHub (or GitLab).
2. Render dashboard → **New** → **Blueprint** → select the repo. It reads `render.yaml`.
3. Render creates the service + a 1 GB disk mounted at `/var/data` (SQLite lives there).
4. In the dashboard, fill the env vars marked `sync:false` — including the Amazon SES
   SMTP credentials and a strong `ADMIN_PASS`. (These are secrets; enter them here, not in code.)
5. Deploy. Your API is live at `https://<service>.onrender.com`.
   - Health check: `GET /health` → `{ "ok": true }`
   - Admin: `/admin` (HTTP Basic Auth)

Set `PUBLIC_BASE_URL` to the Render URL, and `ALLOWED_ORIGINS` to the website domains.

## Path B — Docker on a VPS (you control the box)

1. Copy this folder to the server. `cp .env.example .env` and fill it in.
2. `docker compose up -d --build` — the app runs on `127.0.0.1:3000`, DB persists in `./data`.
3. Put Caddy or Nginx in front for HTTPS on your API subdomain (see the main DEPLOYMENT runbook).

## Either way — before the first real send

- Amazon SES: verify the sending domain, add SPF/DKIM/DMARC DNS records, and request
  production access (approval can take a day). Create SMTP credentials → `SES_SMTP_*`.
- Confirm `BUSINESS_ADDRESS` is a real postal address (CAN-SPAM).
- Test: subscribe on the site → confirm email → `/admin` send; and submit the contact form.
