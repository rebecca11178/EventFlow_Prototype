// Shared helpers for EventFlow AI serverless functions.
// Files starting with "_" are NOT treated as routes by Vercel.
// API keys are read ONLY from environment variables — never hard-code them.

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body; // Vercel may pre-parse
  const raw = await new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => (d += c));
    req.on("end", () => resolve(d));
    req.on("error", () => resolve(""));
  });
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export function sendJSON(res, status, obj) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(obj));
}

export function requireMethod(req, res, method) {
  if (req.method !== method) { sendJSON(res, 405, { error: "method_not_allowed" }); return false; }
  return true;
}

// ---- Gemini ----
let RESOLVED_MODEL = null; // cached per warm function instance

async function genCall(model, prompt, json, key) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: json ? { response_mime_type: "application/json" } : {},
  };
  return fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

// Ask the API which models this key can actually use, and pick a current flash model.
async function discoverModel(key) {
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    if (!r.ok) return null;
    const d = await r.json();
    const usable = (d.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"));
    const bare = (m) => m.name.replace(/^models\//, "");
    const bad = /image|tts|embedding|vision|thinking|audio|live|native/i;
    const flash = usable.filter((m) => /flash/i.test(m.name) && !bad.test(m.name));
    const pick = flash.sort((a, b) => bare(b).localeCompare(bare(a)))[0] || usable.find((m) => !bad.test(m.name));
    return pick ? bare(pick) : null;
  } catch { return null; }
}

export async function gemini(prompt, { json = false, model } = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) { const e = new Error("GEMINI_API_KEY is not set"); e.code = "NO_GEMINI_KEY"; throw e; }
  let m = model || RESOLVED_MODEL || process.env.GEMINI_MODEL || "gemini-3.8-flash";
  let r = await genCall(m, prompt, json, key);
  if (r.status === 404) {
    // model name retired — discover a working one and retry once
    const found = await discoverModel(key);
    if (found && found !== m) { RESOLVED_MODEL = found; m = found; r = await genCall(m, prompt, json, key); }
  }
  if (!r.ok) { const t = await r.text(); const e = new Error("Gemini " + r.status + ": " + t.slice(0, 300)); e.code = "GEMINI_ERROR"; throw e; }
  const d = await r.json();
  const text = (d?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  if (!json) return text;
  try { return JSON.parse(text); }
  catch {
    const m2 = text.match(/[[{][\s\S]*[\]}]/);
    if (m2) { try { return JSON.parse(m2[0]); } catch {} }
    const e = new Error("Gemini did not return valid JSON"); e.code = "BAD_JSON"; e.raw = text; throw e;
  }
}

// ---- Google Places (legacy Text Search + Details + Photo) ----
export async function placesText(query, { limit = 6 } = {}) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { const e = new Error("GOOGLE_MAPS_API_KEY is not set"); e.code = "NO_MAPS_KEY"; throw e; }
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${key}`;
  const r = await fetch(url);
  const d = await r.json();
  if (d.status && !["OK", "ZERO_RESULTS"].includes(d.status)) {
    const e = new Error("Places " + d.status + ": " + (d.error_message || "")); e.code = "PLACES_ERROR"; throw e;
  }
  return (d.results || []).slice(0, limit).map((p) => ({
    id: p.place_id,
    name: p.name,
    address: p.formatted_address,
    rating: p.rating ?? null,
    userRatings: p.user_ratings_total ?? 0,
    priceLevel: p.price_level ?? null,
    openNow: p.opening_hours?.open_now ?? null,
    photoRef: p.photos?.[0]?.photo_reference || null,
    mapsUrl: `https://www.google.com/maps/place/?q=place_id:${p.place_id}`,
  }));
}

export async function placeDetails(placeId) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { const e = new Error("GOOGLE_MAPS_API_KEY is not set"); e.code = "NO_MAPS_KEY"; throw e; }
  const fields = "name,formatted_phone_number,website,opening_hours,business_status,formatted_address";
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=${fields}&key=${key}`;
  const r = await fetch(url);
  const d = await r.json();
  if (d.status !== "OK") { const e = new Error("Places details " + d.status); e.code = "PLACES_ERROR"; throw e; }
  const x = d.result || {};
  return {
    name: x.name,
    address: x.formatted_address || null,
    phone: x.formatted_phone_number || null,
    website: x.website || null,
    businessStatus: x.business_status || null,
    openNow: x.opening_hours?.open_now ?? null,
    hours: x.opening_hours?.weekday_text || [],
  };
}
