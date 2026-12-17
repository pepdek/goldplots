// Single source of truth for brand, prices, flags and facts.
//
// FLAGS are baked in at BUILD time (see astro.config.mjs). Static pages and the
// server code read the same constant, so the site can never show "Buy" while the
// API refuses checkout, or the reverse. To change a flag: edit .env (or the
// Cloudflare build variables), rebuild and redeploy.
//
// Anything written as [IN SQUARE BRACKETS IN CAPITALS] is a placeholder.
// `npm run check:launch` fails while any placeholder remains.

declare const __GP_BUILD__:
  | { SALES_OPEN: boolean; PAYDIRT_ENABLED: boolean; GA4_ID: string; SITE_URL: string }
  | undefined;

const injected = typeof __GP_BUILD__ !== 'undefined' ? __GP_BUILD__ : undefined;

export const FLAGS = {
  /** When false: no checkout is reachable, buy buttons become "Join the waitlist". */
  SALES_OPEN: injected?.SALES_OPEN ?? false,
  /** When false: Paydirt shows "Coming soon" with a waitlist checkbox only. */
  PAYDIRT_ENABLED: injected?.PAYDIRT_ENABLED ?? false,
} as const;

export const GA4_ID: string = injected?.GA4_ID ?? '';
export const SITE_URL: string = (injected?.SITE_URL ?? 'https://goldplots.com').replace(/\/$/, '');

export const BRAND = 'GoldPlots';

export const CURRENCY = 'usd'; // TODO.md: confirm currency (USD vs CAD) with the business owner.

export const PRICES = {
  digital: 2900, // $29.00
  print: 4900, // $49.00 + shipping (shipping rate configured in Stripe, see STRIPE_SHIPPING_RATE_ID)
} as const;

export type Edition = keyof typeof PRICES;

/** Countries the print edition ships to (Stripe shipping_address_collection). */
export const PRINT_COUNTRIES = ['US', 'CA'] as const; // TODO.md: confirm with print provider.

/** Paydirt add-on. Only used when FLAGS.PAYDIRT_ENABLED is true. */
export const PAYDIRT = {
  priceCents: null as number | null, // [PAYDIRT PRICE] — set before enabling
};

/** Facts about the claim group. Use only these; never invent any. */
export const CLAIM = {
  holderLegalName: '[CLAIM HOLDER LEGAL NAME]',
  claimCount: 34,
  areaAcres: 550,
  creek: 'Last Chance Creek',
  driveFromDawson: 'about 25 minutes by road from Dawson City, Yukon',
  /** Claim / grant numbers, from the Yukon mining claims database. Do not guess. */
  grantNumbers: [] as string[], // [PASTE GRANT NUMBERS FROM YUKON MINING CLAIMS DATABASE]
  grantNumbersPlaceholder: '[PASTE GRANT NUMBERS FROM YUKON MINING CLAIMS DATABASE]',
  /** Boundary lives in public/geo/claim-outline.geojson (placeholder until replaced). */
  outlineUrl: '/geo/claim-outline.geojson',
};

/** The business that sells the certificates (may differ from the Claim Holder). */
export const SELLER = {
  legalName: '[SELLER LEGAL NAME]',
  contactEmail: '[CONTACT EMAIL]',
  mailingAddress: '[SELLER MAILING ADDRESS]',
};

export const REFUND_DAYS = 60;
export const DOWNLOAD_LINK_DAYS = 30;
export const MESSAGE_MAX = 280;
export const NAME_MAX = 60;

export function formatCertNumber(n: number): string {
  return String(n).padStart(6, '0');
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}
