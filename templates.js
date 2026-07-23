// The 12 monthly newsletter templates, keyed by calendar month (1 = January).
// Evergreen copy tuned to the U.S. federal tax calendar for calendar-year
// small businesses. Merge field: {{first_name}} (falls back to "there").
// The layout (src/emailLayout.js) wraps these with branding, the CTA button,
// the physical address, and the one-click unsubscribe link.

export const SITE_URL = process.env.SITE_URL || 'https://bookkeeperbrewer.com';

export const templates = {
  1: {
    name: 'January', subject: 'Your January money checklist (W-2s, 1099s & a fresh start)',
    preview: 'Three deadlines this month — plus the easiest way to start the year organized.',
    cta: { label: 'Send me your 1099 list', href: SITE_URL + '/#contact' },
    body: `
      <p>Happy New Year! January is the busiest compliance month of the year for small businesses, so here's what's on the calendar:</p>
      <ul>
        <li><strong>1099-NEC &amp; W-2 forms are due to recipients and the IRS/SSA by January 31.</strong> If you paid any unincorporated contractor $600 or more last year, they need a 1099 — so make sure you have a signed W-9 on file for each one.</li>
        <li><strong>Q4 estimated tax</strong> (the fourth installment for last year) is due <strong>January 15</strong> if you pay quarterly.</li>
        <li><strong>Close out last year's books</strong> so nothing carries mistakes into the new year.</li>
      </ul>
      <p>The single best thing you can do this month: get every contractor's W-9 in hand now, before the January 31 crunch.</p>`
  },
  2: {
    name: 'February', subject: 'Tax season is here — let\'s make yours easy',
    preview: 'A simple document checklist so your return prep goes smoothly.',
    cta: { label: 'Book a tax-season prep check-in', href: SITE_URL + '/#contact' },
    body: `
      <p>Tax season is officially underway. The businesses that sail through it are the ones whose records are organized <em>before</em> they hand everything off. A few things worth gathering now:</p>
      <ul>
        <li>Year-end financial statements (P&amp;L and balance sheet)</li>
        <li>Bank and credit card statements through December 31</li>
        <li>Loan statements showing year-end balances</li>
        <li>Records of any large equipment or asset purchases</li>
        <li>Mileage logs and home-office details, if they apply to you</li>
      </ul>
      <p>If your books aren't fully reconciled yet, this is the month to catch up — waiting until March or April only adds stress (and often cost) at the busiest time.</p>`
  },
  3: {
    name: 'March', subject: 'March 15: the deadline many owners forget',
    preview: 'If you\'re an S-corp or partnership, your return is due before the personal deadline.',
    cta: { label: 'Confirm my March 15 status', href: SITE_URL + '/#contact' },
    body: `
      <p>Quick but important reminder: <strong>S-corporation (Form 1120-S) and partnership (Form 1065) returns are due March 15</strong>, a full month ahead of the personal filing deadline. Miss it and the late-filing penalties add up per owner, per month — so it's an expensive one to overlook.</p>
      <p>If your return isn't ready, an extension buys you six more months to <em>file</em> — but remember it does <strong>not</strong> extend the time to <em>pay</em> any tax owed.</p>
      <p>Two things to check this month: are your books finalized so the return can be prepared accurately, and do you know whether you're filing or extending?</p>`
  },
  4: {
    name: 'April', subject: 'April 15 is almost here — are you ready?',
    preview: 'Individual returns, C-corp returns, and Q1 estimates all land this month.',
    cta: { label: 'Plan an easier next year', href: SITE_URL + '/#contact' },
    body: `
      <p>April is the month everyone knows. On or around <strong>April 15</strong>:</p>
      <ul>
        <li><strong>Individual tax returns</strong> are due (Schedule C sole proprietors and single-member LLCs, this means you).</li>
        <li><strong>C-corporation returns (Form 1120)</strong> are due.</li>
        <li><strong>Q1 estimated tax</strong> for the current year is due — the first of four.</li>
      </ul>
      <p>If you need more time, an extension gives you until October to file, but any tax you owe is still due in April. It's better to estimate and pay than to guess and get hit with penalties and interest.</p>
      <p>Once the deadline passes, take a breath — then let's set up this year so next April is the easiest one yet.</p>`
  },
  5: {
    name: 'May', subject: 'Tax season\'s over — here\'s your reset',
    preview: 'The quiet months are the best time to fix what tax season revealed.',
    cta: { label: 'Schedule a spring cleanup', href: SITE_URL + '/#contact' },
    body: `
      <p>Now that the April rush is behind us, this is the perfect window to strengthen your books while things are calm. Tax season has a way of exposing the weak spots — missing receipts, messy categories, accounts that never quite reconcile.</p>
      <ul>
        <li>Clean up your chart of accounts so reports actually make sense</li>
        <li>Set (or reset) a simple monthly bookkeeping routine</li>
        <li>Make sure you're set aside for the next estimated payment in June</li>
      </ul>
      <p>If you filed an extension, don't lose momentum — let's get the records finalized while the details are fresh.</p>`
  },
  6: {
    name: 'June', subject: 'You\'re halfway through the year — how are the numbers?',
    preview: 'A 15-minute mid-year review can change how the second half goes.',
    cta: { label: 'Request my mid-year review', href: SITE_URL + '/#contact' },
    body: `
      <p>We're at the halfway mark, which makes June the ideal time for a mid-year financial check-in. It's also a deadline month: <strong>Q2 estimated tax is due June 15.</strong></p>
      <p>A good mid-year review answers three questions:</p>
      <ul>
        <li><strong>Are you on track?</strong> Compare this year's income and expenses to your plan (and to last year).</li>
        <li><strong>Any surprises?</strong> Rising costs, a slow season, or a strong quarter all change your tax picture.</li>
        <li><strong>Is your estimated tax still right?</strong> If profits are up or down, your quarterly payments may need adjusting now — not in April.</li>
      </ul>
      <p>Catching a trend in June gives you six months to act on it. Catching it in April gives you none.</p>`
  },
  7: {
    name: 'July', subject: 'Your game plan for the second half of the year',
    preview: 'Summer\'s slower pace is a gift — here\'s how to use it.',
    cta: { label: 'Talk second-half strategy', href: SITE_URL + '/#contact' },
    body: `
      <p>The first half is in the books. July's slower rhythm is a great time to work <em>on</em> the business instead of just <em>in</em> it. A few ideas:</p>
      <ul>
        <li><strong>Review your pricing and margins.</strong> Costs have likely shifted since January — have your prices kept up?</li>
        <li><strong>Look at your most and least profitable work.</strong> Do more of what pays; rethink what doesn't.</li>
        <li><strong>Tidy up cash flow.</strong> Follow up on aging invoices now so summer doesn't turn into a slow-collections season.</li>
      </ul>
      <p>This is also a smart time to start thinking about any big purchases you're planning, so the timing works in your favor at tax time.</p>`
  },
  8: {
    name: 'August', subject: 'The best month to get ahead (before things get busy)',
    preview: 'A little catch-up now beats a scramble in Q4.',
    cta: { label: 'Get my books caught up', href: SITE_URL + '/#contact' },
    body: `
      <p>August tends to be one of the calmer months — which makes it the perfect time to get ahead before the fourth-quarter push and year-end arrive.</p>
      <ul>
        <li><strong>Catch up any behind-the-scenes bookkeeping</strong> so you're not reconstructing records in December.</li>
        <li><strong>Check your entity and payroll setup.</strong> If your business has grown, your structure may deserve a second look before year-end.</li>
        <li><strong>Refresh your W-9 file.</strong> Collecting them from new vendors now makes January's 1099 season painless.</li>
      </ul>
      <p>Think of August as laying the groundwork so the last third of the year runs smoothly.</p>`
  },
  9: {
    name: 'September', subject: 'September 15: two deadlines you don\'t want to miss',
    preview: 'Q3 estimates are due — and so are extended S-corp and partnership returns.',
    cta: { label: 'Kick off year-end planning', href: SITE_URL + '/#contact' },
    body: `
      <p>September brings a double deadline on the <strong>15th</strong>:</p>
      <ul>
        <li><strong>Q3 estimated tax</strong> (the third installment for the current year) is due.</li>
        <li><strong>Extended S-corporation and partnership returns</strong> are due — if you filed an extension back in March, this is your final date.</li>
      </ul>
      <p>It's also the unofficial start of year-end tax planning. There's still time this fall to make moves that affect your tax bill — retirement contributions, timing of income and expenses, equipment purchases — but only if we start the conversation now rather than in December.</p>`
  },
  10: {
    name: 'October', subject: 'October 15: the last call for extended returns',
    preview: 'Extended individual returns are due — and year-end planning starts now.',
    cta: { label: 'Build my year-end plan', href: SITE_URL + '/#contact' },
    body: `
      <p>If you filed an extension in April, <strong>your individual return is due October 15</strong> — the final deadline, with no further extensions. Let's make sure it's handled.</p>
      <p>With that behind us, the runway to year-end is short, and October is when smart planning happens:</p>
      <ul>
        <li><strong>Estimate where you'll land</strong> for the year so there are no December surprises.</li>
        <li><strong>Map out year-end moves</strong> — retirement contributions, equipment purchases, and expense timing all take weeks, not days, to execute properly.</li>
        <li><strong>Get your books current through Q3</strong> so the picture we're planning from is accurate.</li>
      </ul>
      <p>The owners who plan in October keep options open. The ones who wait until December are just reacting.</p>`
  },
  11: {
    name: 'November', subject: 'Year-end tax moves to make before December 31',
    preview: 'A few decisions this month can lower what you owe in April.',
    cta: { label: 'Review my year-end options', href: SITE_URL + '/#contact' },
    body: `
      <p>The window for lowering this year's tax bill closes on December 31 — and most year-end strategies need to be started in November to be done in time. Worth considering:</p>
      <ul>
        <li><strong>Equipment or software purchases</strong> you were planning anyway may qualify for a first-year deduction.</li>
        <li><strong>Retirement contributions</strong> can reduce taxable income while building your future.</li>
        <li><strong>Timing income and expenses</strong> between this year and next, depending on where you expect to land.</li>
        <li><strong>Charitable giving</strong>, if it fits your goals.</li>
      </ul>
      <p>Every business is different, so these aren't one-size-fits-all — but that's exactly why a quick conversation now is worth it.</p>`
  },
  12: {
    name: 'December', subject: 'Let\'s close out the year the right way',
    preview: 'Your end-of-year checklist — and the first deadline of the new year.',
    cta: { label: 'Start my year-end close', href: SITE_URL + '/#contact' },
    body: `
      <p>As the year winds down, a little wrap-up now makes January's compliance season dramatically easier:</p>
      <ul>
        <li><strong>Collect W-9s</strong> from every contractor you paid $600 or more so 1099s are ready to go.</li>
        <li><strong>Reconcile December</strong> and finalize the year's books.</li>
        <li><strong>Count inventory</strong> if you carry it, and record year-end balances.</li>
        <li><strong>Tie up mileage and expense logs</strong> while the details are fresh.</li>
      </ul>
      <p>One deadline already looms in the new year: <strong>Q4 estimated tax is due January 15.</strong> And don't forget to look forward — a few minutes setting goals and a simple budget for next year turns your books into a real planning tool.</p>`
  }
};

/** Return the template for a given month number (1-12). Defaults to current month. */
export function templateForMonth(month) {
  const m = Number(month) || (new Date().getMonth() + 1);
  return { month: m, ...templates[m] };
}
