/** JSON Feed 1.1. `_devlog` is our extension: project, repo, number and notes. */
import type { APIContext } from 'astro';
import { getDevlogs, postUrl, stripMdx, readingMinutes, extractNotes } from '@/lib/posts';
import { SITE } from '@/site.config.mjs';

export async function GET(context: APIContext) {
  const site = context.site!.toString().replace(/\/$/, '');
  const posts = await getDevlogs();
  const items = posts
    .map((p, i) => {
      const url = `${site}${postUrl(p.id)}`;
      return {
        id: url,
        url,
        title: p.data.title,
        summary: p.data.summary,
        content_text: [p.data.hook, stripMdx(p.body)].filter(Boolean).join('\n\n'),
        date_published: p.data.date.toISOString(),
        ...(p.data.updated && { date_modified: p.data.updated.toISOString() }),
        tags: p.data.tags,
        _devlog: {
          slug: p.id,
          number: i + 1,
          subtitle: p.data.subtitle ?? null,
          project: p.data.project,
          repo: p.data.repo ?? null,
          reading_minutes: readingMinutes(p.body),
          notes: extractNotes(p.body).map((s) => ({ ...s, url: `${url}#${s.id}` })),
        },
      };
    })
    .reverse();

  const feed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: SITE.name,
    home_page_url: `${site}/`,
    feed_url: `${site}/feed.json`,
    description: SITE.description,
    language: SITE.locale,
    authors: [{ name: SITE.author.name, url: SITE.author.url }],
    items,
  };
  return new Response(JSON.stringify(feed, null, 2), { headers: { 'content-type': 'application/feed+json; charset=utf-8' } });
}
