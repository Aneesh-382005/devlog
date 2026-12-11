import { createHash } from 'node:crypto';

/** Deterministic short id from content, so builds are reproducible. */
export function uid(prefix: string, ...parts: unknown[]): string {
  const h = createHash('sha1');
  for (const p of parts) h.update(typeof p === 'string' ? p : JSON.stringify(p) ?? '');
  return `${prefix}-${h.digest('hex').slice(0, 8)}`;
}
