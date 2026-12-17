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
    },
  },

  nav: {
    skip: 'Skip to main content',
    home: 'Home',
    howItWorks: 'How it works',
    claim: 'The claim',
    gifts: 'Gifts',
    faq: 'FAQ',
    product: 'The certificate',
    story: 'The story',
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
    occasionFathersDay: 'Father’s Day',
    fathersDayMessage: 'Happy Father’s Day. Here’s a little Klondike history, just for you.',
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
        'Digital certificates are delivered by email with a download link, usually within minutes of payment. Gifts with a delivery date are emailed to the recipient on that date.',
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
    presentedTo: 'Presented to',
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
    presentedTo: 'Presented to',
    commemorating: `Commemorating the Klondike and a real, working placer claim group on ${CLAIM.creek}, near Dawson City, Yukon.`,
    marker: 'Commemorative marker (illustrative, not a surveyed parcel): {url}',
    issued: 'Issued {date}',
  },

  email: {
    confirmationSubject: 'Your Commemorative Certificate No. {number}',
    confirmationPreheader: 'Your download link is inside.',
    greeting: 'Thank you for your order.',
    numberLine: 'Certificate number: {number}',
    recipientLine: 'Recipient: {name}',
    editionLine: 'Edition: {edition}',
    downloadCta: 'Download the certificate (PDF)',
    downloadNote: `This link works for ${DOWNLOAD_LINK_DAYS} days. Reply to this email any time for a fresh one.`,
    shareCta: 'View the certificate page',
    shareNote: 'The certificate page shows the commemorative marker. Only people with this link see the recipient’s name and message.',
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
    linkExpired: 'This download link has expired. Email us for a fresh one.',
  },

  notFound: {
    h1: 'Page not found',
    body: 'That page doesn’t exist.',
    home: 'Go to the home page',
  },
};

export type Copy = typeof COPY;
