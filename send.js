// Core send routine: deliver a month's template to all confirmed subscribers,
// with throttling, per-recipient logging, and a one-click List-Unsubscribe header.
import { Subscribers, Sends } from './db.js';
import { templateForMonth } from './templates.js';
import { renderNewsletter } from './emailLayout.js';
import { sendMail } from './email.js';

const env = (k, d = '') => process.env[k] || d;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function unsubUrl(sub) {
  return `${env('PUBLIC_BASE_URL', 'http://localhost:3000')}/unsubscribe?token=${sub.unsub_token}`;
}
export function confirmUrl(sub) {
  return `${env('PUBLIC_BASE_URL', 'http://localhost:3000')}/confirm?token=${sub.confirm_token}`;
}

/**
 * Send the newsletter for `month` (1-12; defaults to current month).
 * @param {object} opts { month, dryRun }  dryRun renders without sending.
 * @returns {object} summary
 */
export async function sendMonthly({ month, dryRun = false } = {}) {
  const tpl = templateForMonth(month);
  const recipients = Subscribers.confirmed();
  const limit = Number(env('SEND_BATCH_LIMIT', '0')) || recipients.length;
  const delay = Number(env('SEND_DELAY_MS', '250'));

  if (dryRun) {
    const sample = recipients[0] || { name: 'Sample Client', email: 'sample@example.com', unsub_token: 'demo' };
    const preview = renderNewsletter(tpl, sample, unsubUrl(sample));
    return { dryRun: true, month: tpl.month, subject: preview.subject, recipientCount: recipients.length, previewHtml: preview.html };
  }

  const sendId = Sends.record(tpl.month, tpl.subject, 0, 0);
  let ok = 0, fail = 0, n = 0;
  for (const sub of recipients) {
    if (n++ >= limit) break;
    const u = unsubUrl(sub);
    const { subject, html, text } = renderNewsletter(tpl, sub, u);
    try {
      await sendMail({
        to: sub.email, subject, html, text,
        headers: {
          'List-Unsubscribe': `<${u}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
        }
      });
      ok++; Sends.log(sendId, sub, true);
    } catch (e) {
      fail++; Sends.log(sendId, sub, false, e.message);
    }
    if (delay) await sleep(delay);
  }
  // update send tallies
  const db = (await import('./db.js')).default;
  db.prepare('UPDATE sends SET recipients=?, failures=? WHERE id=?').run(ok, fail, sendId);
  return { month: tpl.month, subject: tpl.subject, sent: ok, failed: fail, total: recipients.length };
}
