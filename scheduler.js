// Monthly auto-send scheduler using node-cron.
// Fires SEND_CRON (default 09:00 on the 1st) and sends the CURRENT month's template.
import cron from 'node-cron';
import { sendMonthly } from './send.js';

export function startScheduler() {
  const expr = process.env.SEND_CRON || '0 9 1 * *';
  const tz = process.env.TZ || 'America/New_York';
  if (!cron.validate(expr)) {
    console.error('Invalid SEND_CRON expression:', expr, '— scheduler NOT started.');
    return;
  }
  cron.schedule(expr, async () => {
    const month = new Date().getMonth() + 1;
    console.log(`[scheduler] Sending month ${month} newsletter…`);
    try {
      const r = await sendMonthly({ month });
      console.log('[scheduler] done:', r);
    } catch (e) {
      console.error('[scheduler] send failed:', e.message);
    }
  }, { timezone: tz });
  console.log(`[scheduler] active — "${expr}" (${tz})`);
}
