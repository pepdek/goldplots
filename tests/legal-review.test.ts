// Generates LEGAL_REVIEW.md from the live copy, and fails the build if the
// committed file is stale. Regenerate with: npm run legal:review
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { COPY } from '../src/content/copy';
import { DISCLAIMER_TEMPLATE, PLAIN_ANSWERS, CLAIM_STATUS_LINES, DISCLAIMER_HEADING } from '../src/components/disclaimer/text';
import { CLAIM_MEDIA } from '../src/content/claim-media';
import { confirmationEmail, giftEmail } from '../src/lib/email';
import { certificateTextBlocks } from '../src/lib/pdf';
import { checkoutParams } from '../src/lib/stripe';
import { CLAIM, SELLER, PRICES, REFUND_DAYS, formatPrice } from '../src/config/site';
import { walkStrings, files, sampleOrder, links } from './helpers/fixtures';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'LEGAL_REVIEW.md');

const COUNSEL_QUESTIONS = [
  '**Brand name.** "GoldPlots" pairs "gold" with "plots", which suggests land and gold, the two things the product does not include. The brief bans "your plot" and "plot of land" but the brand itself carries the same implication. Please advise whether the name is acceptable with the disclaimer, or should change before launch. A trademark clearance search has not been done.',
  '**1955 "Klondike Big Inch" reference.** The brief requires it on the Home page. That promotion is widely remembered for involving land, so citing it may itself create a land impression; the copy adds "Ours is not a revival of it. It is a commemorative certificate only." It also names Quaker Oats (a trademark) in a historical sense. Please approve or adjust.',
  '**Claim Holder relationship.** The site names the Claim Holder, describes the claims as "real, working", uses their photos (when supplied) and promises season dispatches "while the Claim Holder operates the claims". Confirm a written agreement covers naming them, photo use, the dispatches, and what happens if the claims are transferred, lapse or stop operating.',
  '**Seller identity.** The seller may differ from the Claim Holder. Placeholders: [SELLER LEGAL NAME], [SELLER MAILING ADDRESS], [CONTACT EMAIL].',
  '**Terms of Sale.** Liability, governing law, dispute resolution and effective date are placeholders ([COUNSEL TO SUPPLY], [TERMS EFFECTIVE DATE]).',
  '**Taxes and currency.** Prices are in US dollars (to confirm). Sales tax / GST/HST treatment of a digital novelty and a shipped print has not been configured in Stripe.',
  '**Email consent (CASL / CAN-SPAM).** Season dispatches and the waitlist are opt-in checkboxes, unchecked by default. Confirm wording, sender identification and unsubscribe requirements, especially for Canadian recipients.',
  '**Privacy.** Retention periods and the final processor list are placeholders. Analytics loads only after an explicit "Accept". Confirm PIPEDA / US state law requirements.',
  `**Refunds.** ${REFUND_DAYS}-day no-questions refund. Confirm whether shipping is refunded for the print edition and that no return is required (current copy: "we’ll refund your payment").`,
  '**Gift messages (user text).** Buyers write names and messages printed on certificates. The site blocks banned terms and TV-show names in these fields; confirm this is sufficient.',
  '**Paydirt add-on.** Built behind PAYDIRT_ENABLED (off). No product details exist yet. Selling material from a placer claim raises separate questions (Placer Mining Act, export, implied gold content, consumer expectations). Needs its own review before the flag is turned on.',
  '**Acreage.** The Claim page states "about 550 acres" as a fact about the claim group. Confirm this does not read as an offer of area to buyers alongside the brand name.',
  '**Memorial use.** Certificates can read "In memory of" with a date. Confirm the memorial landing page (/gifts/in-memory) and wording are appropriate.',
  '**Service promises.** New copy states "PDF emailed within minutes of payment" and "Secure checkout by Stripe". Both are true by design (the webhook sends the email immediately), but delays at Stripe or the email provider are possible. Confirm the wording.',
  '**"Is the claim group real? Yes."** The FAQ answers this directly from the facts supplied. Confirm the Claim Holder agrees to this description.',
  '**TV shows. The site states it is not affiliated with any TV show or network, without naming any. Confirm the banned-brands list (section 11) is sufficient.',
];

function generate(): string {
  const out: string[] = [];
  const h = (s: string) => out.push('', s, '');
  out.push('# LEGAL_REVIEW — GoldPlots');
  out.push('');
  out.push('Generated from the code by `npm run legal:review`. Do not edit by hand: the build fails if this file is out of date with the copy.');
  out.push('Every customer-facing string on the site, in emails, on the certificate PDF and on Stripe Checkout is below, for counsel to approve.');
  out.push('');
  out.push('Placeholders look like `[IN CAPITALS]`. The site must not launch while any remain (`npm run check:launch`).');

  h('## 1. Questions for counsel');
  COUNSEL_QUESTIONS.forEach((q, i) => out.push(`${i + 1}. ${q}`));

  h('## 2. Required disclaimer (verbatim)');
  out.push(`> ${DISCLAIMER_TEMPLATE}`);
  out.push('');
  out.push(`\`[CLAIM HOLDER]\` is filled from config: currently \`${CLAIM.holderLegalName}\`.`);
  out.push('');
  out.push('Appears on: every marketing page (Home, How it works, The claim, Gifts, Waitlist, Terms), the product page (/certificate), the checkout page (/checkout), FAQ, each certificate page (/c/N), the certificate PDF, the confirmation email, the gift email, and Stripe’s hosted checkout (above the Pay button). Tests enforce the product page, checkout page, FAQ, PDF and confirmation email.');

  h('## 3. Other text inside the Disclaimer component');
  out.push(`- Heading: ${DISCLAIMER_HEADING}`);
  out.push('- FAQ plain answers:');
  PLAIN_ANSWERS.forEach((p) => out.push(`  - ${p.q} ${p.a}`));
  out.push('- The Claim page, legal status:');
  CLAIM_STATUS_LINES.forEach((l) => out.push(`  - ${l}`));

  h('## 4. Facts and prices used in copy');
  out.push(`- Claim group: ${CLAIM.claimCount} grouped placer claims, about ${CLAIM.areaAcres} acres, ${CLAIM.creek}, ${CLAIM.driveFromDawson}.`);
  out.push(`- Claim Holder: ${CLAIM.holderLegalName}`);
  out.push(`- Grant numbers: ${CLAIM.grantNumbers.length ? CLAIM.grantNumbers.join(', ') : CLAIM.grantNumbersPlaceholder}`);
  out.push(`- Seller: ${SELLER.legalName}, ${SELLER.mailingAddress}, ${SELLER.contactEmail}`);
  out.push(`- Prices: digital ${formatPrice(PRICES.digital)}; print ${formatPrice(PRICES.print)} + shipping. Refund window: ${REFUND_DAYS} days.`);

  h('## 5. Terms of Sale (as displayed)');
  out.push(`### ${COPY.terms.h1}`, '', COPY.terms.updated, '', COPY.terms.counselNote, '', `**${COPY.terms.disclaimerIntro}**`, '', `> ${DISCLAIMER_TEMPLATE}`);
  for (const s of COPY.terms.sections) out.push('', `#### ${s.heading}`, '', ...s.body.flatMap((b) => [b, '']));

  h('## 6. Privacy and Refunds (as displayed)');
  out.push(`### ${COPY.privacy.h1}`, '', COPY.privacy.updated, '', COPY.privacy.counselNote);
  for (const s of COPY.privacy.sections) out.push('', `#### ${s.heading}`, '', ...s.body.flatMap((b) => [b, '']));
  out.push('', `### ${COPY.refunds.h1}`, '', COPY.refunds.lede, '', ...COPY.refunds.body.flatMap((b) => [b, '']));

  h('## 7. Every customer-facing string (key → text)');
  out.push('Text in `{curly braces}` is filled in at runtime (certificate number, date, email address).');
  out.push('');
  out.push('| Key | Text |');
  out.push('|---|---|');
  for (const { path, text } of walkStrings(COPY, 'COPY')) out.push(`| \`${path}\` | ${text.replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`);
  for (const { path, text } of walkStrings(CLAIM_MEDIA, 'CLAIM_MEDIA')) out.push(`| \`${path}\` | ${text.replace(/\|/g, '\\|')} |`);

  h('## 8. Emails (sample render, plain-text version)');
  const fixedLinks = { download: 'https://goldplots.com/api/certificate/42?exp=…&sig=…', share: 'https://goldplots.com/c/42?k=…' };
  void links;
  for (const [title, m] of [
    ['Confirmation email (print edition, scheduled gift, dispatches opted in)', confirmationEmail([sampleOrder], new Map([[sampleOrder.certificate_number, fixedLinks]]))],
    ['Gift email to the recipient', giftEmail(sampleOrder, fixedLinks)],
  ] as const) {
    out.push(`### ${title}`, '', `Subject: ${m.subject}`, '', '```text', m.text, '```', '');
  }

  h('## 9. Certificate PDF text (in order)');
  for (const b of certificateTextBlocks({ number: 42, recipientName: 'Sam Rivera', message: 'Happy Father’s Day.', issuedDate: '2026-12-16', commemoratedDate: '1958-03-02', publicUrl: 'https://goldplots.com/c/42' })) {
    out.push(`- **${b.kind}**: ${b.text}`);
  }

  h('## 10. Stripe Checkout text');
  for (const edition of ['digital', 'print'] as const) {
    const p = checkoutParams(
      [{ edition, recipientName: 'Sam Rivera', message: '', occasion: 'none', dedication: 'presented', commemoratedDate: '', gift: false, recipientEmail: '', deliveryDate: '', dispatches: false, paydirt: false, paydirtWaitlist: false }],
      { siteUrl: 'https://goldplots.com', cartId: 'cart_…', shippingRateId: 'shr_…' },
    );
    const li = p.line_items![0].price_data!;
    out.push(`- ${edition}: **${li.product_data!.name}** — ${li.product_data!.description} — ${formatPrice(li.unit_amount!)}`);
  }
  out.push(`- Text above the Pay button (custom_text.submit): the required disclaimer, verbatim.`);
  out.push(`- Stripe’s own checkout UI text is Stripe’s and is not listed here.`);

  h('## 11. Marketing files');
  for (const f of files(join(ROOT, 'marketing'), ['.md', '.txt', '.html'])) {
    out.push(`### ${relative(ROOT, f)}`, '', '```text', readFileSync(f, 'utf8').trim(), '```', '');
  }

  h('## 12. Banned terms (enforced by the build)');
  out.push('Customer-facing text may not contain these anywhere outside the Disclaimer component. Buyer-entered names and messages are checked against the same lists.');
  out.push('', '```text', readFileSync(join(ROOT, 'config/banned-terms.txt'), 'utf8').trim(), '```', '', '```text', readFileSync(join(ROOT, 'config/banned-brands.txt'), 'utf8').trim(), '```');
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

describe('LEGAL_REVIEW.md', () => {
  it('is up to date with the copy', () => {
    const fresh = generate();
    if (process.env.UPDATE_LEGAL_REVIEW === '1') {
      writeFileSync(OUT, fresh);
      return;
    }
    expect(existsSync(OUT), 'LEGAL_REVIEW.md missing: run npm run legal:review').toBe(true);
    expect(readFileSync(OUT, 'utf8') === fresh, 'LEGAL_REVIEW.md is stale: run npm run legal:review').toBe(true);
  });
});
