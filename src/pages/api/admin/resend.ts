import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { resendConfirmation } from '../../../lib/fulfill';
import { makeDeps, type AppEnv } from '../../../lib/env';

export const prerender = false;

// Auth + same-origin check happen in src/middleware.ts.
export const POST: APIRoute = async ({ request, redirect }) => {
  const env = cfEnv as unknown as AppEnv;
  const fd = await request.formData();
  const id = String(fd.get('order_id') ?? '');
  const back = String(fd.get('back') ?? '/admin');
  const safeBack = back.startsWith('/admin') ? back : '/admin';
  const sep = safeBack.includes('?') ? '&' : '?';
  try {
    const orders = await resendConfirmation(makeDeps(env), id);
    return redirect(`${safeBack}${sep}msg=${encodeURIComponent(`Resent confirmation for #${orders.map((o) => o.certificate_number).join(', #')}`)}`, 303);
  } catch (e) {
    console.error('[admin:resend]', e);
    return redirect(`${safeBack}${sep}msg=${encodeURIComponent(`Resend failed: ${(e as Error).message}`)}`, 303);
  }
};
