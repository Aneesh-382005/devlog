/**
 * HTML fixes for every page: external links open in a new tab, short inline
 * code never wraps, and punctuation after a hover term stays on its line.
 * (Astro 7's Markdown processor doesn't run rehype plugins.)
 */
import { defineMiddleware } from 'astro:middleware';
import { SITE_URL } from '@/site.config.mjs';

const SITE_HOST = new URL(SITE_URL).host;
const A_TAG = /<a\b[^>]*>/gi;
const SHORT_CODE = /<code(\s[^>]*)?>([^<]{1,24})<\/code>/g;
// The marker Term.astro leaves keeps a match inside one term.
const TERM_END = /(<\/button>)(<span class="term-pop"(?:(?!<!--term-end-->)[\s\S])*)<!--term-end-->([,.:;)]*)/g;

function nowrap(tag: string, attrs = '', text: string): string {
  if (/\bclass="/.test(attrs)) return tag.replace(/\bclass="/, 'class="nb ');
  return `<code class="nb"${attrs}>${text}</code>`;
}

function externalize(tag: string): string {
  const href = tag.match(/\bhref\s*=\s*"([^"]*)"/i)?.[1];
  if (!href || !/^https?:\/\//i.test(href)) return tag;
  try {
    if (new URL(href).host === SITE_HOST) return tag;
  } catch {
    return tag;
  }
  let out = tag;
  if (!/\btarget\s*=/i.test(out)) out = out.replace(/^<a\b/i, '<a target="_blank"');
  const rel = out.match(/\brel\s*=\s*"([^"]*)"/i);
  const words = new Set((rel?.[1] ?? '').split(/\s+/).filter(Boolean));
  words.add('noopener');
  words.add('noreferrer');
  const relAttr = `rel="${[...words].join(' ')}"`;
  out = rel ? out.replace(rel[0], relAttr) : out.replace(/^<a\b/i, `<a ${relAttr}`);
  return out;
}

export const onRequest = defineMiddleware(async (_ctx, next) => {
  const res = await next();
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  const html = await res.text();
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  return new Response(html.replace(A_TAG, externalize).replace(SHORT_CODE, nowrap).replace(TERM_END, '$1$3$2'), { status: res.status, statusText: res.statusText, headers });
});
