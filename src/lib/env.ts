// Runtime environment (Cloudflare bindings + secrets) and dependency wiring.
import type { SqlDb } from './db';
import type { BlobStore, Deps } from './fulfill';
import { createEmailSender, type EmailEnv } from './email';
import { createPrintProvider } from './fulfillment';
import { CLAIM, SITE_URL } from '../config/site';

export interface AppEnv extends EmailEnv {
  DB: SqlDb;
  CERTS: BlobStore;
  SITE_URL?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_SHIPPING_RATE_ID?: string;
  DOWNLOAD_SIGNING_SECRET?: string;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  PRINT_PROVIDER?: string;
}

export function siteUrl(env: Partial<AppEnv>): string {
  return (env.SITE_URL || SITE_URL).replace(/\/$/, '');
}

export function signingSecret(env: Partial<AppEnv>): string {
  const s = env.DOWNLOAD_SIGNING_SECRET ?? '';
  if (s.length < 32) throw new Error('DOWNLOAD_SIGNING_SECRET must be at least 32 characters');
  return s;
}

export function makeDeps(env: AppEnv): Deps {
  return {
    db: env.DB,
    blobs: env.CERTS,
    email: createEmailSender(env),
    print: createPrintProvider(env),
    siteUrl: siteUrl(env),
    signingSecret: signingSecret(env),
    claimHolder: CLAIM.holderLegalName,
    now: () => new Date(),
  };
}
