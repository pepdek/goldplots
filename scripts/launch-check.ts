// Launch readiness: fails (exit 1) while any placeholder or unsafe setting remains.
// Run: npm run check:launch
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { COPY } from '../src/content/copy';
import { CLAIM, SELLER, PAYDIRT, CURRENCY } from '../src/config/site';
import { CLAIM_MEDIA } from '../src/content/claim-media';
import { isPlaceholderOutline, polygonsFrom } from '../src/lib/marker';
import { loadBuildFlags } from '../build-flags.mjs';

const ROOT = join(import.meta.dirname, '..');
const fails: string[] = [];
const warns: string[] = [];
const PLACEHOLDER = /\[[A-Z][A-Z0-9 ,.'’/&—:()-]{2,}\]/g;

function walk(v: unknown, path: string, cb: (p: string, s: string) => void) {
  if (typeof v === 'string') cb(path, v);
  else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, cb));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, cb);
}

// 1. Placeholders in copy and config.
const seen = new Set<string>();
const flagsNow = loadBuildFlags('production');
// Covered by dedicated checks below (grant numbers) or irrelevant while the feature is off.
const skip = new Set(['.COPY.claim.grantPending', '.CLAIM.grantNumbersPlaceholder', ...(flagsNow.PAYDIRT_ENABLED ? [] : ['.COPY.checkout.paydirtDescription'])]);
walk({ COPY, CLAIM, SELLER }, '', (p, s) => {
  if (skip.has(p)) return;
  for (const m of s.match(PLACEHOLDER) ?? []) {
    const key = `${m}`;
    if (!seen.has(key)) fails.push(`Placeholder ${m} (first seen at ${p.slice(1)})`);
    seen.add(key);
  }
});
if (!CLAIM.grantNumbers.length) fails.push('CLAIM.grantNumbers is empty (src/config/site.ts)');

// 2. Claim boundary.
const gj = JSON.parse(readFileSync(join(ROOT, 'public/geo/claim-outline.geojson'), 'utf8'));
if (isPlaceholderOutline(gj)) fails.push('public/geo/claim-outline.geojson is still the placeholder');
if (!polygonsFrom(gj).length) fails.push('public/geo/claim-outline.geojson has no polygons');

// 3. Media.
if (!CLAIM_MEDIA.length) warns.push('No claim photos/video listed in src/content/claim-media.ts');
for (const m of CLAIM_MEDIA) {
  if (!existsSync(join(ROOT, 'public', m.src))) fails.push(`Missing media file public${m.src}`);
  if (!m.alt.trim()) fails.push(`Missing alt text for ${m.src}`);
}

// 4. Worker config.
const wrangler = readFileSync(join(ROOT, 'wrangler.jsonc'), 'utf8');
if (/"database_id":\s*"0{8}-0{4}-0{4}-0{4}-0{12}"/.test(wrangler)) fails.push('wrangler.jsonc: D1 database_id is still the placeholder');
if (/"EMAIL_PROVIDER":\s*"log"/.test(wrangler)) fails.push('wrangler.jsonc: EMAIL_PROVIDER is "log" (emails would not be sent)');

// 5. Flags.
const flags = loadBuildFlags('production');
if (flags.PAYDIRT_ENABLED && PAYDIRT.priceCents == null) fails.push('PAYDIRT_ENABLED=true but PAYDIRT.priceCents is not set');
if (flags.PAYDIRT_ENABLED) warns.push('PAYDIRT_ENABLED=true: confirm counsel approved the Paydirt copy and product');
if (!flags.GA4_ID) warns.push('PUBLIC_GA4_ID is not set: analytics and the consent banner are off');
warns.push(`Currency is ${CURRENCY.toUpperCase()}: confirm`);

// 6. Things this script cannot see.
const manual = [
  'Counsel has approved LEGAL_REVIEW.md (regenerate it after any copy change)',
  'Secrets set in Cloudflare: STRIPE_SECRET_KEY (live), STRIPE_WEBHOOK_SECRET, STRIPE_SHIPPING_RATE_ID, DOWNLOAD_SIGNING_SECRET, ADMIN_PASSWORD, RESEND_API_KEY or POSTMARK_SERVER_TOKEN',
  'Stripe webhook endpoint created for checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded',
  'Email sending domain verified (SPF/DKIM) with the email provider',
  'A real test purchase and refund completed in Stripe test mode on the deployed site',
];

for (const f of fails) console.log(`FAIL  ${f}`);
for (const w of warns) console.log(`WARN  ${w}`);
for (const m of manual) console.log(`CHECK ${m}`);
console.log(fails.length ? `\n${fails.length} blocker(s). Not ready to open sales.` : '\nNo blockers found by the script. Complete the CHECK items, then set SALES_OPEN=true.');
process.exit(fails.length ? 1 : 0);
