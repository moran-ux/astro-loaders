import Module from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
const AMP = String.fromCharCode(38);
const j = (o) => new Response(JSON.stringify(o), { status: 200, headers: { "content-type": "application/json" } });
const xml = (s, t) => new Response(s, { status: 200, headers: { "content-type": t } });
const atom = `<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom"><id>tag:github.com,2008:https://github.com/withastro/astro/releases</id><title>Release notes from astro</title><updated>2025-06-20T10:00:00Z</updated><link rel="alternate" href="https://github.com/withastro/astro/releases"/>
${["astro@5.10.1","astro@5.10.0","@astrojs/netlify@6.4.0","@astrojs/react@4.3.0","@astrojs/mdx@4.3.0"].map((t,i)=>`<entry><id>tag:github.com,2008:Repository/1/${t}</id><updated>2025-06-${20-i}T10:00:00Z</updated><link rel="alternate" type="text/html" href="https://github.com/withastro/astro/releases/tag/${t}"/><title>${t}</title><content type="html">${AMP}lt;h2${AMP}gt;Patch Changes${AMP}lt;/h2${AMP}gt;${AMP}lt;p${AMP}gt;Release notes for ${t}.${AMP}lt;/p${AMP}gt;</content><author><name>astrobot</name></author></entry>`).join("")}</feed>`;
const eps = ["The Fountain Pen Revival","Mini Stories: Volume 20","The Great Dismal Swamp","Curb Cuts and Ramps","Tower of Babel Signage"];
const rss = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>99% Invisible</title><link>https://99percentinvisible.org</link><description>Design is everywhere in our lives.</description>
${eps.map((t,i)=>`<item><title>${t}</title><link>https://99percentinvisible.org/episode/${i}</link><guid>ep-${i}</guid><pubDate>${new Date(Date.UTC(2025,5,18-i*7,8,0,0)).toUTCString()}</pubDate><description>Episode about ${t}.</description></item>`).join("")}</channel></rss>`;
const fields = [["Launch Name","singleLineText"],["Launch date","date"],["Status","singleLineText"],["Description","multilineText"]];
const launches = [["Artemis II","2026-04-01","Scheduled","Crewed lunar flyby mission."],["Starship Flight 10","2025-08-26","Complete","Test flight of the Starship launch system."],["Europa Clipper","2024-10-14","Complete","Mission to study Jupiter's moon Europa."]];
function mock(url) {
  const u = String(url?.url ?? url);
  if (u.includes("api.airtable.com/v0/meta/bases")) return j({ tables: [{ id: "tblLaunch1", name: "Product Launches", fields: fields.map(([name,type],i)=>({ id: "fld"+i, name, type })) }] });
  if (u.includes("api.airtable.com/v0/")) return j({ records: launches.map((l,i)=>({ id: "rec"+i, createdTime: "2025-01-01T00:00:00.000Z", fields: Object.fromEntries(fields.map(([n],k)=>[n,l[k]])) })) });
  if (u.includes("googleapis.com/youtube/v3")) { const ep = new URL(u).pathname.split("/").pop(); const kind = { search: "searchListResponse", playlistItems: "playlistItemListResponse", videos: "videoListResponse", channels: "channelListResponse" }[ep] || "listResponse"; return j({ kind: "youtube#" + kind, etag: "etag-mock", items: [], pageInfo: { totalResults: 0, resultsPerPage: 0 } }); }
  if (u.includes("bsky.")) return j({ feed: [], cursor: undefined });
  if (u.includes("github.com/withastro/astro/releases.atom")) return xml(atom, "application/atom+xml");
  if (u.includes("99percentinvisible")) return xml(rss, "application/rss+xml");
  return null;
}
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => mock(url) ?? realFetch(url, init);
const origLoad = Module._load;
Module._load = function (request, ...rest) {
  if (request === "node-fetch") {
    const f = async (url, init) => mock(url) ?? realFetch(url, init);
    f.default = f; f.Headers = Headers; f.Response = Response; f.Request = Request;
    return f;
  }
  return origLoad.call(this, request, ...rest);
};
process.argv = [process.argv[0], "astro", "dev", "--port", process.env.PORT || "4321"];
const m = await import(pathToFileURL(path.resolve("node_modules/astro/dist/cli/index.js")).href);
await m.cli(process.argv);
