#!/usr/bin/env node
// Refresh the saved tool responses that <RunTool> falls back to:
//   npm run snapshots
// Calls the live folio.mcp server (read-only tools only; never send_message)
// and writes public/snapshots/<tool>.json with the capture time.
// The args here must match the <RunTool args> used in posts.
import { writeFileSync, mkdirSync } from 'node:fs';
import { MCP_URL as URL } from '../src/site.config.mjs';

const CALLS = [
  { tool: 'get_profile', args: {} },
  { tool: 'get_recent_work', args: {} },
  { tool: 'get_repo_detail', args: { owner: 'Aneesh-382005', repo: 'folio.mcp', detail_level: 'deep' } },
];

mkdirSync('public/snapshots', { recursive: true });
for (const { tool, args } of CALLS) {
  const t0 = performance.now();
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }),
  });
  const text = await res.text();
  const ms = Math.round(performance.now() - t0);
  const frame = text.split('\n').filter((l) => l.startsWith('data:')).pop()?.slice(5).trim() ?? text;
  const msg = JSON.parse(frame);
  if (!msg.result || msg.result.isError) throw new Error(`${tool}: ${JSON.stringify(msg).slice(0, 300)}`);
  const out = { tool, args, captured_at: new Date().toISOString(), status: res.status, ms, bytes: Buffer.byteLength(text), result: msg.result };
  writeFileSync(`public/snapshots/${tool}.json`, JSON.stringify(out, null, 1) + '\n');
  console.log(`${tool}: ${res.status} ${ms} ms ${(Buffer.byteLength(text) / 1024).toFixed(1)} KB`);
}
