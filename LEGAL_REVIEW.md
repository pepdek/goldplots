# LEGAL_REVIEW — GoldPlots

Generated from the code by `npm run legal:review`. Do not edit by hand: the build fails if this file is out of date with the copy.
Every customer-facing string on the site, in emails, on the certificate PDF and on Stripe Checkout is below, for counsel to approve.

Placeholders look like `[IN CAPITALS]`. The site must not launch while any remain (`npm run check:launch`).

## 1. Questions for counsel

1. **Brand name.** "GoldPlots" pairs "gold" with "plots", which suggests land and gold, the two things the product does not include. The brief bans "your plot" and "plot of land" but the brand itself carries the same implication. Please advise whether the name is acceptable with the disclaimer, or should change before launch. A trademark clearance search has not been done.
2. **1955 "Klondike Big Inch" reference.** The brief requires it on the Home page. That promotion is widely remembered for involving land, so citing it may itself create a land impression; the copy adds "Ours is not a revival of it. It is a commemorative certificate only." It also names Quaker Oats (a trademark) in a historical sense. Please approve or adjust.
3. **Claim Holder relationship.** The site names the Claim Holder, describes the claims as "real, working", uses their photos (when supplied) and promises season dispatches "while the Claim Holder operates the claims". Confirm a written agreement covers naming them, photo use, the dispatches, and what happens if the claims are transferred, lapse or stop operating.
4. **Seller identity.** The seller may differ from the Claim Holder. Placeholders: [SELLER LEGAL NAME], [SELLER MAILING ADDRESS], [CONTACT EMAIL].
5. **Terms of Sale.** Liability, governing law, dispute resolution and effective date are placeholders ([COUNSEL TO SUPPLY], [TERMS EFFECTIVE DATE]).
6. **Taxes and currency.** Prices are in US dollars (to confirm). Sales tax / GST/HST treatment of a digital novelty and a shipped print has not been configured in Stripe.
7. **Email consent (CASL / CAN-SPAM).** Season dispatches and the waitlist are opt-in checkboxes, unchecked by default. Confirm wording, sender identification and unsubscribe requirements, especially for Canadian recipients.
8. **Privacy.** Retention periods and the final processor list are placeholders. Analytics loads only after an explicit "Accept". Confirm PIPEDA / US state law requirements.
9. **Refunds.** 60-day no-questions refund. Confirm whether shipping is refunded for the print edition and that no return is required (current copy: "we’ll refund your payment").
10. **Gift messages (user text).** Buyers write names and messages printed on certificates. The site blocks banned terms and TV-show names in these fields; confirm this is sufficient.
11. **Paydirt add-on.** Built behind PAYDIRT_ENABLED (off). No product details exist yet. Selling material from a placer claim raises separate questions (Placer Mining Act, export, implied gold content, consumer expectations). Needs its own review before the flag is turned on.
12. **Acreage.** The Claim page states "about 550 acres" as a fact about the claim group. Confirm this does not read as an offer of area to buyers alongside the brand name.
13. **Memorial use.** Certificates can read "In memory of" with a date. Confirm the memorial landing page (/gifts/in-memory) and wording are appropriate.
14. **Service promises.** New copy states "PDF emailed within minutes of payment" and "Secure checkout by Stripe". Both are true by design (the webhook sends the email immediately), but delays at Stripe or the email provider are possible. Confirm the wording.
15. **"Is the claim group real? Yes."** The FAQ answers this directly from the facts supplied. Confirm the Claim Holder agrees to this description.
16. **TV shows. The site states it is not affiliated with any TV show or network, without naming any. Confirm the banned-brands list (section 11) is sufficient.

## 2. Required disclaimer (verbatim)

> This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.

`[CLAIM HOLDER]` is filled from config: currently `[CLAIM HOLDER LEGAL NAME]`.

Appears on: every marketing page (Home, How it works, The claim, Gifts, Waitlist, Terms), the product page (/certificate), the checkout page (/checkout), FAQ, each certificate page (/c/N), the certificate PDF, the confirmation email, the gift email, and Stripe’s hosted checkout (above the Pay button). Tests enforce the product page, checkout page, FAQ, PDF and confirmation email.

## 3. Other text inside the Disclaimer component

- Heading: What this is not
- FAQ plain answers:
  - Do I own land? No.
  - Do I get gold? No.
  - Can I visit? Not part of this purchase.
- The Claim page, legal status:
  - A Yukon placer claim gives mineral rights only.
  - It is not surface rights or private property.
  - Buyers receive none of these.

## 4. Facts and prices used in copy

- Claim group: 34 grouped placer claims, about 550 acres, Last Chance Creek, about 25 minutes by road from Dawson City, Yukon.
- Claim Holder: [CLAIM HOLDER LEGAL NAME]
- Grant numbers: [PASTE GRANT NUMBERS FROM YUKON MINING CLAIMS DATABASE]
- Seller: [SELLER LEGAL NAME], [SELLER MAILING ADDRESS], [CONTACT EMAIL]
- Prices: digital $29; print $49 + shipping. Refund window: 60 days.

## 5. Terms of Sale (as displayed)

### Terms of Sale

Last updated: [TERMS EFFECTIVE DATE]

[COUNSEL TO REVIEW AND COMPLETE ALL TERMS BEFORE LAUNCH]

**Please read this before you buy:**

> This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.

#### Who we are

These terms apply to purchases from GoldPlots, sold by [SELLER LEGAL NAME], [SELLER MAILING ADDRESS]. Contact: [CONTACT EMAIL].

#### What you are buying

A commemorative novelty certificate. The digital edition ($29) is a numbered PDF. The print edition ($49 plus shipping) is the same certificate printed and mailed.

Each certificate includes a sequential certificate number, the recipient’s name, an optional message, a commemorative marker shown on a map of the claim area, and access to a story page.

Season dispatches are optional emails sent while the Claim Holder operates the claims. They may stop at any time, including if the claims are transferred, lapse or stop operating.

Site visits, panning and gold are not part of any purchase.

#### Prices and taxes

Prices are in US dollars. Shipping for the print edition and any applicable taxes are shown at checkout before you pay. [COUNSEL TO CONFIRM SALES TAX TREATMENT]

#### Delivery

Digital certificates are delivered by email with a download link when payment completes. Gifts with a delivery date are emailed to the recipient on that date.

Print certificates are produced and shipped by our print partner. [PRINT PROVIDER AND DELIVERY TIMES]

#### Gift messages

Recipient names and messages must not suggest land, financial gain or a connection to any TV show. We may decline text that does. Names are limited to 60 characters and messages to 280.

#### Refunds

60-day refund, no questions asked. Within 60 days of purchase, ask for a refund for any reason and we’ll refund your payment. See the Refunds page.

#### Certificate pages

Each certificate has a share page. It is hidden from search engines. The recipient’s name and message appear only through the private link in your email.

#### Liability, governing law and disputes

[COUNSEL TO SUPPLY]

## 6. Privacy and Refunds (as displayed)

### Privacy

Last updated: [PRIVACY EFFECTIVE DATE]

[COUNSEL TO REVIEW BEFORE LAUNCH]

#### What we collect

Your email address, the recipient’s name and message, and (for gifts) the recipient’s email and delivery date.

For the print edition, the shipping address you enter at checkout.

Payment is handled by Stripe. We never see or store your card number.

If you join the waitlist: your email and your answers on the form.

If you accept analytics cookies: usage data collected by Google Analytics. If you decline, we do not load it.

#### How we use it

To make and deliver your certificate, send the emails you asked for, handle refunds and answer you. We do not sell personal information.

#### Who processes it for us

Cloudflare (hosting and storage), Stripe (payments), our email provider, our print partner (print edition only) and, with your consent, Google Analytics. [CONFIRM PROVIDER LIST]

#### Certificate pages

Share pages are hidden from search engines. They show the certificate number and map marker. The recipient’s name and message appear only through the private link in your email.

#### How long we keep it

[RETENTION PERIODS]

#### Your choices

Email [CONTACT EMAIL] to see, correct or delete your information, or to unsubscribe. Change your cookie choice any time with “Cookie settings” at the bottom of every page.

### Refunds

60-day refund, no questions asked.

Within 60 days of purchase, ask for a refund for any reason. We’ll refund your payment through Stripe to the card you used. When it arrives depends on your bank.

To ask, email [CONTACT EMAIL] with your certificate number or the email address you used at checkout.

After a refund, the certificate’s share page and download link stop working.

## 7. Every customer-facing string (key → text)

Text in `{curly braces}` is filled in at runtime (certificate number, date, email address).

| Key | Text |
|---|---|
| `COPY.meta.siteName` | GoldPlots |
| `COPY.meta.tagline` | Commemorative certificates from a real, working Klondike placer claim group. |
| `COPY.meta.pages.home.title` | GoldPlots — A commemorative Klondike keepsake |
| `COPY.meta.pages.home.description` | Numbered commemorative certificates tied to a real, working placer claim group on Last Chance Creek near Dawson City, Yukon. A novelty gift and keepsake. |
| `COPY.meta.pages.story.title` | The story — GoldPlots |
| `COPY.meta.pages.story.description` | From the 1896 discovery on Bonanza Creek to a real, working claim group on Last Chance Creek today. |
| `COPY.meta.pages.howItWorks.title` | How it works — GoldPlots |
| `COPY.meta.pages.howItWorks.description` | What you receive with a commemorative certificate, step by step, and what you do not. |
| `COPY.meta.pages.claim.title` | The claim group — GoldPlots |
| `COPY.meta.pages.claim.description` | Plain facts about the 34 placer claims on Last Chance Creek near Dawson City, Yukon. |
| `COPY.meta.pages.gifts.title` | Gifts — GoldPlots |
| `COPY.meta.pages.gifts.description` | Send a commemorative certificate as a gift, with a message and a scheduled delivery date. Father’s Day ready. |
| `COPY.meta.pages.product.title` | Commemorative Certificate — GoldPlots |
| `COPY.meta.pages.product.description` | A numbered commemorative certificate: digital $29, print $49 plus shipping. 60-day refund, no questions asked. |
| `COPY.meta.pages.checkout.title` | Checkout — GoldPlots |
| `COPY.meta.pages.checkout.description` | Personalize your commemorative certificate. |
| `COPY.meta.pages.success.title` | Thank you — GoldPlots |
| `COPY.meta.pages.success.description` | Your order is confirmed. |
| `COPY.meta.pages.waitlist.title` | Join the waitlist — GoldPlots |
| `COPY.meta.pages.waitlist.description` | Hear when commemorative certificates go on sale. |
| `COPY.meta.pages.waitlistThanks.title` | You’re on the list — GoldPlots |
| `COPY.meta.pages.waitlistThanks.description` | Thanks for joining the waitlist. |
| `COPY.meta.pages.faq.title` | FAQ — GoldPlots |
| `COPY.meta.pages.faq.description` | Straight answers about the commemorative certificate. |
| `COPY.meta.pages.terms.title` | Terms of Sale — GoldPlots |
| `COPY.meta.pages.terms.description` | Terms of sale for GoldPlots commemorative certificates. |
| `COPY.meta.pages.privacy.title` | Privacy — GoldPlots |
| `COPY.meta.pages.privacy.description` | How GoldPlots handles personal information. |
| `COPY.meta.pages.refunds.title` | Refunds — GoldPlots |
| `COPY.meta.pages.refunds.description` | 60-day refund, no questions asked. |
| `COPY.meta.pages.contact.title` | Contact — GoldPlots |
| `COPY.meta.pages.contact.description` | Get in touch with GoldPlots. |
| `COPY.meta.pages.certificate.title` | Commemorative Certificate No. {number} — GoldPlots |
| `COPY.meta.pages.certificate.description` | A commemorative certificate from GoldPlots, tied to a real, working Klondike placer claim group. |
| `COPY.meta.pages.notFound.title` | Not found — GoldPlots |
| `COPY.meta.pages.notFound.description` | This page could not be found. |
| `COPY.meta.pages.find.title` | Find a certificate — GoldPlots |
| `COPY.meta.pages.find.description` | Look up a commemorative certificate by its number. |
| `COPY.meta.pages.occasion.title` | {name} gift — GoldPlots |
| `COPY.meta.pages.occasion.description` | {lede} |
| `COPY.announcement` | 60-day refunds, no questions asked. |
| `COPY.header.menu` | Menu |
| `COPY.header.cart` | Cart |
| `COPY.header.close` | Close |
| `COPY.cart.title` | Your cart |
| `COPY.cart.empty` | Your cart is empty. |
| `COPY.cart.emptyCta` | Shop the certificate |
| `COPY.cart.itemFor` | For {name} |
| `COPY.cart.remove` | Remove |
| `COPY.cart.edit` | Edit |
| `COPY.cart.subtotal` | Subtotal |
| `COPY.cart.fine` | Shipping for the print edition and any taxes are calculated at checkout. |
| `COPY.cart.checkout` | Check out |
| `COPY.cart.checkingOut` | Opening secure checkout… |
| `COPY.cart.viewCart` | View cart |
| `COPY.cart.continue` | Continue shopping |
| `COPY.cart.cancelled` | Checkout was cancelled. Nothing was charged, and your cart is saved. |
| `COPY.cart.full` | Your cart is full. A cart can hold up to 10 certificates. |
| `COPY.cart.giftLine` | Emailed to {email} on {date} |
| `COPY.cart.dateLine` | Date: {date} |
| `COPY.pdp.personalizeHeading` | Personalize |
| `COPY.pdp.addToCart` | Add to cart |
| `COPY.pdp.adding` | Adding… |
| `COPY.pdp.updateItem` | Update certificate |
| `COPY.pdp.added` | Added to your cart. |
| `COPY.pdp.updated` | Certificate updated. |
| `COPY.pdp.previewThumb` | Your preview |
| `COPY.pdp.previewCaption` | Live preview. It updates as you type; your certificate number is assigned when you pay. |
| `COPY.pdp.images[0].src` | /images/product/certificate-mist |
| `COPY.pdp.images[0].alt` | The Commemorative Certificate laid flat, showing the title, number, recipient’s name, date and message. |
| `COPY.pdp.images[1].src` | /images/product/certificate-spruce |
| `COPY.pdp.images[1].alt` | The Commemorative Certificate on a dark green linen background. |
| `COPY.pdp.images[2].src` | /images/product/certificate-detail |
| `COPY.pdp.images[2].alt` | Close-up of the dedication, recipient’s name, date and message on the certificate. |
| `COPY.pdp.images[3].src` | /images/product/certificate-phone |
| `COPY.pdp.images[3].alt` | The digital edition of the certificate open on a phone. |
| `COPY.pdp.imagesNote` | Images show a sample certificate. Yours carries your recipient’s details and a unique number. |
| `COPY.pdp.assurance[0]` | Secure checkout by Stripe |
| `COPY.pdp.assurance[1]` | 60-day refunds, no questions asked |
| `COPY.pdp.assurance[2]` | Digital delivery by email |
| `COPY.pdp.accordions.details` | What’s included |
| `COPY.pdp.accordions.delivery` | Delivery |
| `COPY.pdp.accordions.refunds` | Refunds |
| `COPY.pdp.accordions.fine` | The fine print |
| `COPY.pdp.delivery[0]` | Digital: a PDF certificate, emailed with a download link when payment completes. |
| `COPY.pdp.delivery[1]` | Print: the same certificate printed and mailed. Shipping cost is shown at checkout. |
| `COPY.pdp.delivery[2]` | Gifts: add the recipient’s email and a date, and we send it that morning (Pacific time). |
| `COPY.storefront.heroCta` | Shop the certificate |
| `COPY.storefront.shopHeading` | The certificate |
| `COPY.storefront.featuresHeading` | What’s included |
| `COPY.storefront.features[0].title` | A numbered certificate |
| `COPY.storefront.features[0].body` | Sequential, starting at 000001, with the recipient’s name, your message and an optional date. |
| `COPY.storefront.features[1].title` | A marker on the map |
| `COPY.storefront.features[1].body` | A commemorative marker on a map of the claim area. Illustrative, not a surveyed parcel. |
| `COPY.storefront.features[2].title` | The story |
| `COPY.storefront.features[2].body` | From the 1896 discovery on Bonanza Creek to a working claim group on Last Chance Creek today. |
| `COPY.storefront.features[3].title` | Season dispatches |
| `COPY.storefront.features[3].body` | Occasional emails while the Claim Holder operates the claims, if you opt in. |
| `COPY.storefront.viewAll` | View all occasions |
| `COPY.storefront.personalizeFor` | Personalize for {name} |
| `COPY.footerCols.shop` | Shop |
| `COPY.footerCols.help` | Help |
| `COPY.footerCols.about` | About |
| `COPY.footerCols.newsHeading` | Hear when sales open |
| `COPY.footerCols.newsBody` | One email when certificates go on sale. No other use. |
| `COPY.footerCols.newsSubmit` | Join |
| `COPY.footerCols.newsEmail` | Email address |
| `COPY.nav.skip` | Skip to main content |
| `COPY.nav.shop` | Shop |
| `COPY.nav.home` | Home |
| `COPY.nav.howItWorks` | How it works |
| `COPY.nav.claim` | The claim |
| `COPY.nav.gifts` | Gifts |
| `COPY.nav.faq` | FAQ |
| `COPY.nav.product` | The certificate |
| `COPY.nav.story` | The story |
| `COPY.nav.find` | Find a certificate |
| `COPY.nav.occasions` | Occasions |
| `COPY.nav.menu` | Menu |
| `COPY.footer.terms` | Terms of Sale |
| `COPY.footer.privacy` | Privacy |
| `COPY.footer.refunds` | Refunds |
| `COPY.footer.contact` | Contact |
| `COPY.footer.cookieSettings` | Cookie settings |
| `COPY.footer.note` | GoldPlots sells commemorative novelty certificates. Not affiliated with or endorsed by any TV show or network. |
| `COPY.footer.seller` | Sold by [SELLER LEGAL NAME]. |
| `COPY.cta.buy` | Get the certificate |
| `COPY.cta.buyDigital` | Digital — $29 |
| `COPY.cta.buyPrint` | Print — $49 + shipping |
| `COPY.cta.waitlist` | Join the waitlist |
| `COPY.cta.giftIt` | Send it as a gift |
| `COPY.cta.readFaq` | Read the FAQ |
| `COPY.cta.seeClaim` | See the claim group |
| `COPY.cta.salesClosedNote` | Sales are not open yet. Join the waitlist and we’ll email you when they are. |
| `COPY.home.eyebrow` | A Klondike keepsake |
| `COPY.home.h1` | A commemorative certificate from a real, working Klondike claim group. |
| `COPY.home.lede` | A numbered certificate, a story worth telling and a marker on a map of the claim area. A novelty gift: nothing more, nothing less. |
| `COPY.home.storyHeading` | Three moments, one keepsake |
| `COPY.home.story[0].year` | 1896 |
| `COPY.home.story[0].heading` | Bonanza Creek |
| `COPY.home.story[0].body` | The Klondike Gold Rush began with the 1896 discovery on Bonanza Creek, near Dawson City. |
| `COPY.home.story[1].year` | 1955 |
| `COPY.home.story[1].heading` | The “Klondike Big Inch” |
| `COPY.home.story[1].body` | In 1955, Quaker Oats ran the “Klondike Big Inch” promotion. Ours is not a revival of it. It is a commemorative certificate only. |
| `COPY.home.story[2].year` | Today |
| `COPY.home.story[2].heading` | Last Chance Creek |
| `COPY.home.story[2].body` | A real, working claim group: 34 grouped placer claims, about 550 acres, on Last Chance Creek, about 25 minutes by road from Dawson City, Yukon. The claims are held by [CLAIM HOLDER LEGAL NAME]. |
| `COPY.home.whatHeading` | What the certificate includes |
| `COPY.home.what[0]` | A sequentially numbered Commemorative Certificate with the recipient’s name and an optional message. |
| `COPY.home.what[1]` | A commemorative marker shown on a map of the claim area. It is illustrative, not a surveyed parcel. |
| `COPY.home.what[2]` | A story page about the Klondike and the claim group. |
| `COPY.home.what[3]` | Season dispatches by email while the Claim Holder operates the claims, if you opt in. |
| `COPY.home.priceNote` | Digital $29. Print $49 plus shipping. 60-day refund, no questions asked. |
| `COPY.home.occasionsHeading` | Shop by occasion |
| `COPY.home.findLink` | Have a certificate number? Find it. |
| `COPY.story.h1` | The story |
| `COPY.story.lede` | Three moments in the Klondike, and where this keepsake fits. |
| `COPY.story.closing` | The certificate commemorates that history and a claim group still being worked today. It is a keepsake: a story to tell, not a piece of the ground. |
| `COPY.howItWorks.h1` | How it works |
| `COPY.howItWorks.lede` | Here is exactly what happens when you order, and what you receive. |
| `COPY.howItWorks.steps[0].heading` | Choose an edition |
| `COPY.howItWorks.steps[0].body` | Digital ($29) is a PDF you can print at home. Print ($49 plus shipping) is the same certificate, printed and mailed. |
| `COPY.howItWorks.steps[1].heading` | Personalize it |
| `COPY.howItWorks.steps[1].body` | Add the recipient’s name (up to 60 characters) and an optional message (up to 280 characters). Sending a gift? Add their email and pick a delivery date. |
| `COPY.howItWorks.steps[2].heading` | Pay securely |
| `COPY.howItWorks.steps[2].body` | Checkout is handled by Stripe. We never see your card number. |
| `COPY.howItWorks.steps[3].heading` | Get your number |
| `COPY.howItWorks.steps[3].body` | Each certificate gets the next number in sequence, starting at 000001. Numbers are never reused. |
| `COPY.howItWorks.steps[4].heading` | Download and share |
| `COPY.howItWorks.steps[4].body` | We email a download link for the PDF (the link works for 30 days; ask us for a fresh one any time). Each certificate also has a share page with its commemorative marker on a map of the claim area. |
| `COPY.howItWorks.steps[5].heading` | Season dispatches |
| `COPY.howItWorks.steps[5].body` | If you opt in, we send occasional emails about the season while the Claim Holder operates the claims. They stop if operations stop. Unsubscribe any time. |
| `COPY.howItWorks.notIncludedHeading` | Not included |
| `COPY.howItWorks.notIncluded[0]` | Site visits, tours or panning. |
| `COPY.howItWorks.notIncluded[1]` | Any gold or gold-bearing material. |
| `COPY.howItWorks.notIncluded[2]` | Any right to the land or anything in it. |
| `COPY.claim.h1` | The claim group |
| `COPY.claim.lede` | The facts, plainly stated. |
| `COPY.claim.factsHeading` | Facts |
| `COPY.claim.facts[0].label` | What |
| `COPY.claim.facts[0].value` | 34 grouped placer claims |
| `COPY.claim.facts[1].label` | Area |
| `COPY.claim.facts[1].value` | About 550 acres |
| `COPY.claim.facts[2].label` | Where |
| `COPY.claim.facts[2].value` | Last Chance Creek, about 25 minutes by road from Dawson City, Yukon |
| `COPY.claim.facts[3].label` | Held by |
| `COPY.claim.facts[3].value` | [CLAIM HOLDER LEGAL NAME] (“the Claim Holder”) |
| `COPY.claim.grantHeading` | Claim and grant numbers |
| `COPY.claim.grantPending` | [PASTE GRANT NUMBERS FROM YUKON MINING CLAIMS DATABASE] |
| `COPY.claim.mapHeading` | Map of the claim area |
| `COPY.claim.mapPlaceholderWarning` | Placeholder outline. This is NOT the claim boundary. Replace public/geo/claim-outline.geojson with the GPS boundary before launch. |
| `COPY.claim.noFigures` | We do not publish production figures, grades, test results or gold values for these claims. |
| `COPY.claim.photosHeading` | Photos |
| `COPY.gifts.h1` | Give it as a gift |
| `COPY.gifts.lede` | Add a name and a message, choose a delivery date, and we’ll email the certificate to the recipient on that day. |
| `COPY.gifts.points[0]` | Choose the recipient’s name and an optional message for the certificate. |
| `COPY.gifts.points[1]` | Add the recipient’s email and a delivery date, or leave it blank and give it yourself. |
| `COPY.gifts.points[2]` | You always get a copy of the confirmation and the download link. |
| `COPY.gifts.points[3]` | The print edition ships to the address you enter at checkout. |
| `COPY.gifts.occasionsHeading` | Gifts by occasion |
| `COPY.gifts.printAtHome` | The digital edition arrives by email after payment, ready to print at home. |
| `COPY.gifts.scheduledFor` | Or add their email at checkout and we’ll send it on {date}. |
| `COPY.gifts.fathersDayHeading` | Father’s Day |
| `COPY.gifts.fathersDayBody` | Pick the Father’s Day preset at checkout. It fills in a message you can edit and sets delivery for Father’s Day morning ({date}). |
| `COPY.gifts.fathersDayCta` | Start a Father’s Day gift |
| `COPY.product.h1` | Commemorative Certificate |
| `COPY.product.lede` | A numbered keepsake tied to a real, working Klondike placer claim group. |
| `COPY.product.editionsHeading` | Editions |
| `COPY.product.editions.digital.name` | Digital |
| `COPY.product.editions.digital.price` | $29 |
| `COPY.product.editions.digital.body` | Numbered PDF certificate, emailed with a download link. Print it at home or share it. |
| `COPY.product.editions.print.name` | Print |
| `COPY.product.editions.print.price` | $49 + shipping |
| `COPY.product.editions.print.body` | The same numbered certificate, printed and mailed. Includes the PDF too. |
| `COPY.product.includesHeading` | Included with every certificate |
| `COPY.product.refundHeading` | Refunds |
| `COPY.product.refund` | 60-day refund, no questions asked. Within 60 days of purchase, ask for a refund for any reason. |
| `COPY.product.paydirtHeading` | Paydirt add-on |
| `COPY.product.paydirtComingSoon` | Coming soon. |
| `COPY.dedications.presented` | Presented to |
| `COPY.dedications.honor` | In honor of |
| `COPY.dedications.memory` | In memory of |
| `COPY.occasions[0].id` | birthday |
| `COPY.occasions[0].slug` | birthday |
| `COPY.occasions[0].name` | Birthday |
| `COPY.occasions[0].h1` | A birthday gift with a story |
| `COPY.occasions[0].lede` | A numbered Klondike keepsake with their name, your message and the date that matters. |
| `COPY.occasions[0].message` | Happy birthday. Here’s a little Klondike history, just for you. |
| `COPY.occasions[0].dedication` | presented |
| `COPY.occasions[0].date` | today |
| `COPY.occasions[1].id` | christmas |
| `COPY.occasions[1].slug` | christmas |
| `COPY.occasions[1].name` | Christmas |
| `COPY.occasions[1].h1` | A Christmas gift from the Klondike |
| `COPY.occasions[1].lede` | Schedule it for Christmas morning, or print the PDF and wrap it. |
| `COPY.occasions[1].message` | Merry Christmas. A little Klondike history for under the tree. |
| `COPY.occasions[1].dedication` | presented |
| `COPY.occasions[1].date` | christmas |
| `COPY.occasions[2].id` | fathers_day |
| `COPY.occasions[2].slug` | fathers-day |
| `COPY.occasions[2].name` | Father’s Day |
| `COPY.occasions[2].h1` | A Father’s Day gift with a story |
| `COPY.occasions[2].lede` | For the dad who has everything: a numbered keepsake tied to a real, working claim group. |
| `COPY.occasions[2].message` | Happy Father’s Day. Here’s a little Klondike history, just for you. |
| `COPY.occasions[2].dedication` | presented |
| `COPY.occasions[2].date` | fathers_day |
| `COPY.occasions[3].id` | mothers_day |
| `COPY.occasions[3].slug` | mothers-day |
| `COPY.occasions[3].name` | Mother’s Day |
| `COPY.occasions[3].h1` | A Mother’s Day gift with a story |
| `COPY.occasions[3].lede` | A numbered Klondike keepsake, delivered by email on Mother’s Day morning. |
| `COPY.occasions[3].message` | Happy Mother’s Day. Here’s a little Klondike history, just for you. |
| `COPY.occasions[3].dedication` | presented |
| `COPY.occasions[3].date` | mothers_day |
| `COPY.occasions[4].id` | anniversary |
| `COPY.occasions[4].slug` | anniversary |
| `COPY.occasions[4].name` | Anniversary |
| `COPY.occasions[4].h1` | An anniversary keepsake |
| `COPY.occasions[4].lede` | Put your date on it. A numbered certificate with both your words and your day. |
| `COPY.occasions[4].message` | Happy anniversary. Here’s to the years behind us and the adventures ahead. |
| `COPY.occasions[4].dedication` | presented |
| `COPY.occasions[4].date` | today |
| `COPY.occasions[5].id` | valentines |
| `COPY.occasions[5].slug` | valentines-day |
| `COPY.occasions[5].name` | Valentine’s Day |
| `COPY.occasions[5].h1` | A Valentine’s gift with a story |
| `COPY.occasions[5].lede` | Something different from flowers: a numbered Klondike keepsake with your message on it. |
| `COPY.occasions[5].message` | Happy Valentine’s Day, with love. |
| `COPY.occasions[5].dedication` | presented |
| `COPY.occasions[5].date` | valentines |
| `COPY.occasions[6].id` | graduation |
| `COPY.occasions[6].slug` | graduation |
| `COPY.occasions[6].name` | Graduation |
| `COPY.occasions[6].h1` | A graduation keepsake |
| `COPY.occasions[6].lede` | Mark the day with a numbered certificate and a message for the road ahead. |
| `COPY.occasions[6].message` | Congratulations, graduate. Here’s to the next adventure. |
| `COPY.occasions[6].dedication` | honor |
| `COPY.occasions[6].date` | today |
| `COPY.occasions[7].id` | retirement |
| `COPY.occasions[7].slug` | retirement |
| `COPY.occasions[7].name` | Retirement |
| `COPY.occasions[7].h1` | A retirement keepsake |
| `COPY.occasions[7].lede` | For someone who has earned a good story. A numbered certificate with their name and your thanks. |
| `COPY.occasions[7].message` | Happy retirement. Time for new adventures. |
| `COPY.occasions[7].dedication` | honor |
| `COPY.occasions[7].date` | today |
| `COPY.occasions[8].id` | memorial |
| `COPY.occasions[8].slug` | in-memory |
| `COPY.occasions[8].name` | In memory |
| `COPY.occasions[8].h1` | In memory of someone |
| `COPY.occasions[8].lede` | A quiet keepsake that reads “In memory of”, with their name, a date and your words. |
| `COPY.occasions[8].message` | Remembered always. |
| `COPY.occasions[8].dedication` | memory |
| `COPY.occasions[8].date` | today |
| `COPY.occasions[9].id` | just_because |
| `COPY.occasions[9].slug` | just-because |
| `COPY.occasions[9].name` | Just because |
| `COPY.occasions[9].h1` | A gift for no reason at all |
| `COPY.occasions[9].lede` | A numbered Klondike keepsake and a story to tell, for anyone, any day. |
| `COPY.occasions[9].message` |  |
| `COPY.occasions[9].dedication` | presented |
| `COPY.occasions[9].date` | today |
| `COPY.sample.label` | Sample |
| `COPY.sample.heading` | What the certificate looks like |
| `COPY.sample.name` | Sam Rivera |
| `COPY.sample.message` | Here’s a little Klondike history, just for you. |
| `COPY.sample.date` | 2027-06-20 |
| `COPY.sample.numberPending` | No. assigned at purchase |
| `COPY.sample.note` | The PDF is letter size and prints at home. The required disclaimer is printed at the bottom of every certificate. |
| `COPY.trust.label` | Buying with confidence |
| `COPY.trust.items[0]` | Secure checkout by Stripe |
| `COPY.trust.items[1]` | 60-day refund, no questions asked |
| `COPY.trust.items[2]` | Digital delivery by email |
| `COPY.compare.heading` | Compare editions |
| `COPY.compare.feature` | Included |
| `COPY.compare.yes` | Yes |
| `COPY.compare.no` | — |
| `COPY.compare.rows[0].label` | Numbered certificate (PDF) |
| `COPY.compare.rows[1].label` | Printed certificate, mailed |
| `COPY.compare.rows[2].label` | Recipient’s name, your message and a date |
| `COPY.compare.rows[3].label` | “Presented to”, “In honor of” or “In memory of” |
| `COPY.compare.rows[4].label` | Commemorative marker on a map of the claim area |
| `COPY.compare.rows[5].label` | Story page |
| `COPY.compare.rows[6].label` | Gift email on the date you choose |
| `COPY.compare.rows[7].label` | Season dispatches by email (opt-in) |
| `COPY.compare.price` | Price |
| `COPY.find.h1` | Find a certificate |
| `COPY.find.lede` | Enter a certificate number to see its page and commemorative marker. |
| `COPY.find.label` | Certificate number |
| `COPY.find.hint` | For example 128 or 000128. |
| `COPY.find.submit` | Find it |
| `COPY.find.invalid` | Please enter a certificate number. |
| `COPY.share.button` | Share this certificate |
| `COPY.share.copied` | Link copied. |
| `COPY.share.privateNote` | Anyone with this link sees the name and message. |
| `COPY.stickyBar.from` | From {price} |
| `COPY.checkout.h1` | Personalize your certificate |
| `COPY.checkout.closedHeading` | Sales are not open yet |
| `COPY.checkout.closedBody` | Join the waitlist and we’ll email you when they are. |
| `COPY.checkout.editionLegend` | Edition |
| `COPY.checkout.recipientLegend` | Recipient |
| `COPY.checkout.recipientName` | Name on the certificate |
| `COPY.checkout.recipientNameHint` | Up to 60 characters. Latin letters only for now (accents like é, ñ and ü are fine). |
| `COPY.checkout.message` | Message (optional) |
| `COPY.checkout.messageHint` | Up to 280 characters. Printed on the certificate. |
| `COPY.checkout.occasion` | Occasion |
| `COPY.checkout.occasionNone` | No occasion |
| `COPY.checkout.dedicationLegend` | Wording above the name |
| `COPY.checkout.commemoratedDate` | Date to remember (optional) |
| `COPY.checkout.commemoratedDateHint` | Printed on the certificate. A birthday, wedding day, graduation or any day that matters. |
| `COPY.checkout.previewHeading` | Preview |
| `COPY.checkout.previewNote` | Updates as you type. Your certificate number is assigned when you pay. |
| `COPY.checkout.giftLegend` | Gift delivery (optional) |
| `COPY.checkout.giftToggle` | This is a gift. Email it to the recipient. |
| `COPY.checkout.recipientEmail` | Recipient’s email |
| `COPY.checkout.deliveryDate` | Delivery date |
| `COPY.checkout.deliveryDateHint` | We send it that morning (Pacific time). Leave as today to send right away. |
| `COPY.checkout.dispatchesLegend` | Season dispatches |
| `COPY.checkout.dispatches` | Email me season dispatches while the Claim Holder operates the claims. Unsubscribe any time. |
| `COPY.checkout.paydirtLegend` | Paydirt add-on |
| `COPY.checkout.paydirtComingSoon` | Coming soon. |
| `COPY.checkout.paydirtWaitlist` | Tell me when the Paydirt add-on is available. |
| `COPY.checkout.paydirtAdd` | Add the Paydirt add-on ({price}). |
| `COPY.checkout.paydirtDescription` | [PAYDIRT DESCRIPTION — COUNSEL TO APPROVE] |
| `COPY.checkout.refundNote` | 60-day refund, no questions asked. |
| `COPY.checkout.submit` | Continue to secure payment |
| `COPY.checkout.submitting` | Opening secure checkout… |
| `COPY.checkout.stripeNote` | You’ll enter payment details on Stripe’s secure page. |
| `COPY.checkout.cancelled` | Checkout was cancelled. Nothing was charged. |
| `COPY.success.h1` | Thank you |
| `COPY.success.body` | Your order is confirmed. We’ve emailed your download link. If you don’t see it within 10 minutes, check spam or contact us. |
| `COPY.success.numberLine` | Your certificate number is {number}. |
| `COPY.success.pending` | We’re preparing your certificate now. Your email will arrive shortly. |
| `COPY.success.viewCertificate` | View the certificate page |
| `COPY.waitlist.h1` | Join the waitlist |
| `COPY.waitlist.lede` | Sales are not open yet. Leave your email and we’ll let you know when they are. |
| `COPY.waitlist.email` | Email |
| `COPY.waitlist.whoFor` | Who is it for? |
| `COPY.waitlist.whoForOptions[0]` | Myself |
| `COPY.waitlist.whoForOptions[1]` | My dad |
| `COPY.waitlist.whoForOptions[2]` | Another family member |
| `COPY.waitlist.whoForOptions[3]` | A friend |
| `COPY.waitlist.whoForOptions[4]` | Someone else |
| `COPY.waitlist.fathersDay` | Remind me before Father’s Day. |
| `COPY.waitlist.paydirt` | Tell me when the Paydirt add-on is available. |
| `COPY.waitlist.consent` | We’ll only use your email for these updates. Unsubscribe any time. |
| `COPY.waitlist.submit` | Join the waitlist |
| `COPY.waitlist.thanksHeading` | You’re on the list |
| `COPY.waitlist.thanksBody` | Thanks. We’ll email you when sales open. |
| `COPY.faq.h1` | Frequently asked questions |
| `COPY.faq.items[0].q` | What exactly is this? |
| `COPY.faq.items[0].a` | A numbered Commemorative Certificate tied to a real, working Klondike placer claim group: 34 grouped placer claims, about 550 acres, on Last Chance Creek, about 25 minutes by road from Dawson City, Yukon. It is a novelty gift and keepsake. |
| `COPY.faq.items[1].q` | How are certificate numbers assigned? |
| `COPY.faq.items[1].a` | In order of purchase, starting at 000001. Every number is a real certificate from our database. |
| `COPY.faq.items[2].q` | What is the map marker? |
| `COPY.faq.items[2].a` | A point placed inside the outline of the claim area, worked out by formula from the certificate number. It is commemorative and illustrative, not a surveyed parcel. |
| `COPY.faq.items[3].q` | What are season dispatches? |
| `COPY.faq.items[3].a` | Occasional emails about the season while the Claim Holder operates the claims, for buyers who opt in. They stop if operations stop. Unsubscribe any time. |
| `COPY.faq.items[4].q` | What happens if the claims change hands or stop operating? |
| `COPY.faq.items[4].a` | Your certificate stays a keepsake. Season dispatches may end. |
| `COPY.faq.items[5].q` | Can I print the digital edition? |
| `COPY.faq.items[5].a` | Yes. It is a letter-size PDF. |
| `COPY.faq.items[6].q` | How much is shipping for the print edition? |
| `COPY.faq.items[6].a` | Shipping cost is shown at checkout before you pay. |
| `COPY.faq.items[7].q` | What is your refund policy? |
| `COPY.faq.items[7].a` | 60-day refund, no questions asked. Within 60 days of purchase, contact us for a full refund. |
| `COPY.faq.items[8].q` | Is the claim group real? |
| `COPY.faq.items[8].a` | Yes. It is 34 grouped placer claims, about 550 acres, on Last Chance Creek, about 25 minutes by road from Dawson City, Yukon, held by [CLAIM HOLDER LEGAL NAME]. The certificate is a commemorative keepsake about it. |
| `COPY.faq.items[9].q` | Can I give it in memory of someone? |
| `COPY.faq.items[9].a` | Yes. Choose “In memory of” at checkout and the certificate reads that way, with their name, an optional date and your words. |
| `COPY.faq.items[10].q` | Can I put a date on the certificate? |
| `COPY.faq.items[10].a` | Yes. Add a date to remember, such as a birthday or wedding day, and it is printed under the name. |
| `COPY.faq.items[11].q` | Can I give it today? |
| `COPY.faq.items[11].a` | Yes. The digital edition is emailed when payment completes, so you can print it at home the same day. |
| `COPY.faq.items[12].q` | How do I find a certificate later? |
| `COPY.faq.items[12].a` | Use the “Find a certificate” page with its number, or the link in the email. The name and message show only through the email link. |
| `COPY.faq.items[13].q` | Is the Paydirt add-on available? |
| `COPY.faq.items[13].a` | Not yet. You can join the waitlist for it. |
| `COPY.faq.items[14].q` | Is this connected to a TV show? |
| `COPY.faq.items[14].a` | No. GoldPlots is not affiliated with or endorsed by any TV show or network. |
| `COPY.faq.items[15].q` | Who sells the certificates? |
| `COPY.faq.items[15].a` | [SELLER LEGAL NAME]. The claims are held by [CLAIM HOLDER LEGAL NAME]. |
| `COPY.terms.h1` | Terms of Sale |
| `COPY.terms.updated` | Last updated: [TERMS EFFECTIVE DATE] |
| `COPY.terms.counselNote` | [COUNSEL TO REVIEW AND COMPLETE ALL TERMS BEFORE LAUNCH] |
| `COPY.terms.sections[0].heading` | Who we are |
| `COPY.terms.sections[0].body[0]` | These terms apply to purchases from GoldPlots, sold by [SELLER LEGAL NAME], [SELLER MAILING ADDRESS]. Contact: [CONTACT EMAIL]. |
| `COPY.terms.sections[1].heading` | What you are buying |
| `COPY.terms.sections[1].body[0]` | A commemorative novelty certificate. The digital edition ($29) is a numbered PDF. The print edition ($49 plus shipping) is the same certificate printed and mailed. |
| `COPY.terms.sections[1].body[1]` | Each certificate includes a sequential certificate number, the recipient’s name, an optional message, a commemorative marker shown on a map of the claim area, and access to a story page. |
| `COPY.terms.sections[1].body[2]` | Season dispatches are optional emails sent while the Claim Holder operates the claims. They may stop at any time, including if the claims are transferred, lapse or stop operating. |
| `COPY.terms.sections[1].body[3]` | Site visits, panning and gold are not part of any purchase. |
| `COPY.terms.sections[2].heading` | Prices and taxes |
| `COPY.terms.sections[2].body[0]` | Prices are in US dollars. Shipping for the print edition and any applicable taxes are shown at checkout before you pay. [COUNSEL TO CONFIRM SALES TAX TREATMENT] |
| `COPY.terms.sections[3].heading` | Delivery |
| `COPY.terms.sections[3].body[0]` | Digital certificates are delivered by email with a download link when payment completes. Gifts with a delivery date are emailed to the recipient on that date. |
| `COPY.terms.sections[3].body[1]` | Print certificates are produced and shipped by our print partner. [PRINT PROVIDER AND DELIVERY TIMES] |
| `COPY.terms.sections[4].heading` | Gift messages |
| `COPY.terms.sections[4].body[0]` | Recipient names and messages must not suggest land, financial gain or a connection to any TV show. We may decline text that does. Names are limited to 60 characters and messages to 280. |
| `COPY.terms.sections[5].heading` | Refunds |
| `COPY.terms.sections[5].body[0]` | 60-day refund, no questions asked. Within 60 days of purchase, ask for a refund for any reason and we’ll refund your payment. See the Refunds page. |
| `COPY.terms.sections[6].heading` | Certificate pages |
| `COPY.terms.sections[6].body[0]` | Each certificate has a share page. It is hidden from search engines. The recipient’s name and message appear only through the private link in your email. |
| `COPY.terms.sections[7].heading` | Liability, governing law and disputes |
| `COPY.terms.sections[7].body[0]` | [COUNSEL TO SUPPLY] |
| `COPY.terms.disclaimerIntro` | Please read this before you buy: |
| `COPY.privacy.h1` | Privacy |
| `COPY.privacy.updated` | Last updated: [PRIVACY EFFECTIVE DATE] |
| `COPY.privacy.counselNote` | [COUNSEL TO REVIEW BEFORE LAUNCH] |
| `COPY.privacy.sections[0].heading` | What we collect |
| `COPY.privacy.sections[0].body[0]` | Your email address, the recipient’s name and message, and (for gifts) the recipient’s email and delivery date. |
| `COPY.privacy.sections[0].body[1]` | For the print edition, the shipping address you enter at checkout. |
| `COPY.privacy.sections[0].body[2]` | Payment is handled by Stripe. We never see or store your card number. |
| `COPY.privacy.sections[0].body[3]` | If you join the waitlist: your email and your answers on the form. |
| `COPY.privacy.sections[0].body[4]` | If you accept analytics cookies: usage data collected by Google Analytics. If you decline, we do not load it. |
| `COPY.privacy.sections[1].heading` | How we use it |
| `COPY.privacy.sections[1].body[0]` | To make and deliver your certificate, send the emails you asked for, handle refunds and answer you. We do not sell personal information. |
| `COPY.privacy.sections[2].heading` | Who processes it for us |
| `COPY.privacy.sections[2].body[0]` | Cloudflare (hosting and storage), Stripe (payments), our email provider, our print partner (print edition only) and, with your consent, Google Analytics. [CONFIRM PROVIDER LIST] |
| `COPY.privacy.sections[3].heading` | Certificate pages |
| `COPY.privacy.sections[3].body[0]` | Share pages are hidden from search engines. They show the certificate number and map marker. The recipient’s name and message appear only through the private link in your email. |
| `COPY.privacy.sections[4].heading` | How long we keep it |
| `COPY.privacy.sections[4].body[0]` | [RETENTION PERIODS] |
| `COPY.privacy.sections[5].heading` | Your choices |
| `COPY.privacy.sections[5].body[0]` | Email [CONTACT EMAIL] to see, correct or delete your information, or to unsubscribe. Change your cookie choice any time with “Cookie settings” at the bottom of every page. |
| `COPY.refunds.h1` | Refunds |
| `COPY.refunds.lede` | 60-day refund, no questions asked. |
| `COPY.refunds.body[0]` | Within 60 days of purchase, ask for a refund for any reason. We’ll refund your payment through Stripe to the card you used. When it arrives depends on your bank. |
| `COPY.refunds.body[1]` | To ask, email [CONTACT EMAIL] with your certificate number or the email address you used at checkout. |
| `COPY.refunds.body[2]` | After a refund, the certificate’s share page and download link stop working. |
| `COPY.contact.h1` | Contact |
| `COPY.contact.body` | Email us at [CONTACT EMAIL]. Include your certificate number if you have one. |
| `COPY.contact.seller` | [SELLER LEGAL NAME], [SELLER MAILING ADDRESS] |
| `COPY.certificatePage.h1` | Commemorative Certificate |
| `COPY.certificatePage.numberLabel` | No. {number} |
| `COPY.certificatePage.issued` | Issued {date} |
| `COPY.certificatePage.privateNote` | The recipient’s name and message are visible only through the private link in the certificate email. |
| `COPY.certificatePage.mapHeading` | Commemorative marker |
| `COPY.certificatePage.learnMore` | What is this? |
| `COPY.certificatePage.inactive` | This certificate is no longer active. |
| `COPY.map.markerLabel` | Commemorative marker, not a surveyed parcel. |
| `COPY.map.outlineLabel` | Claim area outline |
| `COPY.map.attributionNote` | Map data © OpenStreetMap contributors. |
| `COPY.map.textAlternative` | Map showing the outline of the claim area on {creek} near Dawson City, Yukon. |
| `COPY.map.textAlternativeMarker` | Map showing commemorative marker {number} inside the outline of the claim area on {creek} near Dawson City, Yukon. The marker is illustrative, not a surveyed parcel. |
| `COPY.map.loading` | Loading map… |
| `COPY.map.unavailable` | Map unavailable right now. |
| `COPY.consent.text` | We’d like to use Google Analytics cookies to see which pages are useful. Nothing loads unless you accept. |
| `COPY.consent.accept` | Accept analytics |
| `COPY.consent.decline` | Decline |
| `COPY.consent.label` | Cookie choice |
| `COPY.pdf.brand` | GOLDPLOTS |
| `COPY.pdf.title` | Commemorative Certificate |
| `COPY.pdf.number` | No. {number} |
| `COPY.pdf.commemoratedDate` | {date} |
| `COPY.pdf.commemorating` | Commemorating the Klondike and a real, working placer claim group on Last Chance Creek, near Dawson City, Yukon. |
| `COPY.pdf.marker` | Commemorative marker (illustrative, not a surveyed parcel): {url} |
| `COPY.pdf.issued` | Issued {date} |
| `COPY.email.confirmationSubject` | Your Commemorative Certificate No. {number} |
| `COPY.email.confirmationSubjectMany` | Your {count} Commemorative Certificates |
| `COPY.email.confirmationPreheader` | Your download link is inside. |
| `COPY.email.greeting` | Thank you for your order. |
| `COPY.email.numberLine` | Certificate number: {number} |
| `COPY.email.recipientLine` | Recipient: {name} |
| `COPY.email.editionLine` | Edition: {edition} |
| `COPY.email.downloadCta` | Download the certificate (PDF) |
| `COPY.email.downloadNote` | Download links work for 30 days. Reply to this email any time for fresh ones. |
| `COPY.email.shareCta` | View the certificate page |
| `COPY.email.shareNote` | Each certificate page shows its commemorative marker. Only people with the link see the recipient’s name and message. |
| `COPY.email.giftScheduled` | We’ll email the certificate to {email} on {date}. |
| `COPY.email.giftSentNow` | We’ve also emailed the certificate to {email}. |
| `COPY.email.printNote` | Your print edition will ship to the address you entered at checkout. |
| `COPY.email.dispatchesNote` | You opted in to season dispatches. Unsubscribe any time from any dispatch email. |
| `COPY.email.refundNote` | 60-day refund, no questions asked. Reply to this email to ask. |
| `COPY.email.signoff` | — GoldPlots |
| `COPY.email.giftSubjectAnon` | You’ve received a Commemorative Certificate |
| `COPY.email.giftIntro` | You’ve received a commemorative certificate from a real, working Klondike placer claim group. |
| `COPY.email.giftMessageLabel` | Their message: |
| `COPY.email.footer` | GoldPlots · [SELLER LEGAL NAME] · [SELLER MAILING ADDRESS] |
| `COPY.stripe.productName.digital` | Commemorative Certificate — Digital edition |
| `COPY.stripe.productName.print` | Commemorative Certificate — Print edition |
| `COPY.stripe.productDescription` | A numbered commemorative novelty certificate. Keepsake only. |
| `COPY.stripe.itemDescription` | For {name}. A numbered commemorative novelty certificate, keepsake only. |
| `COPY.stripe.paydirtName` | Paydirt add-on |
| `COPY.errors.generic` | Something went wrong. Please try again, or contact us if it keeps happening. |
| `COPY.errors.salesClosed` | Sales are not open yet. |
| `COPY.errors.nameRequired` | Please enter the name for the certificate. |
| `COPY.errors.nameTooLong` | Please keep the name to 60 characters. |
| `COPY.errors.messageTooLong` | Please keep the message to 280 characters. |
| `COPY.errors.unsupportedCharacters` | Please use Latin letters for now (accents like é, ñ and ü are fine). |
| `COPY.errors.rephrase` | Please rephrase. Certificates can’t include words that suggest land, financial gain or a TV show. |
| `COPY.errors.emailInvalid` | Please enter a valid email address. |
| `COPY.errors.dateInvalid` | Please choose a delivery date between today and one year from now. |
| `COPY.errors.editionInvalid` | Please choose an edition. |
| `COPY.errors.printUnavailable` | The print edition isn’t available yet. Please choose digital. |
| `COPY.errors.paydirtUnavailable` | The Paydirt add-on isn’t available yet. |
| `COPY.errors.dedicationInvalid` | Please choose the wording above the name. |
| `COPY.errors.commemoratedDateInvalid` | Please choose a date between 1900 and three years from now. |
| `COPY.errors.linkExpired` | This download link has expired. Email us for a fresh one. |
| `COPY.errors.cartEmpty` | Your cart is empty. |
| `COPY.errors.cartTooLarge` | A cart can hold up to 10 certificates. Please check out and start a new order for more. |
| `COPY.errors.cartInvalid` | One of the certificates in your cart needs changes. Open it to fix the highlighted fields. |
| `COPY.notFound.h1` | Page not found |
| `COPY.notFound.body` | That page doesn’t exist. |
| `COPY.notFound.home` | Go to the home page |

## 8. Emails (sample render, plain-text version)

### Confirmation email (print edition, scheduled gift, dispatches opted in)

Subject: Your Commemorative Certificate No. 000042

```text
Thank you for your order.

----
Certificate number: 000042
Recipient: Sam Rivera
Edition: Print
Download the certificate (PDF): https://goldplots.com/api/certificate/42?exp=…&sig=…
View the certificate page: https://goldplots.com/c/42?k=…
We’ll email the certificate to dad@example.com on June 20, 2027.

Download links work for 30 days. Reply to this email any time for fresh ones.
Each certificate page shows its commemorative marker. Only people with the link see the recipient’s name and message.

Your print edition will ship to the address you entered at checkout.

You opted in to season dispatches. Unsubscribe any time from any dispatch email.

60-day refund, no questions asked. Reply to this email to ask.

— GoldPlots

GoldPlots · [SELLER LEGAL NAME] · [SELLER MAILING ADDRESS]

-- Disclaimer --
This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER LEGAL NAME] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.
```

### Gift email to the recipient

Subject: You’ve received a Commemorative Certificate

```text
You’ve received a commemorative certificate from a real, working Klondike placer claim group.
Certificate number: 000042

Their message:
"Happy Father’s Day."

Download the certificate (PDF): https://goldplots.com/api/certificate/42?exp=…&sig=…
Download links work for 30 days. Reply to this email any time for fresh ones.

View the certificate page: https://goldplots.com/c/42?k=…

— GoldPlots

GoldPlots · [SELLER LEGAL NAME] · [SELLER MAILING ADDRESS]

-- Disclaimer --
This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER LEGAL NAME] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.
```

## 9. Certificate PDF text (in order)

- **brand**: GOLDPLOTS
- **title**: Commemorative Certificate
- **number**: No. 000042
- **label**: Presented to
- **name**: Sam Rivera
- **date**: March 2, 1958
- **message**: “Happy Father’s Day.”
- **body**: Commemorating the Klondike and a real, working placer claim group on Last Chance Creek, near Dawson City, Yukon.
- **marker**: Commemorative marker (illustrative, not a surveyed parcel): goldplots.com/c/42
- **issued**: Issued December 16, 2026
- **disclaimer**: This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER LEGAL NAME] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.

## 10. Stripe Checkout text

- digital: **Commemorative Certificate — Digital edition** — For Sam Rivera. A numbered commemorative novelty certificate, keepsake only. — $29
- print: **Commemorative Certificate — Print edition** — For Sam Rivera. A numbered commemorative novelty certificate, keepsake only. — $49
- Text above the Pay button (custom_text.submit): the required disclaimer, verbatim.
- Stripe’s own checkout UI text is Stripe’s and is not listed here.

## 11. Marketing files

### marketing/README.md

```text
# Marketing files

Every file in this folder is linted for banned terms on every build
(`tests/banned-terms.test.ts`). Draft ads, emails and social posts here so they
get the same check as the site. Plain wording beats clever wording.

The only exception is the required disclaimer, pasted verbatim between a
"disclaimer" HTML comment and a "/disclaimer" HTML comment. See
waitlist-sales-open-email.md for the exact format. The lint checks that the text
between the markers is the exact disclaimer and nothing else.
```

### marketing/waitlist-sales-open-email.md

```text
Subject: Commemorative certificates are on sale

Hi,

You asked us to tell you when GoldPlots opened. It's open.

A GoldPlots Commemorative Certificate is a numbered keepsake tied to a real,
working placer claim group on Last Chance Creek, about 25 minutes by road from
Dawson City, Yukon. It's a novelty gift: the certificate, a story page, a
commemorative marker on a map of the claim area, and optional season dispatches
while the Claim Holder operates the claims.

Digital: $29. Print: $49 plus shipping. 60-day refund, no questions asked.

[LINK TO /certificate]

<!-- disclaimer -->
This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER LEGAL NAME] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.
<!-- /disclaimer -->

You're getting this because you joined the waitlist. [UNSUBSCRIBE LINK]
```

## 12. Banned terms (enforced by the build)

Customer-facing text may not contain these anywhere outside the Disclaimer component. Buyer-entered names and messages are checked against the same lists.

```text
# Banned in all customer-facing copy, metadata, emails, PDFs and /marketing files,
# except inside the Disclaimer component (src/components/disclaimer/).
# One term or phrase per line. Matching is case-insensitive and whole-word
# (so "own" does not match "download" or "known"). Spaces match any whitespace.
# The list in the brief, plus obvious inflections of the same words.
own
owns
owned
owning
owner
owners
ownership
deed
deeds
title deed
your land
your plot
plot of land
acre you
acres you
mineral right
mineral rights
investment
investments
invest
invests
invested
investing
investor
investors
returns
profit
profits
profitable
share of the gold
stake in
lord
lords
laird
lairds
official
officially
registered
certified owner
```

```text
# TV shows, networks and related names that must never appear in customer-facing
# copy, metadata, emails, PDFs or /marketing files.
#
# Matching is case-insensitive and whole-phrase by default.
# A line starting with "=" is matched case-SENSITIVELY. Use that only where the
# brand is also an ordinary English word: "=Discovery" blocks the network name
# while still allowing the historical phrase "the 1896 discovery on Bonanza Creek".
# Never start a sentence with the word "discovery".
#
# The phrase "Klondike Gold Rush" (history) is allow-listed in src/lib/banned.ts.
# Every other use of "Gold Rush" is blocked, which also covers the spinoff titles.
#
# Seeded December 2026. Review before launch and whenever a new show airs.

# Networks and services
=Discovery
Discovery Channel
Discovery+
Discovery Plus
History Channel
Animal Planet

# Gold-mining reality shows and spinoffs
Gold Rush
Gold Rush: Alaska
Gold Rush Alaska
Gold Rush: White Water
Gold Rush: Parker's Trail
Parker's Trail
Gold Rush: Dave Turin's Lost Mine
Dave Turin's Lost Mine
Gold Rush: Freddy Dodge's Mine Rescue
Gold Rush: Mine Rescue with Freddy & Juan
Mine Rescue with Freddy & Juan
Gold Rush: Winter's Fortune
Winter's Fortune
Gold Rush: The Jungle
Bering Sea Gold
Bering Sea Gold: Under the Ice
Ice Cold Gold
Hoffman Family Gold
Jungle Gold
Aussie Gold Hunters
Yukon Gold

# Show cast names (conservative extra: naming them could imply endorsement)
Parker Schnabel
Tony Beets
Kevin Beets
Mike Beets
Rick Ness
Fred Dodge
Freddy Dodge
Juan Ibarra
Dave Turin
Todd Hoffman
Fred Lewis
Dustin Hurt
```
