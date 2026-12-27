# How it works and why

## The setup

- It's all static. Astro turns MDX into plain HTML and Cloudflare serves it for free.
- Builds never touch the network, so they work offline and come out the same every time.
- There's an RSS feed for people and a JSON feed for programs.

## The look

- Color tells you which note you're in. The site itself is plain ink, and each note gets its own color.
- The little square pictures are real data from each note, not decoration.
- Every button is the same height, and its width comes from its label.
- Phones get their own layout for wide charts, so nothing scrolls sideways.
- If your system is set to less motion, the animations stay off.

## The writing

- Notes are short, with one problem each. They work in any order.
- Hard words get a dotted underline and a hover, so the text doesn't stop to explain them.
- If a widget already shows it, the text doesn't say it again.
- Read time only counts the words you'd actually read.

## The Run buttons

- They call the real server from your browser. If that fails, you get a saved answer with its date on it.
- You see a short summary first, because some answers are huge. The full JSON is one click away.
- `send_message` doesn't get a real button, since it sends me an actual email. The sandbox in note 04 is a copy that sends nothing.
- The sandbox copies folio.mcp's limiter by hand. Change one, change the other.
- `npm run snapshots` refreshes the saved answers.

## Good to know

- `src/lib/posts.ts` reads the `<Note>` attributes straight from the MDX, so they have to be plain strings.
- `src/middleware.ts` opens outside links in a new tab and keeps commas from wrapping onto their own line.
- The domain is set in `src/site.config.mjs` and in the route in `wrangler.jsonc`.
- Comments run on giscus, which is off by default.
