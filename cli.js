// Command-line helper for operators.
//   node src/cli.js preview [month]   -> writes preview.html for that month
//   node src/cli.js send [month]      -> sends that month now (defaults to current)
//   node src/cli.js seed              -> add a test confirmed subscriber
import 'dotenv/config';
import fs from 'node:fs';
import { sendMonthly } from './send.js';
import { Subscribers } from './db.js';

const [, , cmd, arg] = process.argv;
const month = arg ? Number(arg) : (new Date().getMonth() + 1);

if (cmd === 'preview') {
  const r = await sendMonthly({ month, dryRun: true });
  fs.writeFileSync('preview.html', r.previewHtml);
  console.log(`Wrote preview.html for ${r.subject} (${r.recipientCount} confirmed recipients).`);
} else if (cmd === 'send') {
  const r = await sendMonthly({ month });
  console.log('Send complete:', r);
} else if (cmd === 'seed') {
  const s = Subscribers.upsert('test@example.com', 'Test Client', 'seed');
  Subscribers.confirm(s.id);
  console.log('Seeded confirmed subscriber test@example.com');
} else {
  console.log('Usage: node src/cli.js [preview|send|seed] [month]');
}
process.exit(0);
