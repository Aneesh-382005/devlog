import { FEEDBACK, SITE_URL } from '@/site.config.mjs';

const enc = encodeURIComponent;

/** Pre-filled GitHub link asking for the long version of one note. */
export function deepDiveUrl(opts: { storyTitle: string; postTitle: string; path: string; anchor: string }): string | null {
  const cfg = FEEDBACK.deepDive;
  if (!cfg.enabled) return null;
  const pageUrl = `${SITE_URL}${opts.path}#${opts.anchor}`;
  const title = `Long version of \"${opts.storyTitle}\"`;
  const body =
    `I'd like the long version of "${opts.storyTitle}" (${pageUrl}).\n\n` +
    `The part I'm curious about is...\n\n` +
    `<!-- one or two lines is plenty -->\n`;
  if (cfg.via === 'discussions') {
    const category = cfg.discussionCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `https://github.com/${cfg.repo}/discussions/new?category=${enc(category)}&title=${enc(title)}&body=${enc(body)}`;
  }
  return `https://github.com/${cfg.repo}/issues/new?title=${enc(title)}&labels=${enc(cfg.label)}&body=${enc(body)}`;
}

export interface DiscussConfig {
  discussions: boolean;
  giscus: { enabled: boolean; repoId: string; category: string; categoryId: string };
}

/** Per-repo talk settings from FEEDBACK.discuss, or null if the repo isn't listed. */
export function discussConfig(repo?: string): DiscussConfig | null {
  if (!repo) return null;
  return ((FEEDBACK.discuss as Record<string, DiscussConfig>)[repo]) ?? null;
}
