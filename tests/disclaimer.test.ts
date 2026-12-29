// The required disclaimer must appear verbatim on the certificate PDF and the
// confirmation email (and on pages: see tests/dist/pages.test.ts).
import { describe, it, expect } from 'vitest';
import { extractText, getDocumentProxy } from 'unpdf';
import { DISCLAIMER_TEMPLATE, disclaimerText } from '../src/components/disclaimer/text';
import { renderCertificatePdf } from '../src/lib/pdf';
import { confirmationEmail, giftEmail } from '../src/lib/email';
import { sampleOrder, links } from './helpers/fixtures';

const BRIEF =
  "This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.";

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const decode = (s: string) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

describe('required disclaimer', () => {
  it('matches the brief word for word', () => {
    expect(DISCLAIMER_TEMPLATE).toBe(BRIEF);
    expect(disclaimerText('Example Placer Holdings Ltd.')).toBe(BRIEF.replace('[CLAIM HOLDER]', 'Example Placer Holdings Ltd.'));
  });

  it('is printed verbatim on the certificate PDF', async () => {
    const holder = 'Example Placer Holdings Ltd.';
    const bytes = await renderCertificatePdf({
      number: 7,
      recipientName: 'Zoë Ñúñez-O’Brien',
      message: 'A long message to check wrapping. '.repeat(8).slice(0, 280),
      issuedDate: '2026-12-16',
      dedication: 'memory',
      commemoratedDate: '1941-05-09',
      publicUrl: 'https://goldplots.com/c/7',
      claimHolder: holder,
    });
    const pdf = await getDocumentProxy(bytes);
    const { text } = await extractText(pdf, { mergePages: true });
    const t = squash(text as string);
    expect(t).toContain(squash(disclaimerText(holder)));
    expect(t).toContain('Commemorative Certificate');
    expect(t).toContain('No. 000007');
    expect(t).toContain('Zoë Ñúñez-O’Brien');
    expect(t).toContain('In memory of');
    expect(t).toContain('May 9, 1941');
    expect(t).not.toMatch(/\bDeed\b/i);
  });

  it('is in the confirmation email (HTML and text) and the gift email', () => {
    const holder = 'Example Placer Holdings Ltd.';
    const d = disclaimerText(holder);
    const c = confirmationEmail([sampleOrder], new Map([[sampleOrder.certificate_number, links]]), holder);
    expect(decode(c.html)).toContain(d);
    expect(c.text).toContain(d);
    const g = giftEmail(sampleOrder, links, holder);
    expect(decode(g.html)).toContain(d);
    expect(g.text).toContain(d);
  });
});
