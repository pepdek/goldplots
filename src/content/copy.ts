// ALL customer-facing copy lives here (except the Disclaimer component's text).
// - The build lint scans every string in this file for banned terms.
// - scripts/gen-legal-review.ts exports every string to LEGAL_REVIEW.md for counsel.
// Placeholders inside strings use {curly} names and are filled with fill().
import {
  BRAND,
  CLAIM,
  SELLER,
  REFUND_DAYS,
  PRICES,
  formatPrice,
  MESSAGE_MAX,
  NAME_MAX,
  DOWNLOAD_LINK_DAYS,
} from '../config/site';

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

const claimLine = `${CLAIM.claimCount} grouped placer claims, about ${CLAIM.areaAcres} acres, on ${CLAIM.creek}, ${CLAIM.driveFromDawson}`;
const digital = formatPrice(PRICES.digital);
const print = formatPrice(PRICES.print);
const refundLine = `${REFUND_DAYS}-day refund, no questions asked.`;

export const COPY = {
  meta: {
    siteName: BRAND,
    tagline: 'Commemorative certificates from a real, working Klondike placer claim group.',
    pages: {
      home: {
        title: `${BRAND} — A commemorative Klondike keepsake`,
        description: `Numbered commemorative certificates tied to a real, working placer claim group on ${CLAIM.creek} near Dawson City, Yukon. A novelty gift and keepsake.`,
      },
      story: {
        title: `The story — ${BRAND}`,
        description: 'From the 1896 discovery on Bonanza Creek to a real, working claim group on Last Chance Creek today.',
      },
      howItWorks: {
        title: `How it works — ${BRAND}`,
        description: 'What you receive with a commemorative certificate, step by step, and what you do not.',
      },
      claim: {
        title: `The claim group — ${BRAND}`,
        description: `Plain facts about the ${CLAIM.claimCount} placer claims on ${CLAIM.creek} near Dawson City, Yukon.`,
      },
      gifts: {
        title: `Gifts — ${BRAND}`,
        description: 'Send a commemorative certificate as a gift, with a message and a scheduled delivery date. Father’s Day ready.',
      },
      product: {
        title: `Commemorative Certificate — ${BRAND}`,
        description: `A numbered commemorative certificate: digital ${digital}, print ${print} plus shipping. ${refundLine}`,
      },
      checkout: { title: `Checkout — ${BRAND}`, description: 'Personalize your commemorative certificate.' },
      success: { title: `Thank you — ${BRAND}`, description: 'Your order is confirmed.' },
      waitlist: { title: `Join the waitlist — ${BRAND}`, description: 'Hear when commemorative certificates go on sale.' },
      waitlistThanks: { title: `You’re on the list — ${BRAND}`, description: 'Thanks for joining the waitlist.' },
      faq: { title: `FAQ — ${BRAND}`, description: 'Straight answers about the commemorative certificate.' },
      terms: { title: `Terms of Sale — ${BRAND}`, description: `Terms of sale for ${BRAND} commemorative certificates.` },
      privacy: { title: `Privacy — ${BRAND}`, description: `How ${BRAND} handles personal information.` },
      refunds: { title: `Refunds — ${BRAND}`, description: refundLine },
      contact: { title: `Contact — ${BRAND}`, description: `Get in touch with ${BRAND}.` },
      certificate: {
        title: `Commemorative Certificate No. {number} — ${BRAND}`,
        description: `A commemorative certificate from ${BRAND}, tied to a real, working Klondike placer claim group.`,
      },
      notFound: { title: `Not found — ${BRAND}`, description: 'This page could not be found.' },
      find: { title: `Find a certificate — ${BRAND}`, description: 'Look up a commemorative certificate by its number.' },
      occasion: { title: `{name} gift — ${BRAND}`, description: '{lede}' },
    },
  },

  announcement: '60-day refunds, no questions asked.',

  header: {
    menu: 'Menu',
    cart: 'Cart',
    close: 'Close',
  },

  cart: {
    title: 'Your cart',
    empty: 'Your cart is empty.',
    emptyCta: 'Shop the certificate',
    itemFor: 'For {name}',
    remove: 'Remove',
    edit: 'Edit',
    subtotal: 'Subtotal',
    fine: 'Shipping for the print edition and any taxes are calculated at checkout.',
    checkout: 'Check out',
    checkingOut: 'Opening secure checkout…',
    viewCart: 'View cart',
    continue: 'Continue shopping',
    cancelled: 'Checkout was cancelled. Nothing was charged, and your cart is saved.',
    full: 'Your cart is full. A cart can hold up to 10 certificates.',
    giftLine: 'Emailed to {email} on {date}',
    dateLine: 'Date: {date}',
  },

  pdp: {
    personalizeHeading: 'Personalize',
    addToCart: 'Add to cart',
    adding: 'Adding…',
    updateItem: 'Update certificate',
    added: 'Added to your cart.',
    updated: 'Certificate updated.',
    previewThumb: 'Your preview',
    previewCaption: 'Live preview. It updates as you type; your certificate number is assigned when you pay.',
    images: [
      { src: '/images/product/certificate-mist', alt: 'The Commemorative Certificate laid flat, showing the title, number, recipient’s name, date and message.' },
      { src: '/images/product/certificate-spruce', alt: 'The Commemorative Certificate on a dark green linen background.' },
      { src: '/images/product/certificate-detail', alt: 'Close-up of the dedication, recipient’s name, date and message on the certificate.' },
      { src: '/images/product/certificate-phone', alt: 'The digital edition of the certificate open on a phone.' },
    ],
    imagesNote: 'Images show a sample certificate. Yours carries your recipient’s details and a unique number.',
    assurance: ['Secure checkout by Stripe', '60-day refunds, no questions asked', 'Digital delivery by email'],
    accordions: {
      details: 'What’s included',
      delivery: 'Delivery',
      refunds: 'Refunds',
      fine: 'The fine print',
    },
    delivery: [
      'Digital: a PDF certificate, emailed with a download link when payment completes.',
      'Print: the same certificate printed and mailed. Shipping cost is shown at checkout.',
      'Gifts: add the recipient’s email and a date, and we send it that morning (Pacific time).',
    ],
  },

  storefront: {
    heroCta: 'Shop the certificate',
    shopHeading: 'The certificate',
    featuresHeading: 'What’s included',
    features: [
      { title: 'A numbered certificate', body: 'Sequential, starting at 000001, with the recipient’s name, your message and an optional date.' },
      { title: 'A marker on the map', body: 'A commemorative marker on a map of the claim area. Illustrative, not a surveyed parcel.' },
      { title: 'The story', body: 'From the 1896 discovery on Bonanza Creek to a working claim group on Last Chance Creek today.' },
      { title: 'Season dispatches', body: 'Occasional emails while the Claim Holder operates the claims, if you opt in.' },
    ],
    viewAll: 'View all occasions',
    personalizeFor: 'Personalize for {name}',
  },

  footerCols: {
    shop: 'Shop',
    help: 'Help',
    about: 'About',
    newsHeading: 'Hear when sales open',
    newsBody: 'One email when certificates go on sale. No other use.',
    newsSubmit: 'Join',
    newsEmail: 'Email address',
  },

  nav: {
    skip: 'Skip to main content',
    shop: 'Shop',
    home: 'Home',
    howItWorks: 'How it works',
    claim: 'The claim',
    gifts: 'Gifts',
    faq: 'FAQ',
    product: 'The certificate',
    story: 'The story',
    find: 'Find a certificate',
    occasions: 'Occasions',
    menu: 'Menu',
  },

  footer: {
    terms: 'Terms of Sale',
    privacy: 'Privacy',
    refunds: 'Refunds',
    contact: 'Contact',
    cookieSettings: 'Cookie settings',
    note: `${BRAND} sells commemorative novelty certificates. Not affiliated with or endorsed by any TV show or network.`,
    seller: `Sold by ${SELLER.legalName}.`,
  },

  cta: {
    buy: 'Get the certificate',
    buyDigital: `Digital — ${digital}`,
    buyPrint: `Print — ${print} + shipping`,
    waitlist: 'Join the waitlist',
    giftIt: 'Send it as a gift',
    readFaq: 'Read the FAQ',
    seeClaim: 'See the claim group',
    salesClosedNote: 'Sales are not open yet. Join the waitlist and we’ll email you when they are.',
  },

  home: {
    eyebrow: 'A Klondike keepsake',
    h1: 'A commemorative certificate from a real, working Klondike claim group.',
    lede: `A numbered certificate, a story worth telling and a marker on a map of the claim area. A novelty gift: nothing more, nothing less.`,
    storyHeading: 'Three moments, one keepsake',
    story: [
      {
        year: '1896',
        heading: 'Bonanza Creek',
        body: 'The Klondike Gold Rush began with the 1896 discovery on Bonanza Creek, near Dawson City.',
      },
      {
        year: '1955',
        heading: 'The “Klondike Big Inch”',
        body: 'In 1955, Quaker Oats ran the “Klondike Big Inch” promotion. Ours is not a revival of it. It is a commemorative certificate only.',
      },
      {
        year: 'Today',
        heading: CLAIM.creek,
        body: `A real, working claim group: ${claimLine}. The claims are held by ${CLAIM.holderLegalName}.`,
      },
    ],
    whatHeading: 'What the certificate includes',
    what: [
      'A sequentially numbered Commemorative Certificate with the recipient’s name and an optional message.',
      'A commemorative marker shown on a map of the claim area. It is illustrative, not a surveyed parcel.',
      'A story page about the Klondike and the claim group.',
      'Season dispatches by email while the Claim Holder operates the claims, if you opt in.',
    ],
    priceNote: `Digital ${digital}. Print ${print} plus shipping. ${refundLine}`,
    occasionsHeading: 'Shop by occasion',
    findLink: 'Have a certificate number? Find it.',
  },

  story: {
    h1: 'The story',
    lede: 'Three moments in the Klondike, and where this keepsake fits.',
    closing: 'The certificate commemorates that history and a claim group still being worked today. It is a keepsake: a story to tell, not a piece of the ground.',
  },

  howItWorks: {
    h1: 'How it works',
    lede: 'Here is exactly what happens when you order, and what you receive.',
    steps: [
      { heading: 'Choose an edition', body: `Digital (${digital}) is a PDF you can print at home. Print (${print} plus shipping) is the same certificate, printed and mailed.` },
      { heading: 'Personalize it', body: `Add the recipient’s name (up to ${NAME_MAX} characters) and an optional message (up to ${MESSAGE_MAX} characters). Sending a gift? Add their email and pick a delivery date.` },
      { heading: 'Pay securely', body: 'Checkout is handled by Stripe. We never see your card number.' },
      { heading: 'Get your number', body: 'Each certificate gets the next number in sequence, starting at 000001. Numbers are never reused.' },
      { heading: 'Download and share', body: `We email a download link for the PDF (the link works for ${DOWNLOAD_LINK_DAYS} days; ask us for a fresh one any time). Each certificate also has a share page with its commemorative marker on a map of the claim area.` },
      { heading: 'Season dispatches', body: 'If you opt in, we send occasional emails about the season while the Claim Holder operates the claims. They stop if operations stop. Unsubscribe any time.' },
    ],
    notIncludedHeading: 'Not included',
    notIncluded: [
      'Site visits, tours or panning.',
      'Any gold or gold-bearing material.',
      'Any right to the land or anything in it.',
    ],
  },

  claim: {
    h1: 'The claim group',
    lede: `The facts, plainly stated.`,
    factsHeading: 'Facts',
    facts: [
      { label: 'What', value: `${CLAIM.claimCount} grouped placer claims` },
      { label: 'Area', value: `About ${CLAIM.areaAcres} acres` },
      { label: 'Where', value: `${CLAIM.creek}, ${CLAIM.driveFromDawson}` },
      { label: 'Held by', value: `${CLAIM.holderLegalName} (“the Claim Holder”)` },
    ],
    grantHeading: 'Claim and grant numbers',
    grantPending: CLAIM.grantNumbersPlaceholder,
    mapHeading: 'Map of the claim area',
    mapPlaceholderWarning: 'Placeholder outline. This is NOT the claim boundary. Replace public/geo/claim-outline.geojson with the GPS boundary before launch.',
    noFigures: 'We do not publish production figures, grades, test results or gold values for these claims.',
    photosHeading: 'Photos',
  },

  gifts: {
    h1: 'Give it as a gift',
    lede: 'Add a name and a message, choose a delivery date, and we’ll email the certificate to the recipient on that day.',
    points: [
      'Choose the recipient’s name and an optional message for the certificate.',
      'Add the recipient’s email and a delivery date, or leave it blank and give it yourself.',
      'You always get a copy of the confirmation and the download link.',
      'The print edition ships to the address you enter at checkout.',
    ],
    occasionsHeading: 'Gifts by occasion',
    printAtHome: 'The digital edition arrives by email after payment, ready to print at home.',
    scheduledFor: 'Or add their email at checkout and we’ll send it on {date}.',
    fathersDayHeading: 'Father’s Day',
    fathersDayBody: 'Pick the Father’s Day preset at checkout. It fills in a message you can edit and sets delivery for Father’s Day morning ({date}).',
    fathersDayCta: 'Start a Father’s Day gift',
  },

  product: {
    h1: 'Commemorative Certificate',
    lede: 'A numbered keepsake tied to a real, working Klondike placer claim group.',
    editionsHeading: 'Editions',
    editions: {
      digital: { name: 'Digital', price: digital, body: 'Numbered PDF certificate, emailed with a download link. Print it at home or share it.' },
      print: { name: 'Print', price: `${print} + shipping`, body: 'The same numbered certificate, printed and mailed. Includes the PDF too.' },
    },
    includesHeading: 'Included with every certificate',
    refundHeading: 'Refunds',
    refund: `${refundLine} Within ${REFUND_DAYS} days of purchase, ask for a refund for any reason.`,
    paydirtHeading: 'Paydirt add-on',
    paydirtComingSoon: 'Coming soon.',
  },


  /** Wording printed above the recipient's name. */
  dedications: {
    presented: 'Presented to',
    honor: 'In honor of',
    memory: 'In memory of',
  },

  /** Gift occasions: landing pages at /gifts/{slug} and presets at checkout. */
  occasions: [
    { id: 'birthday', slug: 'birthday', name: 'Birthday', h1: 'A birthday gift with a story', lede: 'A numbered Klondike keepsake with their name, your message and the date that matters.', message: 'Happy birthday. Here’s a little Klondike history, just for you.', dedication: 'presented', date: 'today', gift: true },
    { id: 'christmas', slug: 'christmas', name: 'Christmas', h1: 'A Christmas gift from the Klondike', lede: 'Schedule it for Christmas morning, or print the PDF and wrap it.', message: 'Merry Christmas. A little Klondike history for under the tree.', dedication: 'presented', date: 'christmas', gift: true },
    { id: 'fathers_day', slug: 'fathers-day', name: 'Father’s Day', h1: 'A Father’s Day gift with a story', lede: 'For the dad who has everything: a numbered keepsake tied to a real, working claim group.', message: 'Happy Father’s Day. Here’s a little Klondike history, just for you.', dedication: 'presented', date: 'fathers_day', gift: true },
    { id: 'mothers_day', slug: 'mothers-day', name: 'Mother’s Day', h1: 'A Mother’s Day gift with a story', lede: 'A numbered Klondike keepsake, delivered by email on Mother’s Day morning.', message: 'Happy Mother’s Day. Here’s a little Klondike history, just for you.', dedication: 'presented', date: 'mothers_day', gift: true },
    { id: 'anniversary', slug: 'anniversary', name: 'Anniversary', h1: 'An anniversary keepsake', lede: 'Put your date on it. A numbered certificate with both your words and your day.', message: 'Happy anniversary. Here’s to the years behind us and the adventures ahead.', dedication: 'presented', date: 'today', gift: true },
    { id: 'valentines', slug: 'valentines-day', name: 'Valentine’s Day', h1: 'A Valentine’s gift with a story', lede: 'Something different from flowers: a numbered Klondike keepsake with your message on it.', message: 'Happy Valentine’s Day, with love.', dedication: 'presented', date: 'valentines', gift: true },
    { id: 'graduation', slug: 'graduation', name: 'Graduation', h1: 'A graduation keepsake', lede: 'Mark the day with a numbered certificate and a message for the road ahead.', message: 'Congratulations, graduate. Here’s to the next adventure.', dedication: 'honor', date: 'today', gift: true },
    { id: 'retirement', slug: 'retirement', name: 'Retirement', h1: 'A retirement keepsake', lede: 'For someone who has earned a good story. A numbered certificate with their name and your thanks.', message: 'Happy retirement. Time for new adventures.', dedication: 'honor', date: 'today', gift: true },
    { id: 'memorial', slug: 'in-memory', name: 'In memory', h1: 'In memory of someone', lede: 'A quiet keepsake that reads “In memory of”, with their name, a date and your words.', message: 'Remembered always.', dedication: 'memory', date: 'today', gift: false },
    { id: 'just_because', slug: 'just-because', name: 'Just because', h1: 'A gift for no reason at all', lede: 'A numbered Klondike keepsake and a story to tell, for anyone, any day.', message: '', dedication: 'presented', date: 'today', gift: true },
  ],

  sample: {
    label: 'Sample',
    heading: 'What the certificate looks like',
    name: 'Sam Rivera',
    message: 'Here’s a little Klondike history, just for you.',
    date: '2027-06-20',
    numberPending: 'No. assigned at purchase',
    note: 'The PDF is letter size and prints at home. The required disclaimer is printed at the bottom of every certificate.',
  },

  trust: {
    label: 'Buying with confidence',
    items: [
      'Secure checkout by Stripe',
      `${REFUND_DAYS}-day refund, no questions asked`,
      'Digital delivery by email',
    ],
  },

  compare: {
    heading: 'Compare editions',
    feature: 'Included',
    yes: 'Yes',
    no: '—',
    rows: [
      { label: 'Numbered certificate (PDF)', digital: true, print: true },
      { label: 'Printed certificate, mailed', digital: false, print: true },
      { label: 'Recipient’s name, your message and a date', digital: true, print: true },
      { label: '“Presented to”, “In honor of” or “In memory of”', digital: true, print: true },
      { label: 'Commemorative marker on a map of the claim area', digital: true, print: true },
      { label: 'Story page', digital: true, print: true },
      { label: 'Gift email on the date you choose', digital: true, print: true },
      { label: 'Season dispatches by email (opt-in)', digital: true, print: true },
    ],
    price: 'Price',
  },

  find: {
    h1: 'Find a certificate',
    lede: 'Enter a certificate number to see its page and commemorative marker.',
    label: 'Certificate number',
    hint: 'For example 128 or 000128.',
    submit: 'Find it',
    invalid: 'Please enter a certificate number.',
  },

  share: {
    button: 'Share this certificate',
    copied: 'Link copied.',
    privateNote: 'Anyone with this link sees the name and message.',
  },

  stickyBar: {
    from: 'From {price}',
  },

  checkout: {
    h1: 'Personalize your certificate',
    closedHeading: 'Sales are not open yet',
    closedBody: 'Join the waitlist and we’ll email you when they are.',
    editionLegend: 'Edition',
    recipientLegend: 'Recipient',
    recipientName: 'Name on the certificate',
    recipientNameHint: `Up to ${NAME_MAX} characters. Latin letters only for now (accents like é, ñ and ü are fine).`,
    message: 'Message (optional)',
    messageHint: `Up to ${MESSAGE_MAX} characters. Printed on the certificate.`,
    occasion: 'Occasion',
    occasionNone: 'No occasion',
    dedicationLegend: 'Wording above the name',
    commemoratedDate: 'Date to remember (optional)',
    commemoratedDateHint: 'Printed on the certificate. A birthday, wedding day, graduation or any day that matters.',
    previewHeading: 'Preview',
    previewNote: 'Updates as you type. Your certificate number is assigned when you pay.',
    giftLegend: 'Gift delivery (optional)',
    giftToggle: 'This is a gift. Email it to the recipient.',
    recipientEmail: 'Recipient’s email',
    deliveryDate: 'Delivery date',
    deliveryDateHint: 'We send it that morning (Pacific time). Leave as today to send right away.',
    dispatchesLegend: 'Season dispatches',
    dispatches: 'Email me season dispatches while the Claim Holder operates the claims. Unsubscribe any time.',
    paydirtLegend: 'Paydirt add-on',
    paydirtComingSoon: 'Coming soon.',
    paydirtWaitlist: 'Tell me when the Paydirt add-on is available.',
    paydirtAdd: 'Add the Paydirt add-on ({price}).',
    paydirtDescription: '[PAYDIRT DESCRIPTION — COUNSEL TO APPROVE]',
    refundNote: refundLine,
    submit: 'Continue to secure payment',
    submitting: 'Opening secure checkout…',
    stripeNote: 'You’ll enter payment details on Stripe’s secure page.',
    cancelled: 'Checkout was cancelled. Nothing was charged.',
  },

  success: {
    h1: 'Thank you',
    body: 'Your order is confirmed. We’ve emailed your download link. If you don’t see it within 10 minutes, check spam or contact us.',
    numberLine: 'Your certificate number is {number}.',
    pending: 'We’re preparing your certificate now. Your email will arrive shortly.',
    viewCertificate: 'View the certificate page',
  },

  waitlist: {
    h1: 'Join the waitlist',
    lede: 'Sales are not open yet. Leave your email and we’ll let you know when they are.',
    email: 'Email',
    whoFor: 'Who is it for?',
    whoForOptions: ['Myself', 'My dad', 'Another family member', 'A friend', 'Someone else'],
    fathersDay: 'Remind me before Father’s Day.',
    paydirt: 'Tell me when the Paydirt add-on is available.',
    consent: 'We’ll only use your email for these updates. Unsubscribe any time.',
    submit: 'Join the waitlist',
    thanksHeading: 'You’re on the list',
    thanksBody: 'Thanks. We’ll email you when sales open.',
  },

  faq: {
    h1: 'Frequently asked questions',
    items: [
      { q: 'What exactly is this?', a: `A numbered Commemorative Certificate tied to a real, working Klondike placer claim group: ${claimLine}. It is a novelty gift and keepsake.` },
      { q: 'How are certificate numbers assigned?', a: 'In order of purchase, starting at 000001. Every number is a real certificate from our database.' },
      { q: 'What is the map marker?', a: 'A point placed inside the outline of the claim area, worked out by formula from the certificate number. It is commemorative and illustrative, not a surveyed parcel.' },
      { q: 'What are season dispatches?', a: 'Occasional emails about the season while the Claim Holder operates the claims, for buyers who opt in. They stop if operations stop. Unsubscribe any time.' },
      { q: 'What happens if the claims change hands or stop operating?', a: 'Your certificate stays a keepsake. Season dispatches may end.' },
      { q: 'Can I print the digital edition?', a: 'Yes. It is a letter-size PDF.' },
      { q: 'How much is shipping for the print edition?', a: 'Shipping cost is shown at checkout before you pay.' },
      { q: 'What is your refund policy?', a: `${refundLine} Within ${REFUND_DAYS} days of purchase, contact us for a full refund.` },
      { q: 'Is the claim group real?', a: `Yes. It is ${claimLine}, held by ${CLAIM.holderLegalName}. The certificate is a commemorative keepsake about it.` },
      { q: 'Can I give it in memory of someone?', a: 'Yes. Choose “In memory of” at checkout and the certificate reads that way, with their name, an optional date and your words.' },
      { q: 'Can I put a date on the certificate?', a: 'Yes. Add a date to remember, such as a birthday or wedding day, and it is printed under the name.' },
      { q: 'Can I give it today?', a: 'Yes. The digital edition is emailed when payment completes, so you can print it at home the same day.' },
      { q: 'How do I find a certificate later?', a: 'Use the “Find a certificate” page with its number, or the link in the email. The name and message show only through the email link.' },
      { q: 'Is the Paydirt add-on available?', a: 'Not yet. You can join the waitlist for it.' },
      { q: 'Is this connected to a TV show?', a: `No. ${BRAND} is not affiliated with or endorsed by any TV show or network.` },
      { q: 'Who sells the certificates?', a: `${SELLER.legalName}. The claims are held by ${CLAIM.holderLegalName}.` },
    ],
  },

  terms: {
    h1: 'Terms of Sale',
    updated: 'Last updated: [TERMS EFFECTIVE DATE]',
    counselNote: '[COUNSEL TO REVIEW AND COMPLETE ALL TERMS BEFORE LAUNCH]',
    sections: [
      { heading: 'Who we are', body: [`These terms apply to purchases from ${BRAND}, sold by ${SELLER.legalName}, ${SELLER.mailingAddress}. Contact: ${SELLER.contactEmail}.`] },
      { heading: 'What you are buying', body: [
        `A commemorative novelty certificate. The digital edition (${digital}) is a numbered PDF. The print edition (${print} plus shipping) is the same certificate printed and mailed.`,
        'Each certificate includes a sequential certificate number, the recipient’s name, an optional message, a commemorative marker shown on a map of the claim area, and access to a story page.',
        'Season dispatches are optional emails sent while the Claim Holder operates the claims. They may stop at any time, including if the claims are transferred, lapse or stop operating.',
        'Site visits, panning and gold are not part of any purchase.',
      ] },
      { heading: 'Prices and taxes', body: ['Prices are in US dollars. Shipping for the print edition and any applicable taxes are shown at checkout before you pay. [COUNSEL TO CONFIRM SALES TAX TREATMENT]'] },
      { heading: 'Delivery', body: [
        'Digital certificates are delivered by email with a download link when payment completes. Gifts with a delivery date are emailed to the recipient on that date.',
        'Print certificates are produced and shipped by our print partner. [PRINT PROVIDER AND DELIVERY TIMES]',
      ] },
      { heading: 'Gift messages', body: [`Recipient names and messages must not suggest land, financial gain or a connection to any TV show. We may decline text that does. Names are limited to ${NAME_MAX} characters and messages to ${MESSAGE_MAX}.`] },
      { heading: 'Refunds', body: [`${refundLine} Within ${REFUND_DAYS} days of purchase, ask for a refund for any reason and we’ll refund your payment. See the Refunds page.`] },
      { heading: 'Certificate pages', body: ['Each certificate has a share page. It is hidden from search engines. The recipient’s name and message appear only through the private link in your email.'] },
      { heading: 'Liability, governing law and disputes', body: ['[COUNSEL TO SUPPLY]'] },
    ],
    disclaimerIntro: 'Please read this before you buy:',
  },

  privacy: {
    h1: 'Privacy',
    updated: 'Last updated: [PRIVACY EFFECTIVE DATE]',
    counselNote: '[COUNSEL TO REVIEW BEFORE LAUNCH]',
    sections: [
      { heading: 'What we collect', body: [
        'Your email address, the recipient’s name and message, and (for gifts) the recipient’s email and delivery date.',
        'For the print edition, the shipping address you enter at checkout.',
        'Payment is handled by Stripe. We never see or store your card number.',
        'If you join the waitlist: your email and your answers on the form.',
        'If you accept analytics cookies: usage data collected by Google Analytics. If you decline, we do not load it.',
      ] },
      { heading: 'How we use it', body: ['To make and deliver your certificate, send the emails you asked for, handle refunds and answer you. We do not sell personal information.'] },
      { heading: 'Who processes it for us', body: ['Cloudflare (hosting and storage), Stripe (payments), our email provider, our print partner (print edition only) and, with your consent, Google Analytics. [CONFIRM PROVIDER LIST]'] },
      { heading: 'Certificate pages', body: ['Share pages are hidden from search engines. They show the certificate number and map marker. The recipient’s name and message appear only through the private link in your email.'] },
      { heading: 'How long we keep it', body: ['[RETENTION PERIODS]'] },
      { heading: 'Your choices', body: [`Email ${SELLER.contactEmail} to see, correct or delete your information, or to unsubscribe. Change your cookie choice any time with “Cookie settings” at the bottom of every page.`] },
    ],
  },

  refunds: {
    h1: 'Refunds',
    lede: refundLine,
    body: [
      `Within ${REFUND_DAYS} days of purchase, ask for a refund for any reason. We’ll refund your payment through Stripe to the card you used. When it arrives depends on your bank.`,
      `To ask, email ${SELLER.contactEmail} with your certificate number or the email address you used at checkout.`,
      'After a refund, the certificate’s share page and download link stop working.',
    ],
  },

  contact: {
    h1: 'Contact',
    body: `Email us at ${SELLER.contactEmail}. Include your certificate number if you have one.`,
    seller: `${SELLER.legalName}, ${SELLER.mailingAddress}`,
  },

  certificatePage: {
    h1: 'Commemorative Certificate',
    numberLabel: 'No. {number}',
    issued: 'Issued {date}',
    privateNote: 'The recipient’s name and message are visible only through the private link in the certificate email.',
    mapHeading: 'Commemorative marker',
    learnMore: 'What is this?',
    inactive: 'This certificate is no longer active.',
  },

  map: {
    markerLabel: 'Commemorative marker, not a surveyed parcel.',
    outlineLabel: 'Claim area outline',
    attributionNote: 'Map data © OpenStreetMap contributors.',
    textAlternative: 'Map showing the outline of the claim area on {creek} near Dawson City, Yukon.',
    textAlternativeMarker: 'Map showing commemorative marker {number} inside the outline of the claim area on {creek} near Dawson City, Yukon. The marker is illustrative, not a surveyed parcel.',
    loading: 'Loading map…',
    unavailable: 'Map unavailable right now.',
  },

  consent: {
    text: 'We’d like to use Google Analytics cookies to see which pages are useful. Nothing loads unless you accept.',
    accept: 'Accept analytics',
    decline: 'Decline',
    label: 'Cookie choice',
  },

  pdf: {
    brand: 'GOLDPLOTS',
    title: 'Commemorative Certificate',
    number: 'No. {number}',
    commemoratedDate: '{date}',
    commemorating: `Commemorating the Klondike and a real, working placer claim group on ${CLAIM.creek}, near Dawson City, Yukon.`,
    marker: 'Commemorative marker (illustrative, not a surveyed parcel): {url}',
    issued: 'Issued {date}',
  },

  email: {
    confirmationSubject: 'Your Commemorative Certificate No. {number}',
    confirmationSubjectMany: 'Your {count} Commemorative Certificates',
    confirmationPreheader: 'Your download link is inside.',
    greeting: 'Thank you for your order.',
    numberLine: 'Certificate number: {number}',
    recipientLine: 'Recipient: {name}',
    editionLine: 'Edition: {edition}',
    downloadCta: 'Download the certificate (PDF)',
    downloadNote: `Download links work for ${DOWNLOAD_LINK_DAYS} days. Reply to this email any time for fresh ones.`,
    shareCta: 'View the certificate page',
    shareNote: 'Each certificate page shows its commemorative marker. Only people with the link see the recipient’s name and message.',
    giftScheduled: 'We’ll email the certificate to {email} on {date}.',
    giftSentNow: 'We’ve also emailed the certificate to {email}.',
    printNote: 'Your print edition will ship to the address you entered at checkout.',
    dispatchesNote: 'You opted in to season dispatches. Unsubscribe any time from any dispatch email.',
    refundNote: `${refundLine} Reply to this email to ask.`,
    signoff: `— ${BRAND}`,
    giftSubjectAnon: 'You’ve received a Commemorative Certificate',
    giftIntro: 'You’ve received a commemorative certificate from a real, working Klondike placer claim group.',
    giftMessageLabel: 'Their message:',
    footer: `${BRAND} · ${SELLER.legalName} · ${SELLER.mailingAddress}`,
  },

  stripe: {
    productName: {
      digital: 'Commemorative Certificate — Digital edition',
      print: 'Commemorative Certificate — Print edition',
    },
    productDescription: 'A numbered commemorative novelty certificate. Keepsake only.',
    itemDescription: 'For {name}. A numbered commemorative novelty certificate, keepsake only.',
    paydirtName: 'Paydirt add-on',
  },

  errors: {
    generic: 'Something went wrong. Please try again, or contact us if it keeps happening.',
    salesClosed: 'Sales are not open yet.',
    nameRequired: 'Please enter the name for the certificate.',
    nameTooLong: `Please keep the name to ${NAME_MAX} characters.`,
    messageTooLong: `Please keep the message to ${MESSAGE_MAX} characters.`,
    unsupportedCharacters: 'Please use Latin letters for now (accents like é, ñ and ü are fine).',
    rephrase: 'Please rephrase. Certificates can’t include words that suggest land, financial gain or a TV show.',
    emailInvalid: 'Please enter a valid email address.',
    dateInvalid: 'Please choose a delivery date between today and one year from now.',
    editionInvalid: 'Please choose an edition.',
    printUnavailable: 'The print edition isn’t available yet. Please choose digital.',
    paydirtUnavailable: 'The Paydirt add-on isn’t available yet.',
    dedicationInvalid: 'Please choose the wording above the name.',
    commemoratedDateInvalid: 'Please choose a date between 1900 and three years from now.',
    linkExpired: 'This download link has expired. Email us for a fresh one.',
    cartEmpty: 'Your cart is empty.',
    cartTooLarge: 'A cart can hold up to 10 certificates. Please check out and start a new order for more.',
    cartInvalid: 'One of the certificates in your cart needs changes. Open it to fix the highlighted fields.',
  },

  notFound: {
    h1: 'Page not found',
    body: 'That page doesn’t exist.',
    home: 'Go to the home page',
  },
};

export type Copy = typeof COPY;
