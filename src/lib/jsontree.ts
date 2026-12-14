/**
 * A collapsible JSON tree made of <details>. Closed nodes are built on first open.
 * Uses textContent only: tool output holds other people's words, so never parse it as HTML.
 */

export interface TreeOptions {
  openDepth?: number;
  maxString?: number;
  pageSize?: number;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

const isObj = (v: unknown): v is Record<string, unknown> | unknown[] => typeof v === 'object' && v !== null;

function preview(v: Record<string, unknown> | unknown[]): string {
  if (Array.isArray(v)) return v.length === 0 ? '[]' : `[ ${v.length} item${v.length === 1 ? '' : 's'} ]`;
  const keys = Object.keys(v);
  if (keys.length === 0) return '{}';
  const shown = keys.slice(0, 4).join(', ');
  return `{ ${shown}${keys.length > 4 ? `, +${keys.length - 4}` : ''} }`;
}

function leaf(v: unknown, o: Required<TreeOptions>): HTMLElement {
  if (typeof v === 'string') {
    const span = el('span', 'jt-s');
    if (v.length <= o.maxString) {
      span.textContent = JSON.stringify(v);
      return span;
    }
    const head = el('span', undefined, JSON.stringify(v.slice(0, o.maxString)).slice(0, -1) + '..."');
    const more = el('button', 'jt-more', `+${(v.length - o.maxString).toLocaleString('en-US')} chars`);
    more.type = 'button';
    more.addEventListener('click', () => {
      head.textContent = JSON.stringify(v);
      more.remove();
    });
    span.append(head, ' ', more);
    return span;
  }
  if (typeof v === 'number') return el('span', 'jt-n', String(v));
  if (typeof v === 'boolean') return el('span', 'jt-b', String(v));
  return el('span', 'jt-null', 'null');
}

function keyEl(key: string | number | null): HTMLElement | null {
  if (key === null) return null;
  return el('span', typeof key === 'number' ? 'jt-i' : 'jt-k', String(key));
}

function node(key: string | number | null, v: unknown, depth: number, o: Required<TreeOptions>): HTMLElement {
  if (!isObj(v) || (Array.isArray(v) ? v.length === 0 : Object.keys(v).length === 0)) {
    const row = el('div', 'jt-row');
    const k = keyEl(key);
    if (k) row.append(k, el('span', 'jt-p', ': '));
    row.append(isObj(v) ? el('span', 'jt-p', Array.isArray(v) ? '[]' : '{}') : leaf(v, o));
    return row;
  }
  const d = el('details', 'jt-node');
  const sum = el('summary');
  const k = keyEl(key);
  if (k) sum.append(k, el('span', 'jt-p', ': '));
  sum.append(el('span', 'jt-pre', preview(v)));
  d.append(sum);
  const kids = el('div', 'jt-kids');
  d.append(kids);
  let built = false;
  const build = () => {
    if (built) return;
    built = true;
    const entries: [string | number, unknown][] = Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v);
    let shown = 0;
    const page = () => {
      const end = Math.min(entries.length, shown + o.pageSize);
      for (; shown < end; shown++) kids.append(node(entries[shown][0], entries[shown][1], depth + 1, o));
      kids.querySelector(':scope > .jt-page')?.remove();
      if (shown < entries.length) {
        const more = el('button', 'jt-more jt-page', `show ${Math.min(o.pageSize, entries.length - shown)} more of ${entries.length - shown}`);
        more.type = 'button';
        more.addEventListener('click', page);
        kids.append(more);
      }
    };
    page();
  };
  if (depth <= o.openDepth) {
    d.open = true;
    build();
  }
  d.addEventListener('toggle', () => { if (d.open) build(); });
  return d;
}

export function renderTree(root: unknown, opts: TreeOptions = {}): HTMLElement {
  const o: Required<TreeOptions> = { openDepth: 1, maxString: 160, pageSize: 50, ...opts };
  const wrap = el('div', 'jt');
  wrap.append(node(null, root, 0, o));
  return wrap;
}

/** Open or close every node that's already built. */
export function setAll(tree: HTMLElement, open: boolean) {
  tree.querySelectorAll<HTMLDetailsElement>('details.jt-node').forEach((d, i) => {
    if (i === 0) return; // keep the root open
    d.open = open;
  });
}
