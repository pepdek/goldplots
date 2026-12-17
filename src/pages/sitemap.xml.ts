import type { APIRoute } from 'astro';
import { SITE_URL } from '../config/site';

export const prerender = true;

const PATHS = ['/', '/story', '/how-it-works', '/the-claim', '/gifts', '/certificate', '/faq', '/terms', '/privacy', '/refunds', '/contact', '/waitlist'];

export const GET: APIRoute = () => {
  const urls = PATHS.map((p) => `<url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
