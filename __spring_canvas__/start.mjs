import { spawn } from "node:child_process";
const port = process.env.PORT || "4321";
const env = { ...process.env, YOUTUBE_API_KEY: "placeholder-youtube-key", AIRTABLE_TOKEN: "placeholder-airtable-token", AIRTABLE_BASE: "appPreviewBase0001" };
const p = spawn("./node_modules/.bin/astro", ["dev", "--port", port, "--host", "127.0.0.1"], { cwd: new URL("../demos/loaders/", import.meta.url), stdio: "inherit", env });
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => p.kill(s));
p.on("exit", (c) => process.exit(c ?? 0));
