// Preview-only: answers the demo's remote feed fetches with fixtures; any other external host fails explicitly.
const realFetch = globalThis.fetch;
const releases = [
  ["astro@5.10.1", "2025-06-20T10:00:00Z", "Patch Changes: fix content layer cache invalidation."],
  ["astro@5.10.0", "2025-06-18T09:30:00Z", "Minor Changes: experimental live content collections."],
  ["@astrojs/netlify@6.4.0", "2025-06-12T14:15:00Z", "Minor Changes: support for Astro 5.10."],
  ["@astrojs/markdown-remark@6.3.2", "2025-06-05T08:00:00Z", "Patch Changes: update shiki."],
  ["astro@5.9.0", "2025-05-30T11:45:00Z", "Minor Changes: responsive images improvements."],
  ["@astrojs/react@4.3.0", "2025-05-22T16:20:00Z", "Minor Changes: React 19 transitions."],
];
const atom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><id>tag:github.com,2008:https://github.com/withastro/astro/releases</id><title>Release notes from astro</title><updated>2025-06-20T10:00:00Z</updated>
${releases.map(([t, d, c], i) => `<entry><id>tag:github.com,2008:Repository/1/${i}</id><updated>${d}</updated><link rel="alternate" type="text/html" href="https://github.com/withastro/astro/releases/tag/${encodeURIComponent(t)}"/><title>${t}</title><content type="html">&lt;p&gt;${c}&lt;/p&gt;</content><author><name>astrobot</name></author></entry>`).join("\n")}
</feed>`;
const eps = [
  ["The Nuts and Bolts of Elevators", "2025-06-17"], ["Cobblestone Streets", "2025-06-10"],
  ["Mini Stories: Volume 17", "2025-06-03"], ["The Fire Escape", "2025-05-27"],
  ["Hotel Lobbies", "2025-05-20"], ["Orange Barrels", "2025-05-13"],
];
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel><title>99% Invisible</title><link>https://99percentinvisible.org</link><description>Design is everywhere in our lives.</description><language>en</language>
${eps.map(([t, d], i) => `<item><title>${t}</title><link>https://99percentinvisible.org/episode/ep-${i}</link><guid isPermaLink="false">99pi-${i}</guid><pubDate>${new Date(d + "T08:00:00Z").toUTCString()}</pubDate><description>An episode about ${t.toLowerCase()}.</description><itunes:duration>${20 + i}:30</itunes:duration></item>`).join("\n")}
</channel></rss>`;
const bbc = `<?xml version="1.0"?><rss version="2.0"><channel><title>BBC News - Science and Environment</title><link>https://www.bbc.co.uk/news/science_and_environment</link><description>BBC News</description>
<item><title>Rare comet visible this week</title><link>https://www.bbc.co.uk/news/articles/c1</link><guid isPermaLink="false">c1</guid><pubDate>Fri, 20 Jun 2025 08:00:00 GMT</pubDate><description>Astronomers say a comet will be visible to the naked eye.</description></item>
<item><title>Ocean temperatures hit record highs</title><link>https://www.bbc.co.uk/news/articles/c2</link><guid isPermaLink="false">c2</guid><pubDate>Thu, 19 Jun 2025 08:00:00 GMT</pubDate><description>New data shows seas warming faster than predicted.</description></item>
</channel></rss>`;
const xml = (b) => new Response(b, { status: 200, headers: { "content-type": "application/xml" } });
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? String(input), "http://localhost");
  const h = url.hostname;
  if (h === "localhost" || h === "127.0.0.1" || h === "[::1]") return realFetch(input, init);
  if (h === "github.com" && url.pathname.includes("releases.atom")) return xml(atom);
  if (h === "feeds.99percentinvisible.org") return xml(rss);
  if (h === "feeds.bbci.co.uk") return xml(bbc);
  if (h === "example.com") return xml(rss);
  throw new TypeError(`preview shim: no fixture for ${url.origin}`);
};

// Airtable fixtures (metadata via global fetch, records via the airtable SDK's node-fetch)
import { createRequire } from "node:module";
import Module from "node:module";
const tables = { tables: [{ id: "tblLaunch0001", name: "Product Launches", fields: [
  { id: "fld1", name: "Launch Name", type: "singleLineText" },
  { id: "fld2", name: "Launch date", type: "date" },
  { id: "fld3", name: "Status", type: "singleSelect", options: { choices: [{ name: "Planned" }, { name: "In progress" }, { name: "Launched" }] } },
  { id: "fld4", name: "Description", type: "multilineText" },
] }] };
const launches = [
  ["Artemis Lander Demo", "2025-03-14", "Launched", "Uncrewed lunar lander demonstration mission."],
  ["Orbital Relay Alpha", "2025-07-02", "In progress", "Communications relay satellite for deep-space links."],
  ["Mars Sample Courier", "2026-01-21", "Planned", "Cargo craft to return Mars sample canisters."],
].map(([n, d, s, desc], i) => ({ id: `rec${i}AAAAAAAAAAAA`, createdTime: "2025-01-01T00:00:00.000Z", fields: { "Launch Name": n, "Launch date": d, Status: s, Description: desc } }));
const jsonResp = (b) => new Response(JSON.stringify(b), { status: 200, headers: { "content-type": "application/json" } });
const airtableFetch = (input) => {
  const u = new URL(typeof input === "string" ? input : input.url);
  if (u.pathname.includes("/meta/bases/")) return jsonResp(tables);
  return jsonResp({ records: launches });
};
const prev = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const u = new URL(typeof input === "string" ? input : input.url ?? String(input), "http://localhost");
  if (u.hostname === "api.airtable.com") return airtableFetch(u.href);
  return prev(input, init);
};
const origLoad = Module._load;
Module._load = function (request, ...rest) {
  if (request === "node-fetch") {
    const f = (url, opts) => globalThis.fetch(String(url), opts);
    Object.assign(f, { default: f, Headers: globalThis.Headers, Request: globalThis.Request, Response: globalThis.Response });
    return f;
  }
  return origLoad.call(this, request, ...rest);
};

// YouTube / Bluesky: empty but valid answers (index page does not render them)
const prev2 = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const u = new URL(typeof input === "string" ? input : input.url ?? String(input), "http://localhost");
  if (u.hostname === "www.googleapis.com") return jsonResp({ kind: "youtube#listResponse", items: [], pageInfo: { totalResults: 0, resultsPerPage: 0 } });
  if (u.hostname === "public.api.bsky.app") return jsonResp({ feed: [] });
  return prev2(input, init);
};

// Correct YouTube envelope kinds per endpoint
const prev3 = globalThis.fetch;
const kinds = { videos: "videoListResponse", search: "searchListResponse", playlistItems: "playlistItemListResponse", channels: "channelListResponse", playlists: "playlistListResponse" };
globalThis.fetch = async (input, init) => {
  const u = new URL(typeof input === "string" ? input : input.url ?? String(input), "http://localhost");
  if (u.hostname === "www.googleapis.com") {
    const ep = u.pathname.split("/").filter(Boolean).pop();
    return jsonResp({ kind: `youtube#${kinds[ep] ?? "listResponse"}`, etag: "placeholder-etag", items: [], pageInfo: { totalResults: 0, resultsPerPage: 0 } });
  }
  return prev3(input, init);
};
