// Preview-only: answers the demo's outbound loader requests with fixtures (no internet in the sandbox).
const realFetch = globalThis.fetch;
const releases = ["5.10.1","5.10.0","5.9.4","5.9.3","5.9.2","5.9.0","5.8.2","5.8.0"];
const atom = `<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom"><id>tag:github.com,2008:https://github.com/withastro/astro/releases</id><title>Release notes from astro</title><updated>2025-06-20T10:00:00Z</updated><link rel="alternate" href="https://github.com/withastro/astro/releases"/>${releases.map((v,i)=>`<entry><id>tag:github.com,2008:Repository/1/astro@${v}</id><updated>2025-06-${String(20-i*2).padStart(2,"0")}T10:00:00Z</updated><link rel="alternate" href="https://github.com/withastro/astro/releases/tag/astro%40${v}"/><title>astro@${v}</title><content type="html">&lt;h2&gt;Patch Changes&lt;/h2&gt;&lt;p&gt;Bug fixes and improvements in ${v}.&lt;/p&gt;</content><author><name>astrobot</name></author></entry>`).join("")}</feed>`;
const eps = ["The Shape of Sound","Cheap Old Houses","Dream Weavers","The Fight for the Beach","Lost in the Mail","Mini Stories: Volume 21","The Great Pigeon Race","Pillar of Salt"];
const rss = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel><title>99% Invisible</title><link>https://99percentinvisible.org</link><description>Design is everywhere in our lives, perhaps most importantly in the places where we've just stopped noticing.</description>${eps.map((t,i)=>`<item><title>${t}</title><guid isPermaLink="false">ep-${i}</guid><link>https://99percentinvisible.org/episode/${i}</link><description>An episode about ${t}.</description><pubDate>${new Date(Date.UTC(2025,5,20-i*3,8)).toUTCString()}</pubDate></item>`).join("")}</channel></rss>`;
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? String(input));
  const h = url.hostname;
  if (h === "github.com" && url.pathname.endsWith("releases.atom")) return new Response(atom, { headers: { "content-type": "application/atom+xml" } });
  if (h === "feeds.99percentinvisible.org") return new Response(rss, { headers: { "content-type": "application/rss+xml" } });
  if (h === "api.airtable.com" && url.pathname.includes("/meta/bases/")) return json({ tables: [{ id: "tblLaunch", name: "Product Launches", fields: [
    { name: "Launch Name", type: "singleLineText" }, { name: "Launch date", type: "date" }, { name: "Status", type: "singleLineText" }, { name: "Description", type: "multilineText" }] }] });
  if (h === "www.googleapis.com") { const p = url.pathname; const kind = p.endsWith("/search") ? "youtube#searchListResponse" : p.endsWith("/playlistItems") ? "youtube#playlistItemListResponse" : p.endsWith("/playlists") ? "youtube#playlistListResponse" : "youtube#videoListResponse"; return json({ kind, etag: "etag", pageInfo: { totalResults: 0, resultsPerPage: 0 }, items: [] }); }
  if (/(^|\.)bsky\.app$/.test(h)) return json({ feed: [] });
  if (h === "127.0.0.1" || h === "localhost") return realFetch(input, init);
  return realFetch(input, init);
};

// airtable.js uses node-fetch (CJS); wrap it for api.airtable.com record listing.
import Module from "node:module";
const origLoad = Module._load;
const launches = [
  ["Artemis II Crew Capsule","2025-09-12","Scheduled","Crewed lunar flyby mission carrying four astronauts around the Moon."],
  ["Starlink Group 12-7","2025-07-02","Launched","Batch of 24 broadband satellites delivered to low Earth orbit."],
  ["Europa Clipper Flyby","2025-08-21","In progress","Multi-flyby reconnaissance of Jupiter's icy moon Europa."],
  ["Mars Sample Return Orbiter","2026-03-05","Planned","Orbiter designed to rendezvous with sealed Martian soil samples."],
  ["Lunar Gateway Module","2026-01-18","Scheduled","Habitation and logistics outpost module for lunar orbit."],
];
Module._load = function (request, parent, isMain) {
  const mod = origLoad.apply(this, arguments);
  if (request !== "node-fetch" || mod.__springWrapped) return mod;
  const wrapped = function (url, opts) {
    const u = new URL(typeof url === "string" ? url : url.url);
    if (u.hostname === "api.airtable.com") {
      const body = JSON.stringify({ records: launches.map(([n, d, s, desc], i) => ({ id: "rec" + String(i).padStart(14, "0"), createdTime: "2025-06-01T00:00:00.000Z", fields: { "Launch Name": n, "Launch date": d, Status: s, Description: desc } })) });
      return Promise.resolve(new mod.Response(body, { status: 200, headers: { "content-type": "application/json" } }));
    }
    return mod(url, opts);
  };
  Object.assign(wrapped, mod);
  wrapped.default = wrapped;
  wrapped.__springWrapped = true;
  return wrapped;
};
