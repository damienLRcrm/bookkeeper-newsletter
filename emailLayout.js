// HTML email layouts (inline styles for broad email-client support).
// Blue & white theme anchored on #1F334C to match the website.

const NAVY = '#1F334C';
const BLUE = '#2b4a6b';
const ACCENT = '#5b9bd5';
const INK = '#1c2c40';
const MUTED = '#5c6b7d';
const LIGHT = '#f2f6fb';

const env = (k, d = '') => process.env[k] || d;

function footer(unsubUrl) {
  const biz = env('BUSINESS_NAME', 'Bookkeeper Brewer LLC');
  const addr = env('BUSINESS_ADDRESS', '');
  return `
    <tr><td style="padding:24px 32px;border-top:1px solid #e4edf5;color:${MUTED};font-size:12px;line-height:1.6;font-family:Arial,Helvetica,sans-serif">
      <p style="margin:0 0 6px"><strong>${biz}</strong>${addr ? ' · ' + addr : ''}</p>
      <p style="margin:0 0 6px">You're receiving this because you subscribed at ${env('FROM_NAME', 'our website')}.
        <a href="${unsubUrl}" style="color:${BLUE}">Unsubscribe</a> at any time.</p>
      <p style="margin:0;color:#93a1b0">This email is general information, not tax or accounting advice. Please reach out about your specific situation.</p>
    </td></tr>`;
}

function shell(innerRows, unsubUrl) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${LIGHT}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${LIGHT};padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4edf5">
        <tr><td style="background:${NAVY};padding:22px 32px">
          <span style="color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:bold">${env('FROM_NAME', 'Bookkeeper Brewer')}</span>
          <span style="color:${ACCENT};font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;display:block;margin-top:2px;text-transform:uppercase">Bookkeeping · QuickBooks · Payroll</span>
        </td></tr>
        ${innerRows}
        ${footer(unsubUrl)}
      </table>
    </td></tr>
  </table>
</body></html>`;
}

const MONTH_FILES = ['', 'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Build a full monthly newsletter email from a template object + subscriber. */
export function renderNewsletter(tpl, subscriber, unsubUrl) {
  const first = (subscriber.name || '').split(' ')[0] || 'there';
  const body = String(tpl.body).replace(/\{\{first_name\}\}/g, first);
  const assetBase = env('PUBLIC_BASE_URL', '').replace(/\/$/, '');
  const bannerFile = MONTH_FILES[tpl.month] || '';
  const banner = bannerFile
    ? `<tr><td style="padding:0;line-height:0"><img src="${assetBase}/assets/newsletter/${bannerFile}.png" width="600" alt="${env('FROM_NAME', 'Bookkeeper Brewer')} — ${bannerFile} newsletter" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>`
    : '';
  const cta = tpl.cta
    ? `<tr><td style="padding:4px 32px 32px" align="left">
         <a href="${tpl.cta.href}" style="background:${BLUE};color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;padding:13px 26px;border-radius:999px;display:inline-block">${tpl.cta.label} &rarr;</a>
       </td></tr>`
    : '';
  const inner = `
    ${banner}
    <tr><td style="padding:30px 32px 8px;font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:16px;line-height:1.65">
      <p style="margin:0 0 14px">Hi ${first},</p>
    </td></tr>
    <tr><td style="padding:0 32px 8px;font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:16px;line-height:1.65">
      ${body}
      <p style="margin:16px 0 4px">Warmly,<br>${env('FROM_NAME', 'Bookkeeper Brewer')}</p>
    </td></tr>
    ${cta}`;
  return { subject: tpl.subject, html: shell(inner, unsubUrl), text: htmlToText(body, first, tpl) };
}

/** Double opt-in confirmation email. */
export function renderConfirmation(subscriber, confirmUrl, unsubUrl) {
  const first = (subscriber.name || '').split(' ')[0] || 'there';
  const inner = `
    <tr><td style="padding:30px 32px;font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:16px;line-height:1.65">
      <p style="margin:0 0 14px">Hi ${first},</p>
      <p style="margin:0 0 14px">Thanks for subscribing to the ${env('FROM_NAME', 'Bookkeeper Brewer')} monthly newsletter — seasonal tax &amp; bookkeeping tips, once a month.</p>
      <p style="margin:0 0 22px">Please confirm your email address to start receiving it:</p>
      <p style="margin:0 0 8px"><a href="${confirmUrl}" style="background:${BLUE};color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;padding:13px 28px;border-radius:999px;display:inline-block">Confirm my subscription &rarr;</a></p>
      <p style="margin:18px 0 0;color:${MUTED};font-size:13px">If you didn't request this, you can safely ignore this email — you won't be added.</p>
    </td></tr>`;
  return { subject: 'Please confirm your subscription', html: shell(inner, unsubUrl),
    text: `Hi ${first},\n\nPlease confirm your subscription to the ${env('FROM_NAME','Bookkeeper Brewer')} newsletter:\n${confirmUrl}\n\nIf you didn't request this, ignore this email.` };
}

function htmlToText(body, first, tpl) {
  const stripped = body.replace(/<li>/g, '\n- ').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const cta = tpl.cta ? `\n\n${tpl.cta.label}: ${tpl.cta.href}` : '';
  return `Hi ${first},\n\n${stripped}${cta}\n\nWarmly,\n${env('FROM_NAME','Bookkeeper Brewer')}`;
}
