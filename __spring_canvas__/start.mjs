import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
for (const f of ["demos/loaders/.astro/data-store.json", "demos/loaders/node_modules/.astro/data-store.json"]) rmSync(f, { force: true });
const port = process.env.PORT || "4321";
const env = { ...process.env, YOUTUBE_API_KEY: "placeholder-youtube-key", AIRTABLE_TOKEN: "placeholder-airtable-token", AIRTABLE_BASE: "appPlaceholder000" };
const p = spawn(process.execPath, ["node_modules/astro/astro.js", "dev", "--port", port, "--host", "127.0.0.1"], { cwd: "demos/loaders", stdio: "inherit", env });
p.on("exit", (c) => process.exit(c ?? 0));
for (const s of ["SIGTERM","SIGINT"]) process.on(s, () => p.kill(s));
