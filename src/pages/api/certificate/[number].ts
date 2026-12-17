import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { COPY } from '../../../content/copy';
import { formatCertNumber } from '../../../config/site';
import { getOrderByNumber } from '../../../lib/db';
import { verifyDownload } from '../../../lib/signing';
import { signingSecret, type AppEnv } from '../../../lib/env';
import { errorPage } from '../../../lib/http';

export const prerender = false;

// Signed, expiring PDF download: /api/certificate/123?exp=...&sig=...
export const GET: APIRoute = async ({ params, url }) => {
  const env = cfEnv as unknown as AppEnv;
  const n = Number(params.number);
  if (!Number.isInteger(n) || n < 1) return errorPage([COPY.notFound.body], '/', 404);

  const check = await verifyDownload(signingSecret(env), n, Number(url.searchParams.get('exp')), url.searchParams.get('sig') ?? '');
  if (check === 'expired') return errorPage([COPY.errors.linkExpired], '/contact', 410);
  if (check !== 'ok') return errorPage([COPY.notFound.body], '/', 404);

  const order = await getOrderByNumber(env.DB, n);
  if (!order || order.status !== 'paid' || !order.pdf_key) return errorPage([COPY.certificatePage.inactive], '/', 410);

  const obj = await env.CERTS.get(order.pdf_key);
  if (!obj) return errorPage([COPY.errors.generic], '/contact', 404);

  return new Response(obj.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="goldplots-certificate-${formatCertNumber(n)}.pdf"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
};
