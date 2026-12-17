// A tiny D1-compatible wrapper over node:sqlite, so tests run the real SQL and migrations.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { SqlDb, Stmt } from '../../src/lib/db';

const norm = (v: unknown) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);

export function createTestDb(): SqlDb & { raw: DatabaseSync } {
  const raw = new DatabaseSync(':memory:');
  const dir = join(import.meta.dirname, '../../migrations');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) raw.exec(readFileSync(join(dir, f), 'utf8'));

  const makeStmt = (sql: string, params: unknown[] = []): Stmt & { _exec(): { changes: number } } => ({
    bind: (...v: unknown[]) => makeStmt(sql, v.map(norm)),
    first: async <T>() => (raw.prepare(sql).get(...(params as any[])) as T) ?? null,
    all: async <T>() => ({ results: raw.prepare(sql).all(...(params as any[])) as T[] }),
    run: async () => ({ meta: { changes: Number(raw.prepare(sql).run(...(params as any[])).changes) } }),
    _exec: () => ({ changes: Number(raw.prepare(sql).run(...(params as any[])).changes) }),
  });

  return {
    raw,
    prepare: (sql: string) => makeStmt(sql),
    // D1 batches are transactions: all statements commit or none do.
    batch: async (stmts: Stmt[]) => {
      raw.exec('BEGIN IMMEDIATE');
      try {
        const out = stmts.map((s) => ({ meta: (s as any)._exec() }));
        raw.exec('COMMIT');
        return out;
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
