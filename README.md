# Bookkeeper Newsletter — self-hosted monthly newsletter backend

A small, self-owned system that captures newsletter subscribers from your website,
confirms them (double opt-in), stores them in a local database, and sends one of
**12 seasonal monthly templates** automatically each month. No third-party marketing
platform required — you run it, you own the data.

- **Stack:** Node.js (Express) + SQLite. Email via a transactional sender (Amazon SES / Postmark) or your own SMTP.
- **Includes:** subscribe API, double opt-in confirmation, one-click unsubscribe, admin dashboard, 12 pre-written monthly templates, automated monthly scheduler.

---

## 1. What's in the box

```
bookkeeper-newsletter/
├─ src/
│  ├─ server.js       Express app: /api/subscribe, /confirm, /unsubscribe, /admin
│  ├─ db.js           SQLite schema + data access (subscribers, sends, logs)
│  ├─ templates.js    The 12 monthly newsletter templates (edit your copy here)
│  ├─ emailLayout.js  Branded HTML email wrapper (blue/white, #1F334C)
│  ├─ email.js        Nodemailer transport (SES / SMTP / Postmark)
│  ├─ send.js         Core send routine (throttle, logging, List-Unsubscribe)
│  ├─ scheduler.js    node-cron monthly auto-send
│  └─ cli.js          Command-line preview/send/seed helpers
├─ public/index.html  Admin dashboard (served at /admin, Basic Auth)
├─ .env.example       Copy to .env and fill in
└─ package.json
```

## 2. Quick start (local)

```bash
npm install
cp .env.example .env        # then edit .env
npm start                   # http://localhost:3000  (admin at /admin)
```

> **Note on `better-sqlite3`:** it ships prebuilt binaries for common platforms
> (Linux/macOS/Windows on x64/arm64 + current Node LTS), so `npm install` normally
> needs no compiler. If your platform has no prebuilt binary it will compile from
> source — install build tools first (`python3`, `make`, and a C++ compiler; on
> Debian/Ubuntu: `sudo apt-get install -y build-essential python3`). Using a current
> Node LTS avoids this in almost all cases.

Seed a test subscriber and preview a template without sending:

```bash
node src/cli.js seed            # adds a confirmed test@example.com
node src/cli.js preview 4       # writes preview.html for April
```

## 3. Connect the website forms

The website posts to two public endpoints on this backend:

**Newsletter** — `POST /api/subscribe`:

```json
{ "email": "you@business.com", "name": "Jane", "source": "website" }
```

**Contact form** — `POST /api/contact` (emails the practice at `CONTACT_TO`, with the
sender's address as Reply-To; includes a honeypot + per-IP rate limit):

```json
{ "name": "Jane", "email": "jane@biz.com", "phone": "", "service": "Monthly bookkeeping", "message": "..." }
```

In the website's `index.html`, set `window.SITE_CONFIG.API_BASE` to this backend's public
URL (e.g. `https://mail.bookkeeperbrewer.com`) and add the site's origin to `ALLOWED_ORIGINS`.

In the site's HTML, set `SUBSCRIBE_ENDPOINT` to this backend's public URL, e.g.
`https://mail.bookkeeperbrewer.com/api/subscribe`, and add that origin to
`ALLOWED_ORIGINS` in `.env` so the browser's CORS check passes.

Flow: visitor submits → backend stores them as **pending** and emails a confirmation
link → visitor clicks **Confirm** → status becomes **confirmed** → they receive the
monthly newsletter. Only confirmed subscribers are ever emailed the newsletter.

## 4. Choose how email is sent  (`MAIL_TRANSPORT` in `.env`)

| Value      | Use when… | Notes |
|------------|-----------|-------|
| `ses`      | **Recommended.** You want best deliverability at low cost. | Verify your domain in Amazon SES, create SMTP credentials, request production access. |
| `postmark` | You prefer Postmark's simplicity. | Use a **broadcast** message stream for newsletters. |
| `smtp`     | Small list, no new vendor. | Google Workspace / Microsoft 365 SMTP. Watch daily send limits and deliverability. |

## 5. Deliverability — do this before your first send

Sending from your own backend means **you** are responsible for authentication.
Set these DNS records for your sending domain (your email provider gives you the values):

- **SPF** — a TXT record authorizing your sender (e.g. SES/Postmark) to send as your domain.
- **DKIM** — CNAME/TXT records that cryptographically sign your mail.
- **DMARC** — a TXT record at `_dmarc.yourdomain.com` (start with `p=none` to monitor).

Also: send from a subdomain you control (e.g. `mail.bookkeeperbrewer.com`), warm up
volume gradually, and keep bounces/complaints low. Without SPF + DKIM, most inboxes
will route your newsletter to spam.

## 6. CAN-SPAM compliance (built in — keep it)

U.S. law (the CAN-SPAM Act) requires every commercial email to include:

- **A truthful "From" and subject** — set `FROM_NAME`, `FROM_EMAIL`, and template subjects.
- **A physical postal address** — set `BUSINESS_ADDRESS`; it prints in every footer.
- **A clear, working unsubscribe** — every email has a one-click unsubscribe link and a
  `List-Unsubscribe` header, honored **immediately** (no login required).

Double opt-in (confirmation) isn't legally required but sharply improves deliverability
and list quality, so it's on by default. This project is a tool, not legal advice —
have counsel confirm your specific obligations.

## 7. Automated monthly sending

`scheduler.js` runs `SEND_CRON` (default `0 9 1 * *` = 9:00 AM on the 1st) in the
`TZ` timezone and sends **the current month's** template to all confirmed subscribers.
Toggle with `SCHEDULER_ENABLED`. You can always send manually from the **admin dashboard**
or CLI (`node src/cli.js send 6`). Throttle with `SEND_DELAY_MS` / `SEND_BATCH_LIMIT`.

Run it as a durable service so it survives reboots — e.g. a `systemd` unit or `pm2`:

```bash
npm i -g pm2 && pm2 start src/server.js --name newsletter && pm2 save
```

## 8. Editing the newsletter copy

All 12 templates live in `src/templates.js` as plain objects (`subject`, `preview`,
`cta`, `body`). Edit the HTML in `body`, use `{{first_name}}` for personalization, and
the branded wrapper + footer are applied automatically. Preview any month at
`/admin` → **Preview** before sending.

## 9. Admin dashboard

Visit `/admin` (HTTP Basic Auth via `ADMIN_USER` / `ADMIN_PASS`). It shows subscriber
counts, recent sends, the full subscriber list, mail-transport health, and buttons to
preview or send any month. **Change `ADMIN_PASS` before going live**, and serve the whole
app over HTTPS (put it behind Nginx/Caddy with a TLS certificate).

## 10. Production checklist

- [ ] `.env` filled in; `ADMIN_PASS` changed; served over HTTPS
- [ ] Sending domain verified with the provider; SPF + DKIM + DMARC set
- [ ] `FROM_EMAIL`, `REPLY_TO`, `BUSINESS_ADDRESS` are real and correct
- [ ] `ALLOWED_ORIGINS` lists your website domain(s)
- [ ] Ran a test: subscribe → confirm → preview → send to yourself
- [ ] Process supervised (pm2/systemd) and the SQLite file is backed up
