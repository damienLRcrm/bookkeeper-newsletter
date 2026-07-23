// Express server: public subscribe/confirm/unsubscribe endpoints + admin dashboard.
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Subscribers, Sends } from './db.js';
import { renderConfirmation } from './emailLayout.js';
import { sendMail, verifyTransport } from './email.js';
import { sendMonthly, confirmUrl, unsubUrl } from './send.js';
import { templates } from './templates.js';
import { startScheduler } from './scheduler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- CORS for the public subscribe endpoint ----
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (allowed.includes(origin) || allowed.includes('*'))) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Public assets (newsletter banner images) — served WITHOUT auth so email clients can load them.
app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '30d' }));

const isEmail = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || ''));
const page = (title, msg) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="font-family:Arial,Helvetica,sans-serif;background:#f2f6fb;color:#1c2c40;margin:0;padding:0">
<div style="max-width:520px;margin:64px auto;background:#fff;border:1px solid #e4edf5;border-radius:14px;padding:40px 36px;text-align:center">
<div style="font-family:Georgia,serif;font-size:22px;color:#1F334C;font-weight:bold;margin-bottom:8px">Bookkeeper Brewer</div>
<h1 style="font-size:20px;color:#1F334C">${title}</h1><p style="color:#5c6b7d;line-height:1.6">${msg}</p>
<a href="${process.env.SITE_URL || '#'}" style="display:inline-block;margin-top:14px;background:#2b4a6b;color:#fff;text-decoration:none;padding:11px 22px;border-radius:999px">Back to site</a>
</div></body></html>`;

// ---- Public: subscribe (double opt-in) ----
app.post('/api/subscribe', async (req, res) => {
  const { email, name, source } = req.body || {};
  if (!isEmail(email)) return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
  try {
    const sub = Subscribers.upsert(email, name, source);
    // Already confirmed → nothing to do, respond success (don't leak status).
    if (sub.status === 'confirmed') return res.json({ ok: true, status: 'confirmed' });
    const conf = renderConfirmation(sub, confirmUrl(sub), unsubUrl(sub));
    await sendMail({ to: sub.email, subject: conf.subject, html: conf.html, text: conf.text });
    return res.json({ ok: true, status: 'pending' });
  } catch (e) {
    console.error('subscribe error', e);
    return res.status(500).json({ ok: false, error: 'Something went wrong. Please try again.' });
  }
});

// ---- Public: contact form → emails the practice ----
const contactHits = new Map();
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, service, message, company } = req.body || {};
  if (company) return res.json({ ok: true }); // honeypot filled → silently drop (looks successful to bots)
  if (!isEmail(email) || !String(name || '').trim()) {
    return res.status(400).json({ ok: false, error: 'Your name and a valid email are required.' });
  }
  // Simple per-IP rate limit: 5 messages / 10 minutes.
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now(), win = 10 * 60 * 1000;
  const hits = (contactHits.get(ip) || []).filter((t) => now - t < win);
  if (hits.length >= 5) return res.status(429).json({ ok: false, error: 'Too many messages — please try again shortly.' });
  hits.push(now); contactHits.set(ip, hits);

  const esc = (s) => String(s || '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const rows = [['Name', name], ['Email', email], ['Phone', phone], ['Needs help with', service], ['Message', message]]
    .filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 12px;font-weight:bold;color:#1F334C;vertical-align:top">${k}</td><td style="padding:6px 12px;color:#1c2c40">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const html = `<div style="font-family:Arial,sans-serif"><h2 style="color:#1F334C">New website enquiry</h2><table style="border-collapse:collapse">${rows}</table></div>`;
  const text = `New website enquiry\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone || ''}\nService: ${service || ''}\n\n${message || ''}`;
  try {
    const to = process.env.CONTACT_TO || process.env.REPLY_TO || process.env.FROM_EMAIL;
    await sendMail({ to, subject: `New website enquiry from ${name}`, html, text, replyTo: email });
    res.json({ ok: true });
  } catch (e) {
    console.error('contact error', e);
    res.status(500).json({ ok: false, error: 'Could not send your message. Please email us directly.' });
  }
});

// ---- Public: confirm ----
app.get('/confirm', (req, res) => {
  const sub = Subscribers.byConfirmToken(req.query.token);
  if (!sub) return res.status(404).send(page('Link not found', 'This confirmation link is invalid or has expired.'));
  Subscribers.confirm(sub.id);
  res.send(page('You\'re all set! ✓', 'Your subscription is confirmed. Watch for your first monthly newsletter soon.'));
});

// ---- Public: one-click unsubscribe (GET for link, POST for List-Unsubscribe-Post) ----
function doUnsub(req, res) {
  const token = req.query.token || (req.body && req.body.token);
  const sub = Subscribers.byUnsubToken(token);
  if (!sub) return res.status(404).send(page('Link not found', 'This unsubscribe link is invalid.'));
  Subscribers.unsubscribe(sub.id);
  res.send(page('Unsubscribed', 'You\'ve been removed from the list. We\'re sorry to see you go — you can resubscribe anytime.'));
}
app.get('/unsubscribe', doUnsub);
app.post('/unsubscribe', doUnsub);

// ---- Admin (HTTP Basic Auth) ----
function adminAuth(req, res, next) {
  const hdr = req.headers.authorization || '';
  const [, b64] = hdr.split(' ');
  const [u, p] = Buffer.from(b64 || '', 'base64').toString().split(':');
  if (u === (process.env.ADMIN_USER || 'admin') && p === (process.env.ADMIN_PASS || '')) return next();
  res.set('WWW-Authenticate', 'Basic realm="Newsletter Admin"').status(401).send('Authentication required.');
}
app.get(['/admin','/admin/'], adminAuth, (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));

app.get('/admin/api/overview', adminAuth, async (req, res) => {
  res.json({
    counts: Subscribers.counts(),
    sends: Sends.recent(),
    transport: await verifyTransport(),
    templates: Object.entries(templates).map(([m, t]) => ({ month: Number(m), name: t.name, subject: t.subject }))
  });
});
app.get('/admin/api/subscribers', adminAuth, (req, res) => res.json(Subscribers.all()));
app.get('/admin/api/preview/:month', adminAuth, async (req, res) => {
  const r = await sendMonthly({ month: Number(req.params.month), dryRun: true });
  res.set('Content-Type', 'text/html').send(r.previewHtml);
});
app.post('/admin/api/send', adminAuth, async (req, res) => {
  try { res.json(await sendMonthly({ month: Number((req.body || {}).month) })); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.get('/health', (req, res) => res.json({ ok: true }));

// Friendly landing for the API root (this service has no website of its own).
app.get('/', (req, res) => {
  const site = process.env.SITE_URL || '#';
  res.type('html').send('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">'
    + '<title>Bookkeeper Brewer — service</title>'
    + '<body style="font-family:Arial,Helvetica,sans-serif;background:#f2f6fb;color:#1c2c40;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center">'
    + '<div style="max-width:480px;padding:40px 32px;background:#fff;border:1px solid #e4edf5;border-radius:16px;box-shadow:0 18px 44px -24px rgba(31,51,76,.4)">'
    + '<div style="font-family:Georgia,serif;font-size:22px;color:#1F334C;font-weight:bold;margin-bottom:6px">Bookkeeper Brewer</div>'
    + '<p style="color:#5c6b7d;line-height:1.6">This is the newsletter &amp; contact <strong>service</strong> that powers the website’s forms. It’s running normally — there’s no page to view here.</p>'
    + '<a href="' + site + '" style="display:inline-block;margin-top:8px;background:#2b4a6b;color:#fff;text-decoration:none;padding:11px 22px;border-radius:999px;font-weight:600">Go to the website</a>'
    + '</div></body>');
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => {
  console.log(`Newsletter backend on http://localhost:${PORT}  (admin at /admin)`);
  verifyTransport().then((v) => console.log('Mail transport:', v.ok ? 'ready' : 'NOT ready — ' + v.error));
  if ((process.env.SCHEDULER_ENABLED || 'true') === 'true') startScheduler();
});
