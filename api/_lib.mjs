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

// Ask the API which models this key can use, newest flash first.
async function discoverModels(key) {
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    if (!r.ok) return [];
    const d = await r.json();
    const bare = (m) => m.name.replace(/^models\//, "");
    const bad = /image|tts|embedding|vision|thinking|audio|live|native|learnlm|gemma/i;
    const usable = (d.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && !bad.test(m.name));
    const flash = usable.filter((m) => /flash/i.test(m.name)).sort((a, b) => bare(b).localeCompare(bare(a)));
    const rest = usable.filter((m) => !/flash/i.test(m.name)).sort((a, b) => bare(b).localeCompare(bare(a)));
    return [...flash, ...rest].map(bare);
  } catch { return []; }
}

function parseGen(d, json) {
  const text = (d?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  if (!json) return text;
  try { return JSON.parse(text); }
  catch {
    const m2 = text.match(/[[{][\s\S]*[\]}]/);
    if (m2) { try { return JSON.parse(m2[0]); } catch {} }
    const e = new Error("Gemini did not return valid JSON"); e.code = "BAD_JSON"; e.raw = text; throw e;
  }
}

async function geminiImpl(prompt, { json = false, model } = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) { const e = new Error("GEMINI_API_KEY is not set"); e.code = "NO_GEMINI_KEY"; throw e; }
  const primary = model || RESOLVED_MODEL || process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const candidates = [primary, "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
  const tried = new Set();
  let discovered = false;
  let lastStatus = 0, lastBody = "";
  for (let i = 0; i < candidates.length; i++) {
    const m = candidates[i];
    if (!m || tried.has(m)) continue;
    tried.add(m);
    let r = await genCall(m, prompt, json, key);
    // same-model transient retry (overload)
    for (let t = 0; r.status === 503 && t < 1; t++) { await new Promise((s) => setTimeout(s, 900)); r = await genCall(m, prompt, json, key); }
    if (r.ok) { RESOLVED_MODEL = m; return parseGen(await r.json(), json); }
    lastStatus = r.status; lastBody = (await r.text()).slice(0, 300);
    // 404 (retired) / 503 (overloaded) / 429 (rate) → try another model; otherwise fail fast
    if (r.status === 404 || r.status === 503 || r.status === 429) {
      if (!discovered) { discovered = true; for (const x of await discoverModels(key)) if (!candidates.includes(x)) candidates.push(x); }
      continue;
    }
    const e = new Error("Gemini " + lastStatus + ": " + lastBody); e.code = "GEMINI_ERROR"; throw e;
  }
  const e = new Error("Gemini " + lastStatus + ": " + lastBody); e.code = "GEMINI_ERROR"; throw e;
}

// ---- Claude (Anthropic) ----
function coerceJSON(text) {
  try { return JSON.parse(text); } catch {}
  const m = text.match(/[[{][\s\S]*[\]}]/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  const e = new Error("LLM did not return valid JSON"); e.code = "BAD_JSON"; e.raw = text; throw e;
}
async function claudeCall(prompt, json) {
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.CLAUDE_MODEL || "claude-haiku-5-5";
  const system = json
    ? "Reply with ONLY one valid JSON value and nothing else — no prose, no markdown code fences."
    : "You are a concise, helpful assistant.";
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 2048, system, messages: [{ role: "user", content: prompt }] }),
  });
}

// Primary LLM entry: uses Claude when ANTHROPIC_API_KEY is set, else Gemini.
export async function llm(prompt, { json = false } = {}) {
  if (process.env.ANTHROPIC_API_KEY) {
    let r = await claudeCall(prompt, json);
    for (let t = 0; [429, 503, 529].includes(r.status) && t < 2; t++) { await new Promise((s) => setTimeout(s, 1000)); r = await claudeCall(prompt, json); }
    if (!r.ok) { const b = await r.text(); const e = new Error("Claude " + r.status + ": " + b.slice(0, 300)); e.code = "LLM_ERROR"; throw e; }
    const d = await r.json();
    const text = (d.content || []).map((c) => c.text || "").join("");
    if (!text) { const e = new Error("Claude returned no text"); e.code = "LLM_ERROR"; throw e; }
    return json ? coerceJSON(text) : text;
  }
  if (process.env.GEMINI_API_KEY) return geminiImpl(prompt, { json });
  const e = new Error("No LLM key set — add ANTHROPIC_API_KEY (recommended) or GEMINI_API_KEY"); e.code = "NO_LLM_KEY"; throw e;
}

// ---- Google Places API (New) ----
const PRICE_NUM = { PRICE_LEVEL_FREE: 0, PRICE_LEVEL_INEXPENSIVE: 1, PRICE_LEVEL_MODERATE: 2, PRICE_LEVEL_EXPENSIVE: 3, PRICE_LEVEL_VERY_EXPENSIVE: 4 };

export async function placesText(query, { limit = 6 } = {}) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { const e = new Error("GOOGLE_MAPS_API_KEY is not set"); e.code = "NO_MAPS_KEY"; throw e; }
  const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.priceLevel,places.currentOpeningHours.openNow,places.photos,places.googleMapsUri",
    },
    body: JSON.stringify({ textQuery: query, pageSize: Math.min(limit, 20) }),
  });
  const d = await r.json();
  if (!r.ok) { const e = new Error("Places " + (d.error?.status || r.status) + ": " + (d.error?.message || "")); e.code = "PLACES_ERROR"; throw e; }
  return (d.places || []).slice(0, limit).map((p) => ({
    id: p.id,
    name: p.displayName?.text || "",
    address: p.formattedAddress || "",
    rating: p.rating ?? null,
    userRatings: p.userRatingCount ?? 0,
    priceLevel: p.priceLevel != null ? (PRICE_NUM[p.priceLevel] ?? null) : null,
    openNow: p.currentOpeningHours?.openNow ?? null,
    photoName: p.photos?.[0]?.name || null, // e.g. "places/XXX/photos/YYY"
    mapsUrl: p.googleMapsUri || `https://www.google.com/maps/place/?q=place_id:${p.id}`,
  }));
}

export async function placeDetails(placeId) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { const e = new Error("GOOGLE_MAPS_API_KEY is not set"); e.code = "NO_MAPS_KEY"; throw e; }
  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const r = await fetch(url, {
    headers: {
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "displayName,formattedAddress,nationalPhoneNumber,websiteUri,regularOpeningHours.weekdayDescriptions,businessStatus,currentOpeningHours.openNow",
    },
  });
  const d = await r.json();
  if (!r.ok) { const e = new Error("Places details " + (d.error?.status || r.status)); e.code = "PLACES_ERROR"; throw e; }
  return {
    name: d.displayName?.text || "",
    address: d.formattedAddress || null,
    phone: d.nationalPhoneNumber || null,
    website: d.websiteUri || null,
    businessStatus: d.businessStatus || null,
    openNow: d.currentOpeningHours?.openNow ?? null,
    hours: d.regularOpeningHours?.weekdayDescriptions || [],
  };
}
