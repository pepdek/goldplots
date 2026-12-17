import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { markerFor, pointInAny, polygonsFrom, isPlaceholderOutline } from '../src/lib/marker';
import { fathersDay, nextFathersDay, todayPacific, isIsoDate, issuedDate, mothersDay, deliveryDateFor } from '../src/lib/dates';
import { OCCASIONS, occasionBySlug, dedicationLabel } from '../src/lib/occasions';
import { validateOrderInput, validateWaitlist } from '../src/lib/validation';
import { signDownload, verifyDownload, shareKey, verifyShareKey, checkBasicAuth } from '../src/lib/signing';
import { COPY } from '../src/content/copy';
import { formatCertNumber } from '../src/config/site';

const outline = JSON.parse(readFileSync(join(import.meta.dirname, '../public/geo/claim-outline.geojson'), 'utf8'));

describe('commemorative marker', () => {
  it('is deterministic and always inside the outline', () => {
    const polys = polygonsFrom(outline);
    for (let n = 1; n <= 500; n++) {
      const a = markerFor(n, outline);
      expect(markerFor(n, outline)).toEqual(a);
      expect(pointInAny(a, polys)).toBe(true);
    }
    expect(markerFor(1, outline)).not.toEqual(markerFor(2, outline));
  });

  it('respects holes and multipolygons', () => {
    const donut = {
      type: 'MultiPolygon',
      coordinates: [
        [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]], [[2, 2], [8, 2], [8, 8], [2, 8], [2, 2]]],
        [[[20, 20], [21, 20], [21, 21], [20, 21], [20, 20]]],
      ],
    };
    const polys = polygonsFrom(donut);
    for (let n = 1; n <= 300; n++) {
      const [x, y] = markerFor(n, donut);
      expect(pointInAny([x, y], polys)).toBe(true);
      expect(x > 2 && x < 8 && y > 2 && y < 8).toBe(false);
    }
  });

  it('flags the shipped outline as a placeholder', () => {
    expect(isPlaceholderOutline(outline)).toBe(true);
  });
});

describe('dates', () => {
  it("computes Father's Day (third Sunday of June)", () => {
    expect(fathersDay(2026)).toBe('2026-06-21');
    expect(fathersDay(2027)).toBe('2027-06-20');
    expect(fathersDay(2028)).toBe('2028-06-18');
    expect(nextFathersDay('2026-12-16')).toBe('2027-06-20');
    expect(nextFathersDay('2027-06-20')).toBe('2027-06-20');
    expect(nextFathersDay('2027-06-21')).toBe('2028-06-18');
  });
  it("computes Mother's Day and occasion delivery dates", () => {
    expect(mothersDay(2027)).toBe('2027-05-09');
    expect(mothersDay(2026)).toBe('2026-05-10');
    expect(deliveryDateFor('christmas', '2026-12-16')).toBe('2026-12-25');
    expect(deliveryDateFor('christmas', '2026-12-26')).toBe('2027-12-25');
    expect(deliveryDateFor('valentines', '2026-12-16')).toBe('2027-02-14');
    expect(deliveryDateFor('mothers_day', '2026-12-16')).toBe('2027-05-09');
    expect(deliveryDateFor('fathers_day', '2026-12-16')).toBe('2027-06-20');
    expect(deliveryDateFor('today', '2026-12-16')).toBe('2026-12-16');
  });
  it('defines unique occasion ids and slugs with valid presets', () => {
    expect(new Set(OCCASIONS.map((o) => o.id)).size).toBe(OCCASIONS.length);
    expect(new Set(OCCASIONS.map((o) => o.slug)).size).toBe(OCCASIONS.length);
    for (const o of OCCASIONS) {
      expect(['presented', 'honor', 'memory']).toContain(o.dedication);
      expect(o.message.length).toBeLessThanOrEqual(280);
      expect(o.slug).toMatch(/^[a-z-]+$/);
    }
    expect(occasionBySlug('in-memory')!.dedication).toBe('memory');
    expect(dedicationLabel('memory')).toBe('In memory of');
    expect(dedicationLabel('bogus')).toBe('Presented to');
  });
  it('uses Pacific time for "today"', () => {
    expect(todayPacific(new Date('2026-12-17T07:59:00Z'))).toBe('2026-12-16');
    expect(todayPacific(new Date('2026-12-17T08:00:00Z'))).toBe('2026-12-17');
    expect(isIsoDate('2027-02-30')).toBe(false);
    expect(issuedDate('2026-12-17T01:44:27.703Z')).toBe('2026-12-16');
  });
});

describe('order validation', () => {
  const opts = { today: '2026-12-16', printAvailable: true, paydirtAvailable: false };
  const ok = { edition: 'digital', recipient_name: 'Sam Rivera', message: 'Happy birthday!' };

  it('accepts a normal order and trims whitespace', () => {
    const r = validateOrderInput({ ...ok, recipient_name: '  Sam   Rivera ' }, opts);
    expect(r.ok && r.data.recipientName).toBe('Sam Rivera');
  });
  it('rejects messages with banned terms or TV-show names', () => {
    for (const message of ['You now own an acre', 'A great investment', 'As seen on Gold Rush', 'Your land in the Yukon']) {
      const r = validateOrderInput({ ...ok, message }, opts);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.message).toBe(COPY.errors.rephrase);
    }
  });
  it('rejects characters the PDF fonts cannot draw, allows Latin accents', () => {
    expect(validateOrderInput({ ...ok, recipient_name: 'Zoë Ñúñez' }, opts).ok).toBe(true);
    const r = validateOrderInput({ ...ok, recipient_name: '王小明' }, opts);
    expect(!r.ok && r.errors.recipient_name).toBe(COPY.errors.unsupportedCharacters);
  });
  it('enforces length limits', () => {
    expect(validateOrderInput({ ...ok, recipient_name: 'x'.repeat(61) }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...ok, message: 'x'.repeat(281) }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...ok, message: 'x'.repeat(280) }, opts).ok).toBe(true);
  });
  it('validates gift email and delivery date window', () => {
    const g = { ...ok, gift: 'on', recipient_email: 'dad@example.com' };
    expect(validateOrderInput({ ...g, delivery_date: '2026-12-15' }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...g, delivery_date: '2027-12-17' }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...g, delivery_date: '2027-06-20' }, opts).ok).toBe(true);
    const r = validateOrderInput({ ...g, delivery_date: '' }, opts);
    expect(r.ok && r.data.deliveryDate).toBe('2026-12-16');
    expect(validateOrderInput({ ...g, recipient_email: 'nope' }, opts).ok).toBe(false);
  });
  it('validates occasion, dedication and the commemorated date', () => {
    const r = validateOrderInput({ ...ok, occasion: 'memorial', dedication: 'memory', commemorated_date: '1941-05-09' }, opts);
    expect(r.ok && [r.data.occasion, r.data.dedication, r.data.commemoratedDate]).toEqual(['memorial', 'memory', '1941-05-09']);
    const unknown = validateOrderInput({ ...ok, occasion: 'coronation' }, opts);
    expect(unknown.ok && unknown.data.occasion).toBe('none');
    expect(validateOrderInput({ ...ok, dedication: 'owner' }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...ok, commemorated_date: '1899-12-31' }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...ok, commemorated_date: '2031-01-01' }, opts).ok).toBe(false);
    expect(validateOrderInput({ ...ok, commemorated_date: '2027-02-30' }, opts).ok).toBe(false);
    const none = validateOrderInput(ok, opts);
    expect(none.ok && [none.data.dedication, none.data.commemoratedDate]).toEqual(['presented', '']);
  });
  it('blocks print without shipping configured and paydirt while disabled', () => {
    expect(validateOrderInput({ ...ok, edition: 'print' }, { ...opts, printAvailable: false }).ok).toBe(false);
    expect(validateOrderInput({ ...ok, paydirt: 'on' }, opts).ok).toBe(false);
    const w = validateOrderInput({ ...ok, paydirt_waitlist: 'on' }, opts);
    expect(w.ok && w.data.paydirtWaitlist).toBe(true);
  });
  it('validates waitlist signups', () => {
    expect(validateWaitlist({ email: 'a@b.co', who_for: 'My dad', fathers_day: 'on' })).toEqual({ ok: true, data: { email: 'a@b.co', whoFor: 'My dad', fathersDay: true, paydirt: false } });
    expect(validateWaitlist({ email: 'bad' }).ok).toBe(false);
    const r = validateWaitlist({ email: 'a@b.co', who_for: '<script>' });
    expect(r.ok && r.data.whoFor).toBe('');
  });
});

describe('signed links', () => {
  const secret = 'x'.repeat(40);
  it('verifies, expires and rejects tampering', async () => {
    const exp = 2_000_000_000_000;
    const sig = await signDownload(secret, 5, exp);
    expect(await verifyDownload(secret, 5, exp, sig, exp - 1)).toBe('ok');
    expect(await verifyDownload(secret, 5, exp, sig, exp + 1)).toBe('expired');
    expect(await verifyDownload(secret, 6, exp, sig, exp - 1)).toBe('invalid');
    expect(await verifyDownload(secret, 5, exp + 1, sig, 0)).toBe('invalid');
  });
  it('share keys are per-certificate', async () => {
    const k = await shareKey(secret, 9);
    expect(await verifyShareKey(secret, 9, k)).toBe(true);
    expect(await verifyShareKey(secret, 10, k)).toBe(false);
    expect(await verifyShareKey(secret, 9, null)).toBe(false);
  });
  it('refuses short secrets', async () => {
    await expect(signDownload('short', 1, 1)).rejects.toThrow();
  });
  it('checks admin basic auth', async () => {
    const h = `Basic ${btoa('admin:correct horse')}`;
    expect(await checkBasicAuth(h, 'admin', 'correct horse')).toBe(true);
    expect(await checkBasicAuth(h, 'admin', 'wrong')).toBe(false);
    expect(await checkBasicAuth(h, 'admin', '')).toBe(false);
    expect(await checkBasicAuth(null, 'admin', 'correct horse')).toBe(false);
  });
});

describe('formatting', () => {
  it('pads certificate numbers to six digits', () => {
    expect(formatCertNumber(1)).toBe('000001');
    expect(formatCertNumber(1234567)).toBe('1234567');
  });
});
