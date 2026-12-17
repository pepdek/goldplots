// Occasion presets and the wording printed above the recipient's name.
import { COPY } from '../content/copy';
import type { DateRule } from './dates';

export const DEDICATIONS = ['presented', 'honor', 'memory'] as const;
export type Dedication = (typeof DEDICATIONS)[number];

export interface Occasion {
  id: string;
  slug: string;
  name: string;
  h1: string;
  lede: string;
  message: string;
  dedication: Dedication;
  date: DateRule;
  gift: boolean;
}

export const OCCASIONS = COPY.occasions as Occasion[];

export const occasionById = (id: string) => OCCASIONS.find((o) => o.id === id);
export const occasionBySlug = (slug: string) => OCCASIONS.find((o) => o.slug === slug);

export function isDedication(v: unknown): v is Dedication {
  return typeof v === 'string' && (DEDICATIONS as readonly string[]).includes(v);
}

export function dedicationLabel(d: string | null | undefined): string {
  return COPY.dedications[isDedication(d) ? d : 'presented'];
}
