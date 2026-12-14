/**
 * Calls folio.mcp from the browser for <RunTool>, with a saved response as the fallback.
 * The server is stateless, so one JSON-RPC POST is a whole tool call.
 * Snapshots come from `npm run snapshots`.
 */

import { MCP_URL } from '@/site.config.mjs';

export { MCP_URL };
const TIMEOUT_MS = 10_000;

export interface ToolResult {
  content?: { type: string; text?: string }[];
  structuredContent?: Record<string, any>;
  isError?: boolean;
}

export interface RunOutcome {
  source: 'live' | 'snapshot';
  tool: string;
  result: ToolResult;
  status: number;
  ms: number;
  bytes: number;
  at: string;
  reason?: string;
}

/** Pull the JSON-RPC message out of a Streamable HTTP response body. */
export function parseMcpBody(text: string): any {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) return JSON.parse(trimmed);
  // SSE: events are separated by a blank line; data lines in one event are joined by \n.
  let last: any;
  for (const ev of trimmed.split(/\r?\n\r?\n/)) {
    const data = ev
      .split(/\r?\n/)
      .filter((l) => l.startsWith('data:'))
      .map((l) => l.slice(5).replace(/^ /, ''))
      .join('\n');
    if (!data) continue;
    const msg = JSON.parse(data);
    if (msg && ('result' in msg || 'error' in msg)) return msg;
    last = msg;
  }
  if (last) return last;
  throw new Error('no data frame in the response');
}

export class HttpError extends Error {
  constructor(public status: number) {
    super(`HTTP ${status}`);
  }
}

export async function callTool(tool: string, args: Record<string, unknown>): Promise<Omit<RunOutcome, 'source'>> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const t0 = performance.now();
  try {
    const res = await fetch(MCP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }),
      signal: ctrl.signal,
    });
    const text = await res.text();
    const ms = Math.round(performance.now() - t0);
    if (!res.ok) throw new HttpError(res.status);
    const msg = parseMcpBody(text);
    if (msg.error) throw new Error(msg.error.message ?? 'JSON-RPC error');
    if (!msg.result || msg.result.isError) throw new Error('the tool returned an error');
    return { tool, result: msg.result, status: res.status, ms, bytes: new TextEncoder().encode(text).length, at: new Date().toISOString() };
  } finally {
    clearTimeout(timer);
  }
}

/** Plain-words reason for a failed live call. */
export function explain(err: unknown): string {
  if (err instanceof HttpError) return `The server answered ${err.status}, so this is a saved response.`;
  if (err instanceof DOMException && err.name === 'AbortError') return 'The server took more than 10 seconds, so this is a saved response.';
  // fetch() gives no detail for CORS or network failures, on purpose.
  if (err instanceof TypeError) return 'Your browser couldn\'t reach the server from this page. It only takes browser calls from its own site for now, so this is a saved response.';
  return 'The live call didn\'t work, so this is a saved response.';
}

export async function loadSnapshot(path: string, reason: string): Promise<RunOutcome> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`snapshot ${path}: HTTP ${res.status}`);
  const s = await res.json();
  return { source: 'snapshot', tool: s.tool, result: s.result, status: s.status, ms: s.ms, bytes: s.bytes, at: s.captured_at, reason };
}

/** One live call per tool+args per page load; later clicks reuse it. */
const sessionCache = new Map<string, Promise<RunOutcome>>();

export function run(tool: string, args: Record<string, unknown>, snapshotPath: string): Promise<RunOutcome> {
  const key = `${tool} ${JSON.stringify(args)}`;
  let p = sessionCache.get(key);
  if (!p) {
    p = callTool(tool, args).then(
      (r): RunOutcome => ({ ...r, source: 'live' }),
      (err) => loadSnapshot(snapshotPath, explain(err)),
    );
    sessionCache.set(key, p);
    // Only live results stay cached: a retry after a fallback tries the server again.
    p.then(
      (r) => { if (r.source === 'snapshot') sessionCache.delete(key); },
      () => sessionCache.delete(key),
    );
  }
  return p;
}

export const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);
