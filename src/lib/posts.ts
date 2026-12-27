import { getCollection, type CollectionEntry } from 'astro:content';

export type Devlog = CollectionEntry<'devlogs'>;

/** Published posts, oldest first. Drafts show up in `astro dev` only. */
export async function getDevlogs(): Promise<Devlog[]> {
  const all = await getCollection('devlogs', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => a.data.date.getTime() - b.data.date.getTime() || a.id.localeCompare(b.id));
}

export async function getNumberedDevlogs() {
  const posts = await getDevlogs();
  return posts.map((post, i) => ({ post, number: i + 1 })).reverse();
}

export const postUrl = (id: string) => `/log/${id}/`;

export const logNo = (n: number) => `#${String(n).padStart(3, '0')}`;

export function formatDate(d: Date, style: 'iso' | 'long' = 'iso'): string {
  if (style === 'iso') return d.toISOString().slice(0, 10);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function readingMinutes(body = ''): number {
  const words = stripMdx(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function stripMdx(body = ''): string {
  return body
    .replace(/^\s*(import|export)\s.*$/gm, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<\/?[A-Z][\w.]*(?:\s(?:[^>"'{}]|"[^"]*"|'[^']*'|\{[^{}]*\})*)?\/?>/g, '')
    .replace(/<\/?[a-z][^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export interface NoteRef {
  id: string;
  title: string;
  tech?: string;
  strip?: string;
}

/** Color class for the nth note (1-based). Matches the order notes get in global.css. */
export const hueClass = (n: number) => `hue-${((n - 1) % 6) + 1}`;

const NOTE_TAG = /<Note\b([^>]*)>/g;

export function extractNotes(body = ''): NoteRef[] {
  const out: NoteRef[] = [];
  for (const m of stripComments(body).matchAll(NOTE_TAG)) {
    const attrs = m[1];
    const get = (k: string) => attrs.match(new RegExp(`\\b${k}="([^"]*)"`))?.[1];
    const id = get('id');
    const title = get('title');
    if (id && title) out.push({ id, title, tech: get('tech'), strip: get('strip') });
  }
  return out;
}

/** Blank out MDX comments but keep string offsets the same. */
const stripComments = (body: string) => body.replace(/\{\/\*[\s\S]*?\*\/\}/g, (c) => ' '.repeat(c.length));

export interface TocItem {
  id: string;
  text: string;
  kind: 'heading' | 'note';
  n?: number;
}

/** Merge markdown h2s and notes in source order. */
export function buildToc(rawBody: string, headings: { depth: number; slug: string; text: string }[]): TocItem[] {
  const body = stripComments(rawBody);
  const h2 = headings.filter((h) => h.depth === 2);
  const marks: { pos: number; item: TocItem }[] = [];
  let hi = 0;
  for (const m of body.matchAll(/^##\s+(.+)$/gm)) {
    const h = h2[hi++];
    if (h) marks.push({ pos: m.index ?? 0, item: { id: h.slug, text: h.text, kind: 'heading' } });
  }
  let n = 0;
  for (const m of body.matchAll(NOTE_TAG)) {
    const s = extractNotes(m[0])[0];
    if (s) marks.push({ pos: m.index ?? 0, item: { id: s.id, text: s.title, kind: 'note', n: ++n } });
  }
  return marks.sort((a, b) => a.pos - b.pos).map((m) => m.item);
}
