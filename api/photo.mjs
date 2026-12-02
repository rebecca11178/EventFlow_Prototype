// Proxies a Google Places (New) photo so the API key is never exposed to the
// browser. GET /api/photo?ref=<photo resource name>&w=560
// ref looks like "places/XXXXX/photos/YYYYY".
export default async function handler(req, res) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { res.statusCode = 503; res.end("no_maps_key"); return; }
  const url = new URL(req.url, "http://localhost");
  const ref = url.searchParams.get("ref");
  const w = Math.min(parseInt(url.searchParams.get("w")) || 560, 1600);
  if (!ref || !ref.includes("/photos/")) { res.statusCode = 400; res.end("missing_ref"); return; }
  const g = `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=${w}&key=${key}`;
  try {
    const r = await fetch(g, { redirect: "follow" });
    if (!r.ok) { res.statusCode = 502; res.end("photo_error"); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    res.statusCode = 200;
    res.setHeader("content-type", r.headers.get("content-type") || "image/jpeg");
    res.setHeader("cache-control", "public, max-age=86400");
    res.end(buf);
  } catch {
    res.statusCode = 502; res.end("photo_error");
  }
}
