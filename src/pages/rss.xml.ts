import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getDevlogs, postUrl } from '@/lib/posts';
import { SITE } from '@/site.config.mjs';

export async function GET(context: APIContext) {
  const posts = (await getDevlogs()).reverse();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.summary,
      pubDate: p.data.date,
      link: postUrl(p.id),
      categories: [p.data.project, ...p.data.tags],
    })),
    customData: `<language>en</language>`,
  });
}
