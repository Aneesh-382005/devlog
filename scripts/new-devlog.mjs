#!/usr/bin/env node
// Scaffold a new devlog:  npm run new -- "Notes from my thing" --project my-thing
// Creates src/content/devlogs/<slug>/index.mdx as a draft (drafts only show in `npm run dev`).
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const project = flag('project') ?? 'folio.mcp';
const slugArg = flag('slug');
const title = args.join(' ').trim();
if (!title) {
  console.error('usage: npm run new -- "Post title" [--project folio.mcp] [--slug custom-slug]');
  process.exit(1);
}
const slug = slugArg ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dir = join('src', 'content', 'devlogs', slug);
if (existsSync(dir)) { console.error(`${dir} already exists`); process.exit(1); }
mkdirSync(dir, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(dir, 'index.mdx'), `---
title: ${JSON.stringify(title)}
subtitle: one line under the title
hook: The opening line, shown larger than body text.
date: ${today}
summary: One or two sentences for the index, RSS and link previews.
project: ${project}
tags: []
draft: true
---

A paragraph or two of context.

<Note id="first-note" title="The first note">

What happened, and what I did about it. Name a term like <Term t="ttl">TTL</Term> and let the popover explain it.

<Probe label="the code" kind="code">

\`\`\`ts
// the interesting part
\`\`\`

</Probe>

End the note in plain prose.

</Note>
`);
console.log(`created ${dir}/index.mdx (draft). Run \`npm run dev\` and open /log/${slug}/`);
