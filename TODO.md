# TODO — placeholders and open items

`npm run check:launch` checks most of these automatically and exits non-zero until they're done.

## Facts and identities (src/config/site.ts)

- [ ] `[CLAIM HOLDER LEGAL NAME]` → `CLAIM.holderLegalName`. Flows into the disclaimer everywhere.
- [ ] `[PASTE GRANT NUMBERS FROM YUKON MINING CLAIMS DATABASE]` → `CLAIM.grantNumbers` (array). Do not guess.
- [ ] Claim boundary: replace `public/geo/claim-outline.geojson` with the GPS boundary from the Yukon mining claims database, and remove `"placeholder": true`. The current square near Dawson City exists only so the map renders. It does not mark the claims.
- [ ] `[SELLER LEGAL NAME]`, `[SELLER MAILING ADDRESS]`, `[CONTACT EMAIL]` → `SELLER`.
- [ ] Confirm currency (`CURRENCY`, now USD) and print shipping countries (`PRINT_COUNTRIES`, now US + CA).
- [ ] Confirm the domain (goldplots.com assumed): `SITE_URL` in `.env` and in `wrangler.jsonc` vars, plus `EMAIL_FROM`.

## Legal copy (src/content/copy.ts), for counsel

- [ ] `[TERMS EFFECTIVE DATE]`, `[COUNSEL TO REVIEW AND COMPLETE ALL TERMS BEFORE LAUNCH]`, `[COUNSEL TO SUPPLY]` (liability, governing law, disputes)
- [ ] `[COUNSEL TO CONFIRM SALES TAX TREATMENT]`
- [ ] `[PRINT PROVIDER AND DELIVERY TIMES]`
- [ ] `[PRIVACY EFFECTIVE DATE]`, `[COUNSEL TO REVIEW BEFORE LAUNCH]`, `[CONFIRM PROVIDER LIST]`, `[RETENTION PERIODS]`
- [ ] Work through the questions in LEGAL_REVIEW.md §1. The brand name "GoldPlots" is question 1.

## Media

- [ ] Regenerate the product images once the Claim Holder name is filled in (the disclaimer on the pictured certificate shows it):
  `npx tsx scripts/product-images/sample-pdf.ts /tmp/sample.pdf && pdftoppm -png -r 220 -singlefile /tmp/sample.pdf /tmp/sample && python3 scripts/product-images/compose.py /tmp/sample.png public/images/product`
- [ ] Replace or add to the rendered product images with real photography (a printed certificate, in hand) when the print provider is chosen.

- [ ] Put the supplied photos and video in `public/assets/claim/` and list each in `src/content/claim-media.ts` with alt text. Use only supplied files.

## Infrastructure

- [ ] D1 `database_id` in `wrangler.jsonc` (now all zeros).
- [ ] Secrets: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_SHIPPING_RATE_ID`, `DOWNLOAD_SIGNING_SECRET`, `ADMIN_PASSWORD`, `RESEND_API_KEY` or `POSTMARK_SERVER_TOKEN`.
- [ ] Choose Resend or Postmark (`EMAIL_PROVIDER`) and verify the sending domain.
- [ ] `PUBLIC_GA4_ID` (optional; with no ID, there's no analytics and no banner).
- [ ] GitHub repo name: `github.com/pepdek/[REPO]`.

## Print fulfillment

- [ ] Pick a print provider. Implement `PrintProvider` in `src/lib/fulfillment.ts` and set `PRINT_PROVIDER`. Until then, print orders are recorded as `awaiting_provider` (visible in /admin) and must be fulfilled by hand.
- [ ] Create the Stripe shipping rate and set `STRIPE_SHIPPING_RATE_ID`. Until it's set, the print edition is refused at checkout.

## Paydirt (only when you decide to build it out)

- [ ] `[PAYDIRT PRICE]` → `PAYDIRT.priceCents`
- [ ] `[PAYDIRT DESCRIPTION — COUNSEL TO APPROVE]` → `COPY.checkout.paydirtDescription`
- [ ] Separate legal review (LEGAL_REVIEW.md §1, Paydirt), then `PAYDIRT_ENABLED=true`.

## Nice to have

- [ ] Embed a Unicode font in the PDF (e.g. Noto Serif via `@pdf-lib/fontkit`), then relax the Latin-only validation in `src/lib/winansi.ts`.
- [ ] Paid map tile provider (OpenStreetMap's tile servers aren't for commercial traffic).
- [ ] Per-certificate OG images (now one static image for all `/c/N` pages).
- [ ] Content-Security-Policy header (allow tile host + googletagmanager).
- [ ] Season dispatch sending (opt-ins are stored as `orders.dispatches_opt_in`; send through your email provider's broadcast tool).
- [ ] Rate limiting on `/api/waitlist` and `/api/checkout` (Cloudflare WAF rate-limit rule).
