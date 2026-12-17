import { createTestDb } from './sqlite-d1';
import type { Deps } from '../../src/lib/fulfill';
import type { EmailMessage } from '../../src/lib/email';
import { stubPrintProvider } from '../../src/lib/fulfillment';

export const TEST_SECRET = 'test-signing-secret-0123456789abcdef-xyz';

export function makeTestDeps(opts: { now?: Date; failEmails?: number } = {}) {
  const db = createTestDb();
  const blobs = new Map<string, Uint8Array>();
  const puts: string[] = [];
  const sent: EmailMessage[] = [];
  let failures = opts.failEmails ?? 0;
  const deps: Deps = {
    db,
    blobs: {
      async put(key, value) {
        puts.push(key);
        blobs.set(key, value);
      },
      async get(key) {
        const v = blobs.get(key);
        return v ? { body: new Blob([new Uint8Array(v)]).stream(), size: v.length } : null;
      },
    },
    email: {
      async send(m) {
        if (failures > 0) {
          failures--;
          throw new Error('simulated email outage');
        }
        sent.push(m);
      },
    },
    print: stubPrintProvider,
    siteUrl: 'https://goldplots.test',
    signingSecret: TEST_SECRET,
    claimHolder: 'Example Placer Holdings Ltd.',
    now: () => opts.now ?? new Date('2026-12-16T20:00:00Z'),
  };
  return { deps, db, blobs, puts, sent };
}
