// Renders the sample certificate used for product images.
// Run: npx tsx scripts/product-images/sample-pdf.ts /tmp/sample.pdf
import { writeFileSync } from 'node:fs';
import { renderCertificatePdf } from '../../src/lib/pdf';
import { COPY } from '../../src/content/copy';
import { CLAIM, SITE_URL } from '../../src/config/site';

const out = process.argv[2] ?? 'sample.pdf';
const bytes = await renderCertificatePdf({
  number: 128,
  recipientName: COPY.sample.name,
  message: COPY.sample.message,
  issuedDate: '2026-12-16',
  commemoratedDate: COPY.sample.date,
  dedication: 'presented',
  publicUrl: `${SITE_URL}/c/128`,
  claimHolder: CLAIM.holderLegalName,
});
writeFileSync(out, bytes);
console.log(`wrote ${out}`);
