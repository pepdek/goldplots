// Fails the build if any banned term appears in customer-facing text outside the
// Disclaimer component. (Built HTML is checked again in tests/dist/pages.test.ts.)
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { findBanned, createMatcher } from '../src/lib/banned';
import { COPY } from '../src/content/copy';
import { CLAIM_MEDIA } from '../src/content/claim-media';
import { DISCLAIMER, PLAIN_ANSWERS, CLAIM_STATUS_LINES } from '../src/components/disclaimer/text';
import { confirmationEmail, giftEmail } from '../src/lib/email';
import { walkStrings, files, sampleOrder, links, emailWithoutDisclaimer } from './helpers/fixtures';
import { certificateTextBlocks } from '../src/lib/pdf';
import { checkoutParams } from '../src/lib/stripe';

const ROOT = join(import.meta.dirname, '..');

function expectClean(items: { path: string; text: string }[]) {
  const problems = items.flatMap(({ path, text }) => findBanned(text).map((m) => `${path}: "${m.found}" (rule: ${m.term}) … ${m.context}`));
  expect(problems, `Banned terms found:\n${problems.join('\n')}`).toEqual([]);
}

describe('banned-term matcher', () => {
  it('matches whole words, case-insensitively', () => {
    const f = (s: string) => findBanned(s).map((m) => m.term);
    expect(f('You own it')).toEqual(['own']);
    expect(f('download, known, town, gown')).toEqual([]);
    expect(f('the OWNER’s copy')).toEqual(['owner']);
    expect(f('a great Investment')).toEqual(['investment']);
    expect(f('investigate the creek')).toEqual([]);
    expect(f('acres   you can visit')).toEqual(['acres you']);
    expect(f('An official title deed')).toEqual(expect.arrayContaining(['official', 'deed', 'title deed']));
    expect(f('become a laird')).toEqual(['laird']);
    expect(f('mineral\nrights')).toEqual(['mineral rights']);
  });

  it('blocks TV shows and networks but allows the history', () => {
    const f = (s: string) => findBanned(s).map((m) => m.term);
    expect(f('The Klondike Gold Rush began in 1896.')).toEqual([]);
    expect(f('the 1896 discovery on Bonanza Creek')).toEqual([]);
    expect(f('As seen on Gold Rush')).toEqual(['Gold Rush']);
    expect(f('a gold rush fan')).toEqual(['Gold Rush']);
    expect(f('Watch it on Discovery')).toEqual(['Discovery']);
    expect(f('discovery+ subscribers')).toEqual(['Discovery+']);
    expect(f('the Discovery Channel')).toContain('Discovery Channel');
    expect(f('Parker’s Trail')).toEqual(['Parker\'s Trail']);
    expect(f('Tony Beets')).toEqual(['Tony Beets']);
  });

  it('reads both config lists', () => {
    const m = createMatcher({ terms: 'foo\n# comment\n', brands: '=Bar\n' });
    expect(m('FOO bar Bar').map((x) => x.term)).toEqual(['foo', 'Bar']);
  });
});

describe('no banned terms outside the Disclaimer component', () => {
  it('the Disclaimer component does contain banned terms (so the exclusion is doing real work)', () => {
    expect(findBanned(DISCLAIMER).length).toBeGreaterThan(0);
    expect(findBanned(PLAIN_ANSWERS.map((p) => p.q).join(' ')).length).toBeGreaterThan(0);
    expect(findBanned(CLAIM_STATUS_LINES.join(' ')).length).toBeGreaterThan(0);
  });

  it('COPY (all page copy, metadata, emails, PDF and Stripe strings)', () => {
    expectClean(walkStrings(COPY, 'COPY'));
  });

  it('claim photo alt text and captions', () => {
    expectClean(walkStrings(CLAIM_MEDIA, 'CLAIM_MEDIA'));
  });

  it('rendered emails (excluding the disclaimer block)', () => {
    for (const [name, m] of [
      ['confirmation', confirmationEmail([sampleOrder], new Map([[42, links]]))],
      ['confirmation-many', confirmationEmail([sampleOrder, { ...sampleOrder, certificate_number: 43, delivery_sent_at: '2027-06-20' }], new Map([[42, links], [43, links]]))],
      ['gift', giftEmail(sampleOrder, links)],
    ] as const) {
      const e = emailWithoutDisclaimer(m);
      expectClean([
        { path: `${name}.subject`, text: e.subject },
        { path: `${name}.html`, text: e.html },
        { path: `${name}.text`, text: e.text },
      ]);
    }
  });

  it('certificate PDF text (excluding the disclaimer)', () => {
    const blocks = certificateTextBlocks({ number: 42, recipientName: 'Sam', message: 'Hello', issuedDate: '2026-12-16', publicUrl: 'https://goldplots.test/c/42' });
    expectClean(blocks.filter((b) => b.kind !== 'disclaimer').map((b) => ({ path: `pdf.${b.kind}`, text: b.text })));
  });

  it('Stripe Checkout line items (custom_text is the disclaimer)', () => {
    const p = checkoutParams(
      [{ edition: 'print', recipientName: 'Sam', message: '', occasion: 'none', dedication: 'presented', commemoratedDate: '', gift: false, recipientEmail: '', deliveryDate: '', dispatches: false, paydirt: false, paydirtWaitlist: false }],
      { siteUrl: 'https://goldplots.test', cartId: 'cart_1', shippingRateId: 'shr_1' },
    );
    const { custom_text, ...rest } = p;
    expect((custom_text?.submit as { message?: string } | undefined)?.message).toBe(DISCLAIMER);
    expectClean(walkStrings(rest, 'stripe'));
  });

  it('/marketing files', () => {
    const list = files(join(ROOT, 'marketing'), ['.md', '.txt', '.html', '.json', '.csv']);
    expect(list.length).toBeGreaterThan(0);
    const items = list.map((f) => {
      const raw = readFileSync(f, 'utf8');
      // The verbatim disclaimer may be embedded between markers; anything else there fails.
      const text = raw.replace(/<!-- disclaimer -->([\s\S]*?)<!-- \/disclaimer -->/g, (_m, inner: string) => {
        expect(inner.trim().replace(/\s+/g, ' '), `${relative(ROOT, f)}: disclaimer block must be verbatim`).toBe(DISCLAIMER);
        return ' ';
      });
      return { path: relative(ROOT, f), text };
    });
    expectClean(items);
  });

  it('hard-coded text in .astro templates (outside the Disclaimer component and admin)', () => {
    const list = files(join(ROOT, 'src'), ['.astro']).filter((f) => !f.includes(`${join('components', 'disclaimer')}`) && !f.includes(join('pages', 'admin')));
    const items = list.map((f) => {
      let s = readFileSync(f, 'utf8');
      s = s.replace(/^---[\s\S]*?\n---/, ' ');
      s = s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
      // Drop {expressions} (balanced braces) and tags.
      let out = '';
      let depth = 0;
      for (const ch of s) {
        if (ch === '{') depth++;
        else if (ch === '}') depth = Math.max(0, depth - 1);
        else if (depth === 0) out += ch;
      }
      return { path: relative(ROOT, f), text: out.replace(/<[^>]*>/g, ' ') };
    });
    expectClean(items);
  });

  it('the data-disclaimer marker is only used by the Disclaimer component and the email layout', () => {
    const offenders = files(join(ROOT, 'src'), ['.astro', '.ts'])
      .filter((f) => /data-disclaimer|DISCLAIMER_HTML_ATTR/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(ROOT, f))
      .filter((f) => !f.startsWith(join('src', 'components', 'disclaimer')) && f !== join('src', 'lib', 'email.ts'));
    expect(offenders).toEqual([]);
  });
});
