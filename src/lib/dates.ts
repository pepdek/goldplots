// Date helpers. All dates are plain YYYY-MM-DD strings in Pacific time,
// which is when scheduled gift emails go out.

export const DELIVERY_TIME_ZONE = 'America/Los_Angeles';

export function todayIn(tz: string, now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function todayPacific(now: Date = new Date()): string {
  return todayIn(DELIVERY_TIME_ZONE, now);
}

export function isIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Father's Day in the US and Canada: the third Sunday of June. */
export function fathersDay(year: number): string {
  const june1 = new Date(Date.UTC(year, 5, 1)).getUTCDay(); // 0 = Sunday
  const firstSunday = 1 + ((7 - june1) % 7);
  const day = firstSunday + 14;
  return `${year}-06-${String(day).padStart(2, '0')}`;
}

/** Mother's Day in the US and Canada: the second Sunday of May. */
export function mothersDay(year: number): string {
  const may1 = new Date(Date.UTC(year, 4, 1)).getUTCDay();
  const day = 1 + ((7 - may1) % 7) + 7;
  return `${year}-05-${String(day).padStart(2, '0')}`;
}

/** Next occurrence (on or after `today`) of a date rule. */
export function nextOccurrence(today: string, rule: (year: number) => string): string {
  const year = Number(today.slice(0, 4));
  const thisYear = rule(year);
  return thisYear >= today ? thisYear : rule(year + 1);
}

export type DateRule = 'today' | 'christmas' | 'valentines' | 'mothers_day' | 'fathers_day';

/** Default gift delivery date for an occasion. */
export function deliveryDateFor(rule: DateRule, today: string): string {
  switch (rule) {
    case 'christmas':
      return nextOccurrence(today, (y) => `${y}-12-25`);
    case 'valentines':
      return nextOccurrence(today, (y) => `${y}-02-14`);
    case 'mothers_day':
      return nextOccurrence(today, mothersDay);
    case 'fathers_day':
      return nextOccurrence(today, fathersDay);
    default:
      return today;
  }
}

/** The next Father's Day on or after `today` (YYYY-MM-DD). */
export function nextFathersDay(today: string): string {
  const year = Number(today.slice(0, 4));
  const thisYear = fathersDay(year);
  return thisYear >= today ? thisYear : fathersDay(year + 1);
}

/** The calendar date an order was placed, in Pacific time (matches what the buyer saw). */
export function issuedDate(createdAtIso: string): string {
  return todayPacific(new Date(createdAtIso));
}

export function formatLongDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(d);
}
