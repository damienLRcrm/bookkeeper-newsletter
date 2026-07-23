// Email transport. Wraps nodemailer and selects a transport from MAIL_TRANSPORT:
//   "ses"      -> Amazon SES over SMTP (recommended)
//   "smtp"     -> generic SMTP (Google Workspace / Microsoft 365 / other)
//   "postmark" -> Postmark over SMTP
import nodemailer from 'nodemailer';

const env = (k, d = '') => process.env[k] || d;

let transporter;
export function getTransport() {
  if (transporter) return transporter;
  const kind = env('MAIL_TRANSPORT', 'ses').toLowerCase();

  if (kind === 'ses') {
    transporter = nodemailer.createTransport({
      host: env('SES_SMTP_HOST', 'email-smtp.us-east-1.amazonaws.com'),
      port: Number(env('SES_SMTP_PORT', '587')),
      secure: false,
      auth: { user: env('SES_SMTP_USER'), pass: env('SES_SMTP_PASS') }
    });
  } else if (kind === 'postmark') {
    transporter = nodemailer.createTransport({
      host: 'smtp.postmarkapp.com',
      port: 587,
      secure: false,
      auth: { user: env('POSTMARK_SERVER_TOKEN'), pass: env('POSTMARK_SERVER_TOKEN') }
    });
  } else { // generic smtp
    transporter = nodemailer.createTransport({
      host: env('SMTP_HOST'),
      port: Number(env('SMTP_PORT', '587')),
      secure: env('SMTP_SECURE', 'false') === 'true',
      auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') }
    });
  }
  return transporter;
}

/** Send one email. `headers` lets us add List-Unsubscribe for one-click unsub.
 *  `replyTo` overrides the default reply address (e.g. a contact form sender). */
export async function sendMail({ to, subject, html, text, headers, replyTo }) {
  const from = `"${env('FROM_NAME', 'Bookkeeper Brewer')}" <${env('FROM_EMAIL')}>`;
  const msg = {
    from, to, subject, html, text,
    replyTo: replyTo || env('REPLY_TO', env('FROM_EMAIL')),
    headers: headers || {}
  };
  if (env('MAIL_TRANSPORT', 'ses').toLowerCase() === 'postmark') {
    msg.headers['X-PM-Message-Stream'] = env('POSTMARK_MESSAGE_STREAM', 'broadcast');
  }
  return getTransport().sendMail(msg);
}

/** Verify the transport is configured/reachable (used at startup + admin). */
export async function verifyTransport() {
  try { await getTransport().verify(); return { ok: true }; }
  catch (e) { return { ok: false, error: e.message }; }
}
