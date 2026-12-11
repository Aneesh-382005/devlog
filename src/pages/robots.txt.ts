// robots.txt, generated so the sitemap URL follows SITE_URL in src/site.config.mjs.
import { SITE_URL } from '@/site.config.mjs';

export function GET() {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap-index.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
