/** Hover definitions for <Term t="key">. `kind` tool or code shows the term as code; `href` adds "read more". */
export interface GlossaryEntry {
  term: string;
  def: string;
  kind?: 'term' | 'tool' | 'code';
  href?: string;
}

export const glossary: Record<string, GlossaryEntry> = {
  "mcp-client": { term: "MCP client", def: "the part of an app, like Claude or Cursor, that connects to MCP servers and calls their tools.", href: "https://modelcontextprotocol.io/docs/learn/client-concepts" },
  "smithery": { term: "Smithery", def: "a directory where people list and find MCP servers.", href: "https://smithery.ai/" },
  "wrangler-tail": { term: "wrangler tail", def: "Cloudflare's command that streams a Worker's live logs to your terminal.", kind: "code", href: "https://developers.cloudflare.com/workers/wrangler/commands/workers/#tail" },
  "stream": { term: "stream", def: "a connection that stays open so the server can keep sending messages over it (Server-Sent Events).", href: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" },
  "405": { term: "405", def: "HTTP \"Method Not Allowed\". Here it tells the client there's no stream at this URL.", kind: "code", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/405" },
  "allow-post": { term: "Allow: POST", def: "a header that comes with a 405 and says which method does work. Here, POST.", kind: "code", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Allow" },
  "worker": { term: "Cloudflare Workers", def: "small programs that Cloudflare runs when a request comes in. There's no server to set up or keep running.", href: "https://developers.cloudflare.com/workers/" },
  "post": { term: "POST", def: "the HTTP method for sending data to a server. A GET only asks for something, like when a browser opens a page.", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/POST" },
  "200": { term: "200 OK", def: "the HTTP status for \"that worked, here's your answer\".", kind: "code", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/200" },
  "github-token": { term: "GitHub token", def: "a key the server sends with each request so GitHub knows whose it is. GitHub gives known callers a higher limit.", href: "https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api" },
  "swr": { term: "stale-while-revalidate", def: "answer right away with the saved copy, then fetch a new one for next time. Nobody waits on GitHub.", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#stale-while-revalidate" },
  "token-bucket": { term: "token bucket", def: "a way to limit how often something happens. Each message takes a token, tokens come back slowly, and an empty bucket means wait.", href: "https://en.wikipedia.org/wiki/Token_bucket" },
  "ipv6-64": { term: "IPv6 /64", def: "a block of IPv6 addresses that usually belongs to one home or one person. Counting each address on its own would let them send from a new one every time." },
  "kv": { term: "KV", def: "Cloudflare's key-value store. The server saves results there so it doesn't have to ask GitHub every time.", href: "https://developers.cloudflare.com/kv/" },
  "ttl": { term: "TTL", def: "time to live. How long a saved result counts as fresh before the server gets a new one." },
  "etag": { term: "ETag", def: "a fingerprint GitHub puts on each response. If the data changes, the ETag changes too.", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag" },
  "304": { term: "304", def: "HTTP \"Not Modified\". GitHub's way of saying nothing changed since that ETag, so it sends no body.", kind: "code", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/304" },
  "rest": { term: "REST", def: "GitHub's regular API. Each kind of data has its own URL, so getting several things means several requests.", href: "https://docs.github.com/en/rest" },
  "graphql": { term: "GraphQL", def: "GitHub's other API. You describe all the data you want in one query and get it back in one request.", href: "https://docs.github.com/en/graphql" },
  "promise-all": { term: "Promise.all", def: "JavaScript's way of starting several requests at once and waiting until they've all finished.", kind: "code", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all" },
  "cpu-time": { term: "CPU time", def: "time the Worker spends actually running code. Waiting on GitHub doesn't count. The free plan allows 10 ms per request.", href: "https://developers.cloudflare.com/workers/platform/limits/" },
  "resend": { term: "Resend", def: "an email API. The server hands it the message and it sends the email.", href: "https://resend.com/docs" },
  "html-escaped": { term: "HTML-escaped", def: "characters like < and > become plain text, so a message can't add HTML. Tags show up as plain text." },
  "cf-connecting-ip": { term: "cf-connecting-ip", def: "a header Cloudflare adds with the visitor's real IP. Clients can't set it.", kind: "code", href: "https://developers.cloudflare.com/fundamentals/reference/http-headers/" },
  "x-forwarded-for": { term: "X-Forwarded-For", def: "a header meant to list the IPs a request passed through. Anyone can write anything in it.", kind: "code" },
  "durable-object": { term: "Durable Object", def: "one small server object with its own storage. Cloudflare runs exactly one copy per name, so requests for it line up.", href: "https://developers.cloudflare.com/durable-objects/" },
  "kv-store": { term: "KV", def: "Cloudflare's key-value store. It keeps copies in many data centers, so a new write can take a while to show up everywhere.", href: "https://developers.cloudflare.com/kv/concepts/how-kv-works/" },
  "eventual-consistency": { term: "eventually consistent", def: "a write to KV doesn't show up everywhere at once. Other locations can see the old value for 60 seconds or more.", href: "https://developers.cloudflare.com/kv/concepts/how-kv-works/" },
  "content": { term: "content", def: "the list of content blocks in a tool result, usually text.", kind: "code" },
  "structured-content": { term: "structuredContent", def: "the result as structured JSON, for clients that read data.", kind: "code", href: "https://modelcontextprotocol.io/specification/2025-11-25/server/tools#structured-content" },
  "get_profile": { term: "get_profile", def: "my GitHub, portfolio, resume and LinkedIn links.", kind: "tool" },
  "get_recent_work": { term: "get_recent_work", def: "my public repos pushed in the last 12 months, plus my recent PRs.", kind: "tool" },
  "get_repo_detail": { term: "get_repo_detail", def: "one repo's details, like its README, languages and file tree.", kind: "tool" },
  "send_message": { term: "send_message", def: "emails me. Needs a name and a message; a reply-to email is optional.", kind: "tool" },
};
