import type { APIRoute } from 'astro';
import { env as cfEnv } from 'cloudflare:workers';
import { listWaitlist } from '../../../lib/db';
import type { AppEnv } from '../../../lib/env';

export const prerender = false;

const cell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET: APIRoute = async () => {
  const env = cfEnv as unknown as AppEnv;
  const rows = await listWaitlist(env.DB);
  const cols = ['email', 'who_for', 'fathers_day_reminder', 'paydirt', 'created_at', 'updated_at'];
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
  return new Response(csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="goldplots-waitlist.csv"', 'Cache-Control': 'no-store' },
  });
};
