// HMAC-signed links (download links, private share keys). Uses WebCrypto,
// available in Cloudflare Workers and Node 20+.

const enc = new TextEncoder();

function b64url(bytes: ArrayBuffer): string {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret: string, data: string): Promise<string> {
  if (!secret || secret.length < 32) throw new Error('Signing secret missing or shorter than 32 characters');
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function signDownload(secret: string, number: number, expiresAt: number): Promise<string> {
  return hmac(secret, `download:${number}:${expiresAt}`);
}

export async function verifyDownload(secret: string, number: number, expiresAt: number, sig: string, nowMs = Date.now()): Promise<'ok' | 'expired' | 'invalid'> {
  if (!Number.isFinite(expiresAt) || !sig) return 'invalid';
  const expected = await signDownload(secret, number, expiresAt);
  if (!timingSafeEqual(expected, sig)) return 'invalid';
  return nowMs > expiresAt ? 'expired' : 'ok';
}

/** Private share key: reveals the recipient name and message on /c/[number]. */
export async function shareKey(secret: string, number: number): Promise<string> {
  return (await hmac(secret, `share:${number}`)).slice(0, 22);
}

export async function verifyShareKey(secret: string, number: number, key: string | null): Promise<boolean> {
  if (!key) return false;
  return timingSafeEqual(await shareKey(secret, number), key);
}

export async function downloadUrl(siteUrl: string, secret: string, number: number, days: number, nowMs = Date.now()): Promise<string> {
  const exp = nowMs + days * 86400_000;
  const sig = await signDownload(secret, number, exp);
  return `${siteUrl}/api/certificate/${number}?exp=${exp}&sig=${sig}`;
}

export async function shareUrl(siteUrl: string, secret: string, number: number): Promise<string> {
  return `${siteUrl}/c/${number}?k=${await shareKey(secret, number)}`;
}

/** Constant-time check of HTTP Basic credentials. */
export async function checkBasicAuth(header: string | null, user: string, pass: string): Promise<boolean> {
  if (!header?.startsWith('Basic ') || !user || !pass) return false;
  let decoded = '';
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  // Compare HMACs so lengths don't leak.
  const k = 'admin-basic-auth-compare-key-0000000000';
  const [a, b] = await Promise.all([hmac(k, decoded), hmac(k, `${user}:${pass}`)]);
  return timingSafeEqual(a, b);
}
