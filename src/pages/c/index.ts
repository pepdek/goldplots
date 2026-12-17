import type { APIRoute } from 'astro';

export const prerender = false;

// No-JS fallback for /find: /c?n=000128 -> /c/128
export const GET: APIRoute = ({ url }) => {
  const n = Number((url.searchParams.get('n') ?? '').trim().replace(/^0+/, ''));
  const to = Number.isInteger(n) && n > 0 ? `/c/${n}` : '/find';
  return Response.redirect(new URL(to, url), 303);
};
