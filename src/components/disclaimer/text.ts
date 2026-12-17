// THE DISCLAIMER COMPONENT'S TEXT.
// This folder (src/components/disclaimer/) is the ONLY place where banned terms
// may appear. The lint enforces this. Do not move other copy in here.
import { CLAIM } from '../../config/site';

/** Required disclaimer, verbatim from the brief. Only [CLAIM HOLDER] is substituted. */
export const DISCLAIMER_TEMPLATE =
  "This is a commemorative novelty gift. It does not convey any ownership, lease, title, surface right, mineral right, gold, profit or investment interest in any land or minerals. The placer claims are held by [CLAIM HOLDER] under Yukon's Placer Mining Act; they are not private property and may be transferred, lapse or be mined at any time. The map marker is illustrative, not a surveyed parcel.";

export function disclaimerText(holder: string = CLAIM.holderLegalName): string {
  return DISCLAIMER_TEMPLATE.replace('[CLAIM HOLDER]', holder);
}

export const DISCLAIMER = disclaimerText();

/** FAQ plain answers required by the brief. */
export const PLAIN_ANSWERS: { q: string; a: string }[] = [
  { q: 'Do I own land?', a: 'No.' },
  { q: 'Do I get gold?', a: 'No.' },
  { q: 'Can I visit?', a: 'Not part of this purchase.' },
];

/** Plain legal status of a Yukon placer claim (facts from the brief). */
export const CLAIM_STATUS_LINES = [
  'A Yukon placer claim gives mineral rights only.',
  'It is not surface rights or private property.',
  'Buyers receive none of these.',
];

export const DISCLAIMER_HEADING = 'What this is not';
