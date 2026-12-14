/**
 * Build-time structural JSON diff + HTML renderer for <OutputDiff>.
 * Output is plain HTML with nested <details>, so collapsing works with no JS.
 */
export type Status = 'same' | 'add' | 'del' | 'chg';
type Kind = 'obj' | 'arr' | 'prim';

export interface DNode {
  key?: string | number;
  status: Status;
  kind: Kind;
  a?: unknown;
  b?: unknown;
  children?: DNode[];
  /** subtree contains any change */
  dirty: boolean;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const kindOf = (v: unknown): Kind => (Array.isArray(v) ? 'arr' : isObj(v) ? 'obj' : 'prim');

function whole(v: unknown, status: 'add' | 'del' | 'same', key?: string | number): DNode {
  const kind = kindOf(v);
  const side = status === 'del' ? { a: v } : status === 'add' ? { b: v } : { a: v, b: v };
  if (kind === 'obj') {
    return { key, status, kind, ...side, dirty: status !== 'same', children: Object.entries(v as object).map(([k, c]) => whole(c, status, k)) };
  }
  if (kind === 'arr') {
    return { key, status, kind, ...side, dirty: status !== 'same', children: (v as unknown[]).map((c, i) => whole(c, status, i)) };
  }
  return { key, status, kind, ...side, dirty: status !== 'same' };
}

export function diff(a: unknown, b: unknown, matchBy: string[] = ['id', 'html_url', 'url', 'number', 'full_name', 'name'], key?: string | number): DNode {
  const ka = kindOf(a), kb = kindOf(b);
  if (ka !== kb) return { key, status: 'chg', kind: 'prim', a, b, dirty: true };
  if (ka === 'obj') {
    const A = a as Record<string, unknown>, B = b as Record<string, unknown>;
    const keys = [...Object.keys(B), ...Object.keys(A).filter((k) => !(k in B))];
    const children = keys.map((k) => (k in A && k in B ? diff(A[k], B[k], matchBy, k) : k in B ? whole(B[k], 'add', k) : whole(A[k], 'del', k)));
    const dirty = children.some((c) => c.dirty);
    return { key, status: 'same', kind: 'obj', a, b, children, dirty };
  }
  if (ka === 'arr') {
    const A = a as unknown[], B = b as unknown[];
    const field = matchBy.find((f) => [...A, ...B].length > 0 && [...A, ...B].every((x) => isObj(x) && f in x));
    let children: DNode[];
    if (field) {
      const idx = new Map(A.map((x, i) => [JSON.stringify((x as Record<string, unknown>)[field]), i]));
      const used = new Set<number>();
      children = B.map((x, i) => {
        const j = idx.get(JSON.stringify((x as Record<string, unknown>)[field]));
        if (j == null) return whole(x, 'add', i);
        used.add(j);
        return diff(A[j], x, matchBy, i);
      });
      A.forEach((x, j) => { if (!used.has(j)) children.push(whole(x, 'del', j)); });
    } else {
      const n = Math.max(A.length, B.length);
      children = Array.from({ length: n }, (_, i) => (i < A.length && i < B.length ? diff(A[i], B[i], matchBy, i) : i < B.length ? whole(B[i], 'add', i) : whole(A[i], 'del', i)));
    }
    return { key, status: 'same', kind: 'arr', a, b, children, dirty: children.some((c) => c.dirty) };
  }
  const same = JSON.stringify(a) === JSON.stringify(b);
  return { key, status: same ? 'same' : 'chg', kind: 'prim', a, b, dirty: !same };
}

export function stats(n: DNode): { add: number; del: number; chg: number } {
  const s = { add: 0, del: 0, chg: 0 };
  const walk = (x: DNode) => {
    if (x.status === 'add') return void s.add++;
    if (x.status === 'del') return void s.del++;
    if (x.status === 'chg') return void s.chg++;
    x.children?.forEach(walk);
  };
  walk(n);
  return s;
}

export function bytes(v: unknown): number {
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  return new TextEncoder().encode(s ?? '').length;
}
export const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

/* ---------------- rendering ---------------- */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type Mode = 'a' | 'b' | 'diff';
export interface RenderOpts { mode: Mode; openDepth: number; maxString: number }

function prim(v: unknown, maxString: number): string {
  if (typeof v === 'string') {
    const full = JSON.stringify(v);
    if (full.length <= maxString) return `<span class="jv-s">${esc(full)}</span>`;
    const head = full.slice(0, maxString);
    return `<details class="jv-long"><summary><span class="jv-s">${esc(head)}...</span> <span class="jv-more">+${(full.length - maxString).toLocaleString('en-US')} chars</span></summary><span class="jv-s">${esc(full)}</span></details>`;
  }
  if (v === null) return '<span class="jv-null">null</span>';
  if (typeof v === 'number') return `<span class="jv-n">${v}</span>`;
  if (typeof v === 'boolean') return `<span class="jv-bool">${v}</span>`;
  return `<span>${esc(JSON.stringify(v) ?? 'undefined')}</span>`;
}

const keyHtml = (k: string | number | undefined, inArr: boolean) =>
  k === undefined || inArr ? '' : `<span class="jv-k">${esc(JSON.stringify(String(k)))}</span><span class="jv-p">: </span>`;

const visible = (n: DNode, mode: Mode) => !(mode === 'a' && n.status === 'add') && !(mode === 'b' && n.status === 'del');

function relevant(n: DNode, mode: Mode): boolean {
  if (mode === 'diff') return n.dirty;
  if (mode === 'a') return n.status === 'del' || n.status === 'chg' || Boolean(n.children?.some((c) => relevant(c, mode)));
  return n.status === 'add' || n.status === 'chg' || Boolean(n.children?.some((c) => relevant(c, mode)));
}

function renderNode(n: DNode, o: RenderOpts, depth: number, inArr: boolean, last: boolean): string {
  const comma = last ? '' : '<span class="jv-p">,</span>';
  const mark = o.mode === 'diff' || n.status !== 'same' ? ` s-${n.status}` : '';
  const val = o.mode === 'a' ? n.a : n.b ?? n.a;
  if (n.kind === 'prim') {
    let body: string;
    if (n.status === 'chg' && o.mode === 'diff') body = `<del>${prim(n.a, o.maxString)}</del> <ins>${prim(n.b, o.maxString)}</ins>`;
    else body = prim(n.status === 'del' ? n.a : val, o.maxString);
    return `<div class="jv-r${mark}">${keyHtml(n.key, inArr)}${body}${comma}</div>`;
  }
  const kids = (n.children ?? []).filter((c) => visible(c, o.mode));
  const [open, close] = n.kind === 'arr' ? ['[', ']'] : ['{', '}'];
  if (kids.length === 0) return `<div class="jv-r${mark}">${keyHtml(n.key, inArr)}<span class="jv-p">${open}${close}</span>${comma}</div>`;
  const isOpen = depth === 0 || (o.mode === 'diff' ? n.dirty : depth < o.openDepth || relevant(n, o.mode));
  const summaryCount = n.kind === 'arr' ? `${kids.length} item${kids.length === 1 ? '' : 's'}` : `${kids.length} key${kids.length === 1 ? '' : 's'}`;
  let inner = '';
  // fold long runs of unchanged siblings in diff mode
  const runs: DNode[][] = [];
  kids.forEach((c) => {
    const quiet = o.mode === 'diff' && !c.dirty;
    const lastRun = runs[runs.length - 1];
    if (quiet && lastRun && (lastRun as DNode[] & { quiet?: boolean }).quiet) lastRun.push(c);
    else { const r = [c] as DNode[] & { quiet?: boolean }; r.quiet = quiet; runs.push(r); }
  });
  let i = 0;
  for (const run of runs) {
    const quiet = (run as DNode[] & { quiet?: boolean }).quiet;
    const html = run.map((c) => renderNode(c, o, depth + 1, n.kind === 'arr', ++i === kids.length)).join('');
    inner += quiet && run.length >= 3 ? `<details class="jv-fold"><summary>... ${run.length} unchanged</summary>${html}</details>` : html;
  }
  return (
    `<details class="jv-c${mark}"${isOpen ? ' open' : ''}><summary>${keyHtml(n.key, inArr)}<span class="jv-p">${open}</span>` +
    `<span class="jv-ell"> ${summaryCount} ${close}${last ? '' : ','}</span></summary>` +
    `<div class="jv-kids">${inner}</div><div class="jv-r jv-close"><span class="jv-p">${close}</span>${comma}</div></details>`
  );
}

export function renderJson(n: DNode, o: RenderOpts): string {
  return `<div class="jv" role="tree">${renderNode(n, o, 0, false, true)}</div>`;
}

/* ---------------- text ---------------- */
function lcs<T>(a: T[], b: T[]): ['same' | 'add' | 'del', T][] {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: ['same' | 'add' | 'del', T][] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push(['same', a[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(['del', a[i++]]);
    else out.push(['add', b[j++]]);
  }
  while (i < n) out.push(['del', a[i++]]);
  while (j < m) out.push(['add', b[j++]]);
  return out;
}

export function renderText(s: string): string {
  return `<pre class="jv-text">${esc(s)}</pre>`;
}

/** Line diff, or word diff when both sides are only a few lines long. */
export function renderTextDiff(a: string, b: string): { html: string; add: number; del: number } {
  const al = a.split('\n'), bl = b.split('\n');
  const words = al.length <= 4 && bl.length <= 4;
  const tok = (s: string) => (words ? s.split(/(\s+)/) : s.split('\n'));
  const ops = lcs(tok(a), tok(b));
  if (ops.length > 4000) return { html: renderText(b), add: 0, del: 0 };
  let add = 0, del = 0;
  const html = ops
    .map(([op, t]) => {
      const text = esc(String(t)) + (words ? '' : '\n');
      if (op === 'add') { add++; return words ? `<ins>${text}</ins>` : `<span class="tl s-add">${text}</span>`; }
      if (op === 'del') { del++; return words ? `<del>${text}</del>` : `<span class="tl s-del">${text}</span>`; }
      return words ? text : `<span class="tl">${text}</span>`;
    })
    .join('');
  return { html: `<pre class="jv-text${words ? ' words' : ' lines'}">${html}</pre>`, add, del };
}
