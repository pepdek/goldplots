// Photos and video of the claim group. ONLY files supplied in public/assets/claim/.
// Add one entry per file. Alt text and captions are customer-facing and linted.
// Example:
//   { type: 'image', src: '/assets/claim/creek-2026.jpg', width: 1600, height: 1067,
//     alt: 'Last Chance Creek in summer', caption: 'Last Chance Creek, summer 2026.' }

export interface ClaimMedia {
  type: 'image' | 'video';
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  poster?: string;
}

export const CLAIM_MEDIA: ClaimMedia[] = [];
