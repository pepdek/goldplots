// Banned-term matcher shared by the build lint, the tests and runtime validation
// of buyer-entered text (recipient names and gift messages).
import termsText from '../../config/banned-terms.txt?raw';
import brandsText from '../../config/banned-brands.txt?raw';

/** Phrases that are allowed even though they contain a banned brand. */
export const ALLOWED_PHRASES = ['Klondike Gold Rush'];

export interface BannedMatch {
  term: string;
  found: string;
  index: number;
  context: string;
}

interface Rule {
  term: string;
  re: RegExp;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildRule(raw: string, forceCaseSensitive = false): Rule {
  const caseSensitive = forceCaseSensitive || raw.startsWith('=');
  const term = raw.replace(/^=/, '').trim();
  // Apostrophes in the list match straight or curly apostrophes.
  const body = escapeRegExp(term)
    .replace(/\s+/g, '\\s+')
    .replace(/'/g, "['\u2019]");
  // Whole-word boundaries that also work for terms ending in "+" or ":".
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, caseSensitive ? 'gu' : 'giu');
  return { term, re };
}

export function parseList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

export function createMatcher(lists: { terms: string; brands: string }) {
  const rules = [...parseList(lists.terms), ...parseList(lists.brands)].map((t) => buildRule(t));
  const allow = ALLOWED_PHRASES.map((p) => new RegExp(escapeRegExp(p).replace(/\s+/g, '\\s+'), 'giu'));

  return function findBanned(input: string): BannedMatch[] {
    // Blank out allow-listed phrases (same length, so indexes stay correct).
    let text = input.normalize('NFC');
    for (const a of allow) text = text.replace(a, (m) => ' '.repeat(m.length));
    const out: BannedMatch[] = [];
    for (const { term, re } of rules) {
      re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        const start = Math.max(0, m.index - 40);
        out.push({
          term,
          found: m[0],
          index: m.index,
          context: input.slice(start, m.index + m[0].length + 40).replace(/\s+/g, ' '),
        });
      }
    }
    return out.sort((a, b) => a.index - b.index);
  };
}

export const findBanned = createMatcher({ terms: termsText, brands: brandsText });

export function hasBanned(text: string): boolean {
  return findBanned(text).length > 0;
}
