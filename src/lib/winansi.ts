// The PDF uses pdf-lib's standard fonts, which can only draw WinAnsi (cp1252)
// characters. We validate input against this set and sanitize defensively.
// TODO.md: embed a Unicode font to support all scripts.

const CP1252_EXTRAS = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';

export function isWinAnsiChar(ch: string): boolean {
  const c = ch.codePointAt(0)!;
  if (c >= 0x20 && c <= 0x7e) return true;
  if (c >= 0xa0 && c <= 0xff) return true;
  return CP1252_EXTRAS.includes(ch);
}

export function isWinAnsi(s: string): boolean {
  for (const ch of s) if (!isWinAnsiChar(ch)) return false;
  return true;
}

export function toWinAnsi(s: string): string {
  let out = '';
  for (const ch of s.normalize('NFC')) out += isWinAnsiChar(ch) ? ch : '?';
  return out;
}
