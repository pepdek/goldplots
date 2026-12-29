// Server-side certificate PDF (pdf-lib). Letter, landscape.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { COPY, fill } from '../content/copy';
import { disclaimerText } from '../components/disclaimer/text';
import { formatCertNumber } from '../config/site';
import { formatLongDate } from './dates';
import { toWinAnsi } from './winansi';
import { dedicationLabel } from './occasions';

export interface CertificateData {
  number: number;
  recipientName: string;
  message: string;
  issuedDate: string; // YYYY-MM-DD
  dedication?: string | null; // presented | honor | memory
  commemoratedDate?: string | null; // YYYY-MM-DD, printed under the name
  publicUrl: string; // e.g. https://goldplots.com/c/123 (no share key)
  claimHolder?: string;
}

export interface TextBlock {
  kind: 'brand' | 'title' | 'number' | 'label' | 'name' | 'date' | 'message' | 'body' | 'marker' | 'issued' | 'disclaimer';
  text: string;
}

/** Every piece of text printed on the certificate, in order. Used by the renderer and the tests. */
export function certificateTextBlocks(d: CertificateData): TextBlock[] {
  const blocks: TextBlock[] = [
    { kind: 'brand', text: COPY.pdf.brand },
    { kind: 'title', text: COPY.pdf.title },
    { kind: 'number', text: fill(COPY.pdf.number, { number: formatCertNumber(d.number) }) },
    { kind: 'label', text: dedicationLabel(d.dedication) },
    { kind: 'name', text: d.recipientName },
  ];
  if (d.commemoratedDate) blocks.push({ kind: 'date', text: fill(COPY.pdf.commemoratedDate, { date: formatLongDate(d.commemoratedDate) }) });
  if (d.message) blocks.push({ kind: 'message', text: `“${d.message}”` });
  blocks.push(
    { kind: 'body', text: COPY.pdf.commemorating },
    { kind: 'marker', text: fill(COPY.pdf.marker, { url: d.publicUrl.replace(/^https?:\/\//, '') }) },
    { kind: 'issued', text: fill(COPY.pdf.issued, { date: formatLongDate(d.issuedDate) }) },
    { kind: 'disclaimer', text: disclaimerText(d.claimHolder) },
  );
  return blocks.map((b) => ({ ...b, text: toWinAnsi(b.text) }));
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function centered(page: PDFPage, text: string, font: PDFFont, size: number, y: number, color = rgb(0.12, 0.11, 0.09)) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (page.getWidth() - w) / 2, y, size, font, color });
}

function fitSize(text: string, font: PDFFont, start: number, min: number, maxWidth: number): number {
  let size = start;
  while (size > min && font.widthOfTextAtSize(text, size) > maxWidth) size -= 1;
  return size;
}

export async function renderCertificatePdf(d: CertificateData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${COPY.pdf.title} ${fill(COPY.pdf.number, { number: formatCertNumber(d.number) })}`);
  doc.setAuthor(COPY.meta.siteName);
  doc.setSubject(COPY.pdf.title);
  doc.setCreator(COPY.meta.siteName);
  doc.setProducer(COPY.meta.siteName);

  const page = doc.addPage([792, 612]);
  const W = page.getWidth();
  const H = page.getHeight();
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await doc.embedFont(StandardFonts.Helvetica);

  const ink = rgb(0.12, 0.11, 0.09);
  const gold = rgb(0.55, 0.42, 0.1);
  const muted = rgb(0.33, 0.31, 0.27);

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(0.985, 0.968, 0.93) });
  page.drawRectangle({ x: 24, y: 24, width: W - 48, height: H - 48, borderColor: gold, borderWidth: 2 });
  page.drawRectangle({ x: 32, y: 32, width: W - 64, height: H - 64, borderColor: gold, borderWidth: 0.6 });

  const blocks = certificateTextBlocks(d);
  const get = (k: TextBlock['kind']) => blocks.find((b) => b.kind === k)?.text ?? '';
  const maxW = W - 160;

  // Measure the main block, then centre it between the top border and the footer rule.
  const name = get('name');
  const nameSize = fitSize(name, serifBold, 44, 18, maxW);
  const date = get('date');
  const message = get('message');
  let msgSize = 16;
  let msgLines: string[] = [];
  if (message) {
    // Shrink (never truncate) so the full message always fits in four lines.
    msgLines = wrap(message, serifItalic, msgSize, maxW - 60);
    while (msgLines.length > 4 && msgSize > 9) msgLines = wrap(message, serifItalic, --msgSize, maxW - 60);
  }
  const bodyLines = wrap(get('body'), serif, 12, maxW);
  const blockHeight =
    56 + 34 + 56 + 52 + 36 + (date ? 26 : 6) + (message ? msgLines.length * (msgSize + 5) + 8 : 0) + bodyLines.length * 16;
  const top = H - 70;
  const bottom = 175;
  let y = top - Math.max(0, (top - bottom - blockHeight) / 2);

  const brand = get('brand').split('').join(' ');
  centered(page, brand, sans, 10, y, gold);
  y -= 56;
  centered(page, get('title'), serifBold, 42, y, ink);
  y -= 34;
  centered(page, get('number'), sans, 13, y, muted);
  y -= 56;
  centered(page, get('label'), serifItalic, 16, y, muted);
  y -= 52;
  centered(page, name, serifBold, nameSize, y, ink);
  y -= 36;
  if (date) {
    centered(page, date, serifItalic, 14, y + 4, muted);
    y -= 26;
  } else {
    y -= 6;
  }
  for (const line of msgLines) {
    centered(page, line, serifItalic, msgSize, y, ink);
    y -= msgSize + 5;
  }
  if (message) y -= 8;
  for (const line of bodyLines) {
    centered(page, line, serif, 12, y, ink);
    y -= 16;
  }

  // Footer block: rule, marker note and issue date, sitting above the disclaimer.
  page.drawLine({ start: { x: W / 2 - 60, y: 150 }, end: { x: W / 2 + 60, y: 150 }, thickness: 0.8, color: gold });
  let fy = 132;
  for (const line of wrap(get('marker'), sans, 9, maxW)) {
    centered(page, line, sans, 9, fy, muted);
    fy -= 13;
  }
  centered(page, get('issued'), sans, 9, fy, muted);

  // Disclaimer, bottom of the page, verbatim.
  const discLines = wrap(get('disclaimer'), sans, 7.5, W - 120);
  let dy = 46 + (discLines.length - 1) * 10;
  for (const line of discLines) {
    centered(page, line, sans, 7.5, dy, muted);
    dy -= 10;
  }

  return doc.save();
}
