# GoldPlots

Commemorative novelty certificates tied to a real, working Klondike placer claim group.
Astro 7 on Cloudflare Workers · D1 · R2 · Stripe Checkout · pdf-lib · Resend or Postmark.

**Sales are closed by default (`SALES_OPEN=false`).** Nothing can be bought until you flip the flag and redeploy.

## What's here

| Area | Where |
|---|---|
| All customer-facing copy | `src/content/copy.ts` (one file, so it can be linted and reviewed) |
| Required disclaimer + the only place banned words may appear | `src/components/disclaimer/` |
| Facts, prices, flags, placeholders | `src/config/site.ts` |
| Banned words / TV shows | `config/banned-terms.txt`, `config/banned-brands.txt` |
| Stripe Checkout + webhook | `src/lib/stripe.ts`, `src/pages/api/checkout.ts`, `src/pages/api/stripe/webhook.ts` |
| Order pipeline (number → PDF → R2 → print → email) | `src/lib/fulfill.ts` |
| Certificate PDF | `src/lib/pdf.ts` |
| Emails | `src/lib/email.ts` |
| Print fulfillment (stub, provider TBD) | `src/lib/fulfillment.ts` |
| Map marker (deterministic, inside outline) | `src/lib/marker.ts`, `src/components/ClaimMap.astro`, `public/geo/claim-outline.geojson` |
| Analytics + consent | `src/scripts/analytics.ts` |
| Admin (HTTP Basic) | `src/pages/admin/index.astro`, `src/middleware.ts` |
| Daily gift-delivery cron | `src/worker.ts` (scheduled handler) |
| Schema | `migrations/0001_init.sql` |

## How it works

- **Pages** are prerendered at build time. `/checkout/success`, `/c/[number]`, `/admin` and `/api/*` run on the Worker.
- **Flags are build-time.** `SALES_OPEN` and `PAYDIRT_ENABLED` are baked into both the static pages and the server code, so the site and API can never disagree. Change a flag → rebuild → deploy.
- **Checkout:** the form posts to `/api/checkout`, which validates, then creates a hosted Stripe Checkout Session. The disclaimer is shown on Stripe's page above the Pay button.
- **Webhook** (`checkout.session.completed`): in one D1 transaction, inserts the order and takes the next certificate number (only if this session has no order yet). Then it renders the PDF, stores it in R2, queues print (stub), and emails a signed download link. Every step is idempotent and resumable. A replay does nothing, and a retry after a failure finishes only the missing steps. `charge.refunded` marks the order refunded, which turns off its share page, download link and any scheduled gift.
- **Gifts:** if the delivery date is today, the recipient gets an email right away; otherwise the daily cron (16:00 UTC) sends it on the date.
- **Share page `/c/N`** is noindex. Certificate numbers are sequential, so the recipient's name and message only show with the private `?k=` key from the email. Without it, the page shows the number and the marker.
- **Banned-term lint** runs on every build, over: all copy, rendered emails, PDF text, Stripe line items, `/marketing`, hard-coded `.astro` text, and every built HTML page (text + meta + alt/aria). Buyer-entered names and messages are checked against the same lists at checkout.

## Local development

```bash
npm install
cp .env.example .env              # build-time flags
cp .dev.vars.example .dev.vars    # runtime secrets for local Worker
npm run db:migrate:local
npm run dev                       # http://localhost:4321
npm run preview                   # build + run the real Worker locally (wrangler dev, local D1/R2)
```

`EMAIL_PROVIDER=log` prints emails to the console instead of sending them. To test the webhook locally with the Stripe CLI:
`stripe listen --forward-to localhost:8787/api/stripe/webhook` and put the printed `whsec_…` in `.dev.vars`.

## Tests

```bash
npm test             # unit + lint tests (no build needed)
npm run build        # astro check → unit tests → astro build → built-site tests
npm run check        # type checks only
npm run check:launch # lists every placeholder / unsafe setting still blocking launch
npm run legal:review # regenerate LEGAL_REVIEW.md after any copy change (the build fails if it's stale)
```

Tests cover: banned terms everywhere outside the Disclaimer component; disclaimer verbatim on the product, checkout and FAQ pages, PDF and confirmation email; webhook idempotency (replays, retries after failure, refunds, gifts); certificate numbers unique, sequential and gap-free under concurrency, with rollback on failure; marker determinism; Father's Day dates; validation; signed links; SALES_OPEN / PAYDIRT behaviour in the built HTML; labels, alt text, one h1 per page.

## Deploy (Cloudflare Workers)

1. **Create the resources**
   ```bash
   npx wrangler login
   npx wrangler d1 create goldplots                # paste database_id into wrangler.jsonc
   npx wrangler r2 bucket create goldplots-certificates
   npm run db:migrate:remote
   ```
2. **Set runtime vars** in `wrangler.jsonc` → `vars` (`SITE_URL`, `EMAIL_PROVIDER`, `EMAIL_FROM`, `EMAIL_REPLY_TO`).
3. **Set secrets**
   ```bash
   npx wrangler secret put STRIPE_SECRET_KEY
   npx wrangler secret put STRIPE_WEBHOOK_SECRET
   npx wrangler secret put STRIPE_SHIPPING_RATE_ID
   npx wrangler secret put DOWNLOAD_SIGNING_SECRET   # openssl rand -base64 48
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put RESEND_API_KEY            # or POSTMARK_SERVER_TOKEN
   ```
4. **Stripe:** create a webhook endpoint `https://<domain>/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `charge.refunded`. Create a shipping rate for the print edition. Set your Terms URL in Stripe's public business details.
5. **Email:** verify the sending domain (SPF/DKIM) with Resend or Postmark.
6. **Build-time vars:** put `SALES_OPEN=false`, `PAYDIRT_ENABLED=false`, `PUBLIC_GA4_ID`, `SITE_URL` in `.env`. If you use Workers Builds (git-connected), set them as build variables instead.
7. **Deploy:** `npm run deploy`. That runs the full build, including every test, and then `wrangler deploy`.
8. **Custom domain:** add it to the Worker in the Cloudflare dashboard (Workers → goldplots → Domains & Routes).
9. **Push to GitHub:** `git init && git add . && git commit -m "GoldPlots" && git remote add origin git@github.com:pepdek/[REPO].git && git push -u origin main`.

Opening sales: work through `LAUNCH_CHECKLIST.md`, then set `SALES_OPEN=true` and redeploy.

## Notes

- Fonts: the PDF uses built-in Times/Helvetica, which only cover Latin script. The checkout tells buyers this and blocks other scripts rather than printing `?`. Embedding a Unicode font is on TODO.md.
- Map tiles come from tile.openstreetmap.org. Its usage policy doesn't allow heavy commercial traffic. Move to a paid tile provider before you advertise (TODO.md).
- The admin shows a "Refund in Stripe" link per order. You refund in Stripe, and the webhook updates the order.
