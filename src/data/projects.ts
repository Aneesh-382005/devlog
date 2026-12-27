/**
 * Projects a devlog can belong to. The key is what goes in a post's
 * `project:` frontmatter. Unknown keys still work; they just get no blurb.
 */
import { MCP_URL } from '@/site.config.mjs';

export interface Project {
  name: string;
  blurb: string;
  repo?: string;
  url?: string;
}

export const PROJECTS: Record<string, Project> = {
  'folio.mcp': {
    name: 'folio.mcp',
    blurb: 'An MCP server on one Cloudflare Worker that lets an MCP client look up what I have been building on GitHub.',
    repo: 'https://github.com/Aneesh-382005/folio.mcp',
    url: MCP_URL,
  },
};

export function projectSlug(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function projectInfo(key: string): Project {
  return PROJECTS[key] ?? { name: key, blurb: '' };
}
