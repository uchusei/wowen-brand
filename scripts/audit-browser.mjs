/**
 * Serves the static export in out/ and runs every browser audit against it.
 * Usage: npm run audit:browser, or npm run audit:browser -- calendar icons to run only matching audits.
 */
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { access, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const out = resolve(process.cwd(), "out");
const parallelAudits = 4;

/** Some audits test one page and expect its address. The others visit several pages from the origin. */
const audits = {
  "applications": "",
  "code-examples": "",
  "colors": "/colors/",
  "components": "",
  "email-signature": "/email-signature/",
  "icons": "/icons/",
  "interactions": "",
  "layout": "/logotypes/",
  "navigation-components": "",
  "slogans-loading": "",
  "typography": "/typography/",
};

const contentTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

async function findFile(pathname) {
  const path = resolve(join(out, decodeURIComponent(pathname)));
  if (path !== out && !path.startsWith(`${out}${sep}`)) return null;
  for (const candidate of [path, join(path, "index.html")]) {
    const info = await stat(candidate).catch(() => null);
    if (info?.isFile()) return candidate;
  }
  return null;
}

await access(join(out, "index.html")).catch(() => {
  throw new Error("out/ is missing. Run npm run build first.");
});

const server = createServer(async (request, response) => {
  const file = await findFile(new URL(request.url, "http://localhost").pathname);
  const served = file ?? join(out, "404.html");
  response.writeHead(file ? 200 : 404, { "Content-Type": contentTypes[extname(served)] ?? "application/octet-stream" });
  createReadStream(served).pipe(response);
});
await new Promise((ready) => { server.listen(0, "127.0.0.1", ready); });
const origin = `http://127.0.0.1:${server.address().port}`;

function runAudit(name) {
  const script = fileURLToPath(new URL(`./audit-${name}.mjs`, import.meta.url));
  return new Promise((done) => {
    let output = "";
    const child = spawn(process.execPath, [script, `${origin}${audits[name]}`]);
    child.stdout.on("data", (data) => { output += data; });
    child.stderr.on("data", (data) => { output += data; });
    child.on("close", (code) => {
      console.log(`${code === 0 ? "PASS" : "FAIL"} ${name}`);
      done({ name, output, passed: code === 0 });
    });
  });
}

const filters = process.argv.slice(2);
const queue = Object.keys(audits).filter((name) => filters.length === 0 || filters.some((filter) => name.includes(filter)));
const results = [];
await Promise.all(Array.from({ length: parallelAudits }, async () => {
  while (queue.length > 0) results.push(await runAudit(queue.shift()));
}));
server.close();
server.closeAllConnections();

const failures = results.filter(({ passed }) => !passed);
for (const { name, output } of failures) console.error(`\n--- ${name} ---\n${output.trim()}`);
if (results.length === 0) throw new Error(`No audit matches ${filters.join(", ")}`);
if (failures.length > 0) process.exitCode = 1;
else console.log(`All ${results.length} browser audits passed.`);
