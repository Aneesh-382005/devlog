// Site-wide settings. Plain .mjs so astro.config.mjs can import it too.

/** Every URL derives from this. Changing it also means changing the route in wrangler.jsonc. */
export const BASE_DOMAIN = 'aneeshgrover.me';
/** Public URL of the deployed devlog. Canonical URLs, RSS, JSON feed, sitemap, robots.txt. */
export const SITE_URL = `https://devlog.${BASE_DOMAIN}`;
/** The folio.mcp endpoint: live tool buttons, install buttons, snapshot script. */
export const MCP_URL = `https://mcp.${BASE_DOMAIN}/mcp`;
/** Portfolio / personal site. */
export const PORTFOLIO_URL = `https://www.${BASE_DOMAIN}/`;

export const SITE = {
  name: 'aneesh/devlog',
  shortName: 'devlog',
  description:
    'Notes from things I build.',
  author: {
    name: 'Aneesh Grover',
    github: 'Aneesh-382005',
    url: PORTFOLIO_URL,
  },
  /** Where this site's source lives. */
  sourceRepo: 'Aneesh-382005/devlog',
  locale: 'en',
};

/** The name of a file in src/styles/skins/. */
export const SKIN = {
  default: 'terminal',
};

/**
 * deepDive: the "ask for the long version" link under every note.
 * discuss: per repo, for the reply links and giscus. Turn on once Discussions and the
 * giscus app are set up (IDs from https://giscus.app). Posts pick a repo with `discuss:`.
 */
export const FEEDBACK = {
  deepDive: {
    enabled: true,
    /** 'issues' needs no setup. 'discussions' needs a category named below. */
    via: 'issues',
    repo: 'Aneesh-382005/devlog',
    label: 'deep-dive',
    discussionCategory: 'Deep dives',
  },
  discuss: {
    'Aneesh-382005/folio.mcp': {
      discussions: false,
      giscus: { enabled: false, repoId: '', category: 'General', categoryId: '' },
    },
  },
  giscus: { mapping: 'pathname', reactionsEnabled: true },
};
