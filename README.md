# devlog

Notes from things I build.

**Read it at [devlog.aneeshgrover.me](https://devlog.aneeshgrover.me).** You can poke at the diagrams, and the Run buttons call my actual MCP server, [folio.mcp](https://github.com/Aneesh-382005/folio.mcp).

It's made with [Astro](https://astro.build) and MDX, and lives on Cloudflare Workers.

## Run it

You'll need Node 22.22 or newer.

```sh
npm install
npm run dev                          # http://localhost:4321
npm run new -- "Title of the post"   # start a draft
npm run build                        # check types and build
npm run deploy                       # put it online
```

## Find your way around

- Posts are in `src/content/devlogs/`
- Shared components are in `src/components/mdx/`
- Hover definitions are in `src/data/glossary.ts`
- The domain and settings are in `src/site.config.mjs`

Curious why something is the way it is? It's probably in [DECISIONS.md](./DECISIONS.md).

The code is [MIT](./LICENSE).
