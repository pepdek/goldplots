// Checks the BUILT site (dist/client). Runs as the last step of `npm run build`.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';
import { findBanned } from '../../src/lib/banned';
import { DISCLAIMER } from '../../src/components/disclaimer/text';
import { FLAGS } from '../../src/config/site';
import { files } from '../helpers/fixtures';

const DIST = join(import.meta.dirname, '../../dist/client');
const pages = files(DIST, ['.html']);
const load = (rel: string) => parse(readFileSync(join(DIST, rel), 'utf8'));
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const decode = (s: string) =>
  s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');

/** All customer-visible text: text nodes, titles, meta content, alt/aria/title/placeholder/value attributes. */
function visibleText(root: HTMLElement): string {
  const clone = parse(root.toString());
  clone.querySelectorAll('script, style, [data-disclaimer]').forEach((n) => n.remove());
  const attrs = clone.querySelectorAll('*').flatMap((n) =>
    Object.entries(n.attributes)
      .filter(([k]) => ['alt', 'aria-label', 'title', 'placeholder', 'value', 'content'].includes(k) || k.startsWith('data-'))
      .map(([, v]) => v),
  );
  return decode([clone.text, ...attrs].join(' \n '));
}

describe('built site', () => {
  it('was built', () => {
    expect(existsSync(DIST), 'dist/client missing: run astro build first').toBe(true);
    expect(pages.length).toBeGreaterThan(10);
  });

  it('has no banned terms outside the Disclaimer component', () => {
    const problems = pages.flatMap((f) =>
      findBanned(visibleText(load(relative(DIST, f)))).map((m) => `${relative(DIST, f)}: "${m.found}" … ${m.context}`),
    );
    expect(problems, problems.join('\n')).toEqual([]);
  });

  for (const page of ['certificate.html', 'cart.html', 'faq.html']) {
    it(`shows the required disclaimer verbatim on ${page}`, () => {
      const d = load(page).querySelectorAll('[data-disclaimer]').map((n) => squash(decode(n.text)));
      expect(d.some((t) => t.includes(DISCLAIMER))).toBe(true);
    });
  }

  it('FAQ answers the three plain questions', () => {
    const pairs = load('faq.html')
      .querySelectorAll('[data-disclaimer] .plain-answers > div')
      .map((d) => `${squash(decode(d.querySelector('dt')!.text))} ${squash(decode(d.querySelector('dd')!.text))}`);
    expect(pairs).toEqual(['Do I own land? No.', 'Do I get gold? No.', 'Can I visit? Not part of this purchase.']);
  });

  it('states the 60-day refund on the product page and in Terms', () => {
    expect(squash(load('certificate.html').text)).toMatch(/60-day refund, no questions asked/);
    expect(squash(load('terms.html').text)).toMatch(/60-day refund, no questions asked/);
  });

  it('never calls the certificate a "Deed"', () => {
    for (const f of pages) expect(visibleText(load(relative(DIST, f)))).not.toMatch(/\bdeeds?\b/i);
  });

  it('has no fake scarcity, countdowns, reviews or "as seen on"', () => {
    const bad = /(only \d+ left|limited time|hurry|countdown|selling fast|as seen on|testimonial|customer reviews|\d(\.\d)? stars|★)/i;
    for (const f of pages) expect(visibleText(load(relative(DIST, f))), relative(DIST, f)).not.toMatch(bad);
  });

  it('every page has a title, description and one h1; images have alt text; form fields have labels', () => {
    for (const f of pages) {
      const r = load(relative(DIST, f));
      const name = relative(DIST, f);
      expect(r.querySelector('title')?.text.trim(), name).toBeTruthy();
      expect(r.querySelector('meta[name="description"]')?.getAttribute('content'), name).toBeTruthy();
      expect(r.querySelectorAll('h1').length, name).toBe(1);
      expect(r.querySelector('html')?.getAttribute('lang'), name).toBe('en');
      for (const img of r.querySelectorAll('img')) expect(img.hasAttribute('alt'), name).toBe(true);
      for (const input of r.querySelectorAll('input:not([type="hidden"]), select, textarea')) {
        const id = input.getAttribute('id');
        const labelled = (id && r.querySelector(`label[for="${id}"]`)) || input.closest('label');
        expect(labelled, `${name}: field ${input.getAttribute('name')} needs a label`).toBeTruthy();
      }
    }
  });

  it('respects SALES_OPEN', () => {
    const all = pages.map((f) => load(relative(DIST, f)));
    const linksTo = (prefix: string) => all.some((r) => r.querySelectorAll(`a[href^="${prefix}"]`).length > 0);
    const pdpForm = load('certificate.html').querySelector('form[data-pdp]');
    if (FLAGS.SALES_OPEN) {
      expect(pdpForm, 'product page needs the personalization form').toBeTruthy();
      expect(load('certificate.html').querySelector('[data-add]')).toBeTruthy();
      expect(load('cart.html').querySelector('[data-checkout]')).toBeTruthy();
      expect(load('index.html').querySelector('[data-cart-count]')).toBeTruthy();
    } else {
      expect(pdpForm, 'no personalization form while SALES_OPEN=false').toBeNull();
      expect(all.some((r) => r.querySelector('[data-add], [data-checkout], #cart-drawer, [data-cart-count]')), 'no cart or checkout UI while SALES_OPEN=false').toBe(false);
      expect(linksTo('/cart'), 'no page may link to the cart while SALES_OPEN=false').toBe(false);
      expect(squash(load('index.html').text)).toContain('Join the waitlist');
    }
    // /checkout is only a redirect to /cart now.
    expect(load('checkout.html').querySelector('meta[http-equiv="refresh"]')?.getAttribute('content')).toContain(FLAGS.SALES_OPEN ? '/cart' : '/waitlist');
  });

  it('shows Paydirt as "Coming soon" with only a waitlist checkbox while PAYDIRT_ENABLED=false', () => {
    if (FLAGS.PAYDIRT_ENABLED) return;
    for (const f of pages) {
      const name = relative(DIST, f);
      if (name === 'waitlist.html') continue; // the waitlist's own "tell me when" checkbox
      if (name === 'checkout.html') continue;
      expect(load(name).querySelector('input[name="paydirt"]'), name).toBeNull();
    }
    expect(squash(load('certificate.html').text)).toContain('Coming soon.');
  });

  it('builds a landing page for every occasion, each with a sample certificate and the disclaimer', () => {
    for (const slug of ['birthday', 'christmas', 'fathers-day', 'mothers-day', 'anniversary', 'valentines-day', 'graduation', 'retirement', 'in-memory', 'just-because']) {
      const r = load(`gifts/${slug}.html`);
      expect(r.querySelector('.cert--sample'), slug).toBeTruthy();
      expect(squash(decode(r.querySelector('[data-disclaimer]')!.text))).toContain(DISCLAIMER);
    }
    expect(squash(load('gifts/in-memory.html').querySelector('.cert')!.text)).toContain('In memory of');
  });

  it('labels every sample certificate as a sample', () => {
    for (const f of pages) {
      const r = load(relative(DIST, f));
      for (const c of r.querySelectorAll('.cert--sample')) expect(c.querySelector('.cert__ribbon')?.text).toBe('Sample');
    }
  });

  it('consent banner offers Decline exactly as prominently as Accept', () => {
    for (const f of pages) {
      const r = load(relative(DIST, f));
      const banner = r.querySelector('#consent');
      if (!banner) continue;
      const a = banner.querySelector('[data-consent="accept"]')!;
      const d = banner.querySelector('[data-consent="decline"]')!;
      expect(a.getAttribute('class')).toBe(d.getAttribute('class'));
    }
  });
});
