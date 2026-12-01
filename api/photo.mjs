// Proxies a Google Places photo so the API key is never exposed to the browser.
// GET /api/photo?ref=<photo_reference>&w=480
export default async function handler(req, res) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { res.statusCode = 503; res.end("no_maps_key"); return; }
  const url = new URL(req.url, "http://localhost");
  const ref = url.searchParams.get("ref");
  const w = Math.min(parseInt(url.searchParams.get("w")) || 480, 1200);
  if (!ref) { res.statusCode = 400; res.end("missing_ref"); return; }
  const g = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${w}&photo_reference=${encodeURIComponent(ref)}&key=${key}`;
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
