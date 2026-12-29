# Launch checklist

Keep `SALES_OPEN=false` until every box is ticked.

## 1. Facts and legal

- [ ] All placeholders in TODO.md filled. `npm run check:launch` shows **no FAIL lines**.
- [ ] Counsel has approved `LEGAL_REVIEW.md` (regenerated with `npm run legal:review` after the last copy change). Keep a dated copy of what they approved.
- [ ] Counsel's answer on the brand name "GoldPlots" is recorded.
- [ ] A written agreement with the Claim Holder covers naming them, photo use and season dispatches.
- [ ] Banned-brands list reviewed for any new gold-mining shows (`config/banned-brands.txt`).

## 2. Infrastructure

- [ ] D1 created and migrated remotely (`npm run db:migrate:remote`); `database_id` set.
- [ ] R2 bucket `goldplots-certificates` exists and is private (no public access, no r2.dev URL).
- [ ] All secrets set (see README step 3). `ADMIN_PASSWORD` is long and random.
- [ ] `EMAIL_PROVIDER` is `resend` or `postmark` (never `log`), and the sending domain passes SPF/DKIM.
- [ ] Custom domain attached; `SITE_URL` matches it in `.env` and `wrangler.jsonc`.
- [ ] Cron trigger visible on the Worker (daily 16:00 UTC).

## 3. Stripe

- [ ] Live-mode webhook endpoint for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`. Live `whsec_` stored.
- [ ] Shipping rate created for the print edition; `STRIPE_SHIPPING_RATE_ID` set.
- [ ] Terms URL and business details set in Stripe.
- [ ] Tax settings decided with counsel/accountant.

## 4. End-to-end test (Stripe test mode, deployed site, SALES_OPEN=true on a preview)

- [ ] Digital purchase → certificate 000001 → email arrives → PDF downloads → disclaimer on PDF and email.
- [ ] Cart with three certificates (one print, one gift, one "In memory of") → three sequential numbers, one confirmation email listing all three, shipping collected once.
- [ ] Edit and remove lines in the cart drawer; a banned word in a message is refused at "Add to cart".
- [ ] Resend the webhook from the Stripe dashboard → no second email, no new number.
- [ ] Print purchase → shipping collected → shows `awaiting_provider` in /admin.
- [ ] Gift with today's date → recipient email arrives. Gift with a future date → arrives on that date (or trigger the cron manually).
- [ ] Father's Day preset fills the message and the date.
- [ ] Refund in Stripe → /admin shows refunded → share page and download link stop working.
- [ ] `/c/N` without `?k=` hides the name and message; with the email link it shows them. Page is noindex.
- [ ] /admin rejects wrong passwords; "Resend email" works.
- [ ] Cookie banner: Decline loads nothing from Google (check the Network tab); Accept fires `view_item`, `begin_checkout`, `purchase`, `waitlist_signup` in GA4 DebugView.
- [ ] Then: delete test orders from D1 and reset the counter (`UPDATE certificate_counter SET last_number = 0;` **only before any real sale**), and switch to live keys.

## 5. Quality

- [ ] Lighthouse on mobile: LCP < 2.5s on Home, The claim and the product page. Accessibility score ≥ 95.
- [ ] Keyboard-only run-through of checkout and waitlist; screen-reader spot check.
- [ ] Map shows the real claim outline (no red "placeholder" warning).

## 6. Go

- [ ] Set `SALES_OPEN=true` → `npm run deploy` → buy one real certificate yourself → refund it.
- [ ] Send the waitlist announcement (`marketing/waitlist-sales-open-email.md`, disclaimer filled in).
