import { spawn } from "node:child_process";
import path from "node:path";
const port = process.env.PORT || "4321";
const cwd = path.resolve("demos/loaders");
const bin = path.join(cwd, "node_modules/astro/astro.js");
const child = spawn(process.execPath, [bin, "dev", "--port", port, "--host", "127.0.0.1"], { cwd, stdio: "inherit", env: { ...process.env, YOUTUBE_API_KEY: "placeholder-key", AIRTABLE_TOKEN: "placeholder-token", AIRTABLE_BASE: "appPlaceholder000", NODE_OPTIONS: "--import " + new URL("./fetch-shim.mjs", import.meta.url).href } });
child.on("exit", (c) => process.exit(c ?? 1));
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => child.kill(s));
