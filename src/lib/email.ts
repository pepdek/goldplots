// Email templates and providers (Resend or Postmark, chosen by EMAIL_PROVIDER).
import { COPY, fill } from '../content/copy';
import { disclaimerText } from '../components/disclaimer/text';
import { formatCertNumber } from '../config/site';
import { formatLongDate } from './dates';
import type { OrderRow } from './db';

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
}

export interface EmailSender {
  send(msg: EmailMessage): Promise<void>;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Disclaimer markers let the lint exclude exactly the disclaimer and nothing else. */
export const DISCLAIMER_HTML_ATTR = 'data-disclaimer';
export const DISCLAIMER_TEXT_START = '-- Disclaimer --';

function layout(bodyHtml: string, preheader: string, holder?: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(COPY.meta.siteName)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;color:#16241f;font-family:Georgia,'Times New Roman',serif;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>
<div style="max-width:560px;margin:0 auto;padding:32px 24px;">
<p style="font-family:Arial,sans-serif;letter-spacing:.2em;font-size:12px;color:#1e3a33;margin:0 0 24px;">${esc(COPY.pdf.brand)}</p>
${bodyHtml}
<div ${DISCLAIMER_HTML_ATTR} style="margin-top:32px;padding:16px;border:1px solid #d5ddd8;font-family:Arial,sans-serif;font-size:12px;line-height:1.5;color:#4a5a55;">${esc(disclaimerText(holder))}</div>
<p style="font-family:Arial,sans-serif;font-size:12px;color:#4a5a55;margin-top:24px;">${esc(COPY.email.footer)}</p>
</div></body></html>`;
}

const p = (s: string) => `<p style="font-size:16px;line-height:1.6;margin:0 0 14px;">${esc(s)}</p>`;
const btn = (href: string, label: string) =>
  `<p style="margin:20px 0;"><a href="${esc(href)}" style="display:inline-block;background:#1e3a33;color:#ffffff;text-decoration:none;padding:12px 20px;font-family:Arial,sans-serif;font-size:15px;">${esc(label)}</a></p>`;

function textWithDisclaimer(lines: string[], holder?: string): string {
  return [...lines, '', COPY.email.footer, '', DISCLAIMER_TEXT_START, disclaimerText(holder)].join('\n');
}

export interface Links {
  download: string;
  share: string;
}

/** One confirmation per checkout, listing every certificate in it. */
export function confirmationEmail(orders: OrderRow[], linksByNumber: Map<number, Links>, holder?: string): EmailMessage {
  if (!orders.length) throw new Error('confirmationEmail needs at least one certificate');
  const first = orders[0];
  const html: string[] = [p(COPY.email.greeting)];
  const lines: string[] = [COPY.email.greeting];

  for (const order of orders) {
    const number = formatCertNumber(order.certificate_number);
    const links = linksByNumber.get(order.certificate_number);
    if (!links) throw new Error(`Missing links for certificate ${order.certificate_number}`);
    const edition = order.edition === 'print' ? COPY.product.editions.print.name : COPY.product.editions.digital.name;
    const head = [
      fill(COPY.email.numberLine, { number }),
      fill(COPY.email.recipientLine, { name: order.recipient_name }),
      fill(COPY.email.editionLine, { edition }),
    ];
    html.push('<div style="border-top:1px solid #d5ddd8;margin-top:20px;padding-top:16px;">', ...head.map(p));
    lines.push('', '----', ...head);
    html.push(btn(links.download, COPY.email.downloadCta), btn(links.share, COPY.email.shareCta));
    lines.push(`${COPY.email.downloadCta}: ${links.download}`, `${COPY.email.shareCta}: ${links.share}`);
    if (order.recipient_email && order.delivery_date) {
      const msg = order.delivery_sent_at
        ? fill(COPY.email.giftSentNow, { email: order.recipient_email })
        : fill(COPY.email.giftScheduled, { email: order.recipient_email, date: formatLongDate(order.delivery_date) });
      html.push(p(msg));
      lines.push(msg);
    }
    html.push('</div>');
  }

  html.push(p(COPY.email.downloadNote), p(COPY.email.shareNote));
  lines.push('', COPY.email.downloadNote, COPY.email.shareNote);
  if (orders.some((o) => o.edition === 'print')) {
    html.push(p(COPY.email.printNote));
    lines.push('', COPY.email.printNote);
  }
  if (orders.some((o) => o.dispatches_opt_in)) {
    html.push(p(COPY.email.dispatchesNote));
    lines.push('', COPY.email.dispatchesNote);
  }
  html.push(p(COPY.email.refundNote), p(COPY.email.signoff));
  lines.push('', COPY.email.refundNote, '', COPY.email.signoff);

  const subject =
    orders.length === 1
      ? fill(COPY.email.confirmationSubject, { number: formatCertNumber(first.certificate_number) })
      : fill(COPY.email.confirmationSubjectMany, { count: orders.length });
  return {
    to: first.buyer_email,
    subject,
    html: layout(html.join('\n'), COPY.email.confirmationPreheader, holder),
    text: textWithDisclaimer(lines, holder),
  };
}

export function giftEmail(order: OrderRow, links: Links, holder?: string): EmailMessage {
  const number = formatCertNumber(order.certificate_number);
  const lines = [COPY.email.giftIntro, fill(COPY.email.numberLine, { number })];
  const html = [p(COPY.email.giftIntro), p(lines[1])];
  if (order.message) {
    html.push(p(COPY.email.giftMessageLabel), `<blockquote style="font-size:18px;font-style:italic;margin:0 0 16px;padding-left:16px;border-left:3px solid #b08a2e;">${esc(order.message)}</blockquote>`);
    lines.push('', COPY.email.giftMessageLabel, `"${order.message}"`);
  }
  html.push(btn(links.download, COPY.email.downloadCta), p(COPY.email.downloadNote), btn(links.share, COPY.email.shareCta), p(COPY.email.signoff));
  lines.push('', `${COPY.email.downloadCta}: ${links.download}`, COPY.email.downloadNote, '', `${COPY.email.shareCta}: ${links.share}`, '', COPY.email.signoff);
  return {
    to: order.recipient_email!,
    subject: COPY.email.giftSubjectAnon,
    html: layout(html.join('\n'), COPY.email.giftIntro, holder),
    text: textWithDisclaimer(lines, holder),
  };
}

// ---------- Providers ----------

export interface EmailEnv {
  EMAIL_PROVIDER?: string;
  EMAIL_FROM?: string;
  EMAIL_REPLY_TO?: string;
  RESEND_API_KEY?: string;
  POSTMARK_SERVER_TOKEN?: string;
}

export function createEmailSender(env: EmailEnv, fetchImpl: typeof fetch = fetch): EmailSender {
  const provider = (env.EMAIL_PROVIDER ?? 'resend').toLowerCase();
  const from = env.EMAIL_FROM;
  if (!from && provider !== 'log') throw new Error('EMAIL_FROM is not set');

  if (provider === 'resend') {
    if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
    return {
      async send(m) {
        const res = await fetchImpl('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
            ...(m.idempotencyKey ? { 'Idempotency-Key': m.idempotencyKey } : {}),
          },
          body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, ...(env.EMAIL_REPLY_TO ? { reply_to: env.EMAIL_REPLY_TO } : {}) }),
        });
        if (!res.ok) throw new Error(`Resend error ${res.status}: ${await res.text()}`);
      },
    };
  }

  if (provider === 'postmark') {
    if (!env.POSTMARK_SERVER_TOKEN) throw new Error('POSTMARK_SERVER_TOKEN is not set');
    return {
      async send(m) {
        const res = await fetchImpl('https://api.postmarkapp.com/email', {
          method: 'POST',
          headers: { 'X-Postmark-Server-Token': env.POSTMARK_SERVER_TOKEN!, 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ From: from, To: m.to, Subject: m.subject, HtmlBody: m.html, TextBody: m.text, MessageStream: 'outbound', ...(env.EMAIL_REPLY_TO ? { ReplyTo: env.EMAIL_REPLY_TO } : {}) }),
        });
        if (!res.ok) throw new Error(`Postmark error ${res.status}: ${await res.text()}`);
      },
    };
  }

  if (provider === 'log') {
    // Local development only. `npm run check:launch` fails if this is configured.
    return {
      async send(m) {
        console.log(`[email:log] to=${m.to} subject="${m.subject}"\n${m.text}`);
      },
    };
  }

  throw new Error(`Unknown EMAIL_PROVIDER "${provider}" (use "resend" or "postmark"; "log" for local dev)`);
}
