import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { writeFileSync, existsSync } from "node:fs";
import path from "node:path";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const demo = path.join(root, "demos", "loaders");
const port = process.env.PORT || "4321";
const envFile = path.join(demo, ".env");
if (!existsSync(envFile)) {
  writeFileSync(envFile, "YOUTUBE_API_KEY=placeholder-key\nAIRTABLE_BASE=appPlaceholder000\nAIRTABLE_TOKEN=placeholder-token\n");
}
const astro = path.join(demo, "node_modules", "astro", "astro.js");
const child = spawn(process.execPath, [astro, "dev", "--port", port, "--host", "127.0.0.1"], { cwd: demo, stdio: "inherit", env: process.env });
child.on("exit", (code) => process.exit(code ?? 0));
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => child.kill(s));
