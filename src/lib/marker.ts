// Deterministic commemorative marker: a point inside the claim outline, seeded by
// certificate number. Same number => same point, on the server and in the browser.
// The marker is illustrative only, not a surveyed parcel.

export type Position = [number, number]; // [lng, lat] as in GeoJSON
export type PolygonRings = Position[][]; // outer ring first, then holes

export interface OutlineGeoJSON {
  type: 'FeatureCollection' | 'Feature' | 'Polygon' | 'MultiPolygon';
  [k: string]: unknown;
}

/** Extract every polygon (with holes) from Polygon / MultiPolygon / Feature / FeatureCollection. */
export function polygonsFrom(gj: any): PolygonRings[] {
  if (!gj) return [];
  switch (gj.type) {
    case 'FeatureCollection':
      return (gj.features ?? []).flatMap((f: any) => polygonsFrom(f));
    case 'Feature':
      return polygonsFrom(gj.geometry);
    case 'Polygon':
      return [gj.coordinates as PolygonRings];
    case 'MultiPolygon':
      return gj.coordinates as PolygonRings[];
    default:
      return [];
  }
}

export function isPlaceholderOutline(gj: any): boolean {
  if (!gj) return true;
  if (gj.properties?.placeholder === true) return true;
  if (gj.type === 'FeatureCollection') return (gj.features ?? []).some((f: any) => f?.properties?.placeholder === true);
  return false;
}

function inRing([x, y]: Position, ring: Position[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function pointInPolygon(pt: Position, poly: PolygonRings): boolean {
  if (!poly.length || !inRing(pt, poly[0])) return false;
  for (let h = 1; h < poly.length; h++) if (inRing(pt, poly[h])) return false;
  return true;
}

export function pointInAny(pt: Position, polys: PolygonRings[]): boolean {
  return polys.some((p) => pointInPolygon(pt, p));
}

/** mulberry32: small, fast, deterministic PRNG. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function markerFor(certificateNumber: number, gj: any): Position {
  const polys = polygonsFrom(gj);
  if (!polys.length) throw new Error('Claim outline has no polygons');
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of polys) for (const [x, y] of p[0]) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  // Hash the number so consecutive certificates don't cluster.
  const rand = mulberry32(Math.imul(certificateNumber ^ 0x9e3779b9, 0x85ebca6b));
  for (let i = 0; i < 10000; i++) {
    const pt: Position = [minX + rand() * (maxX - minX), minY + rand() * (maxY - minY)];
    if (pointInAny(pt, polys)) return [round6(pt[0]), round6(pt[1])];
  }
  throw new Error('Could not place marker inside claim outline');
}

function round6(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}
