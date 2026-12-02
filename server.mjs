// Minimal zero-dependency dev server so you can run the whole app locally
// with just `node server.mjs` (no Vercel CLI needed). On Vercel, the files in
// /api are deployed as serverless functions and this file is ignored.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env.local / .env into process.env (simple parser, no deps).
for (const f of [".env.local", ".env"]) {
  const p = path.join(__dirname, f);
  if (existsSync(p)) {
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".json": "application/json" };
const API = path.join(__dirname, "api");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/api/")) {
    const name = url.pathname.slice(5).replace(/[^a-z0-9-]/gi, "");
    const file = path.join(API, name + ".mjs");
    if (!existsSync(file)) { res.statusCode = 404; res.end("not_found"); return; }
    try {
      const mod = await import("file://" + file);
      await mod.default(req, res);
    } catch (e) {
      res.statusCode = 500;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ error: "handler_crash", message: String(e && e.message || e) }));
    }
    return;
  }
  // static files from /public
  let p = url.pathname === "/" ? "/index.html" : url.pathname;
  const file = path.join(__dirname, "public", path.normalize(p).replace(/^(\.\.[/\\])+/, ""));
  try {
    const data = await readFile(file);
    res.setHeader("content-type", MIME[path.extname(file)] || "application/octet-stream");
    res.setHeader("cache-control", "no-store");
    res.end(data);
  } catch {
    res.statusCode = 404; res.end("not_found");
  }
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`EventFlow AI running at http://localhost:${port}`);
  if (!process.env.GEMINI_API_KEY) console.log("  ⚠ GEMINI_API_KEY not set — AI intake/portfolio will return a clear error.");
  if (!process.env.GOOGLE_MAPS_API_KEY) console.log("  ⚠ GOOGLE_MAPS_API_KEY not set — live venues/vendors will return a clear error.");
});
