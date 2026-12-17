import { COPY } from '../content/copy';
import { MESSAGE_MAX, NAME_MAX, type Edition } from '../config/site';
import { findBanned } from './banned';
import { addDays, isIsoDate } from './dates';
import { isWinAnsi } from './winansi';
import { occasionById, isDedication, type Dedication } from './occasions';

/** An occasion id from COPY.occasions, or 'none'. */
export type Occasion = string;

export interface OrderInput {
  edition: Edition;
  recipientName: string;
  message: string;
  occasion: Occasion;
  dedication: Dedication;
  commemoratedDate: string; // YYYY-MM-DD or ''
  gift: boolean;
  recipientEmail: string;
  deliveryDate: string; // YYYY-MM-DD or ''
  dispatches: boolean;
  paydirt: boolean;
  paydirtWaitlist: boolean;
}

export type Field = 'edition' | 'recipient_name' | 'message' | 'dedication' | 'commemorated_date' | 'recipient_email' | 'delivery_date' | 'paydirt' | 'form';

export type ValidationResult =
  | { ok: true; data: OrderInput }
  | { ok: false; errors: Partial<Record<Field, string>> };

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function isEmail(s: string): boolean {
  return s.length <= 254 && EMAIL_RE.test(s);
}

/** Trim, normalize, strip control characters and collapse whitespace. */
export function cleanText(s: unknown): string {
  return String(s ?? '')
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkText(value: string, max: number, tooLong: string): string | undefined {
  if ([...value].length > max) return tooLong;
  if (!isWinAnsi(value)) return COPY.errors.unsupportedCharacters;
  if (findBanned(value).length) return COPY.errors.rephrase;
  return undefined;
}

const on = (v: unknown) => v === 'on' || v === 'true' || v === '1' || v === true;

export function validateOrderInput(
  raw: Record<string, unknown>,
  opts: { today: string; printAvailable: boolean; paydirtAvailable: boolean },
): ValidationResult {
  const errors: Partial<Record<Field, string>> = {};

  const edition = cleanText(raw.edition);
  if (edition !== 'digital' && edition !== 'print') errors.edition = COPY.errors.editionInvalid;
  else if (edition === 'print' && !opts.printAvailable) errors.edition = COPY.errors.printUnavailable;

  const recipientName = cleanText(raw.recipient_name);
  if (!recipientName) errors.recipient_name = COPY.errors.nameRequired;
  else {
    const e = checkText(recipientName, NAME_MAX, COPY.errors.nameTooLong);
    if (e) errors.recipient_name = e;
  }

  const message = cleanText(raw.message);
  if (message) {
    const e = checkText(message, MESSAGE_MAX, COPY.errors.messageTooLong);
    if (e) errors.message = e;
  }

  const occasionRaw = cleanText(raw.occasion);
  const occasion: Occasion = occasionById(occasionRaw) ? occasionRaw : 'none';

  const dedicationRaw = cleanText(raw.dedication) || 'presented';
  if (!isDedication(dedicationRaw)) errors.dedication = COPY.errors.dedicationInvalid;
  const dedication: Dedication = isDedication(dedicationRaw) ? dedicationRaw : 'presented';

  const commemoratedDate = cleanText(raw.commemorated_date);
  if (commemoratedDate && (!isIsoDate(commemoratedDate) || commemoratedDate < '1900-01-01' || commemoratedDate > addDays(opts.today, 3 * 366))) {
    errors.commemorated_date = COPY.errors.commemoratedDateInvalid;
  }

  const gift = on(raw.gift);
  let recipientEmail = '';
  let deliveryDate = '';
  if (gift) {
    recipientEmail = cleanText(raw.recipient_email).toLowerCase();
    if (!isEmail(recipientEmail)) errors.recipient_email = COPY.errors.emailInvalid;
    deliveryDate = cleanText(raw.delivery_date) || opts.today;
    if (!isIsoDate(deliveryDate) || deliveryDate < opts.today || deliveryDate > addDays(opts.today, 365)) {
      errors.delivery_date = COPY.errors.dateInvalid;
    }
  }

  const paydirt = on(raw.paydirt);
  if (paydirt && !opts.paydirtAvailable) errors.paydirt = COPY.errors.paydirtUnavailable;

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      edition: edition as Edition,
      recipientName,
      message,
      occasion,
      dedication,
      commemoratedDate,
      gift,
      recipientEmail,
      deliveryDate,
      dispatches: on(raw.dispatches),
      paydirt,
      paydirtWaitlist: on(raw.paydirt_waitlist),
    },
  };
}

export interface WaitlistInput {
  email: string;
  whoFor: string;
  fathersDay: boolean;
  paydirt: boolean;
}

export function validateWaitlist(raw: Record<string, unknown>): { ok: true; data: WaitlistInput } | { ok: false; error: string } {
  const email = cleanText(raw.email).toLowerCase();
  if (!isEmail(email)) return { ok: false, error: COPY.errors.emailInvalid };
  const whoForRaw = cleanText(raw.who_for);
  const whoFor = COPY.waitlist.whoForOptions.includes(whoForRaw) ? whoForRaw : '';
  return { ok: true, data: { email, whoFor, fathersDay: on(raw.fathers_day), paydirt: on(raw.paydirt) } };
}
