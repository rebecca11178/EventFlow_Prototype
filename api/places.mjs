import { readBody, sendJSON, requireMethod, placesText } from "./_lib.mjs";

// Live Google Places text search. Accepts {query} or {queries:[...]}.
// Returns real businesses (venues or vendor categories) with photo refs.
export default async function handler(req, res) {
  if (!requireMethod(req, res, "POST")) return;
  const { query, queries, limit } = await readBody(req);
  try {
    if (Array.isArray(queries) && queries.length) {
      const out = {};
      await Promise.all(
        queries.slice(0, 6).map(async (q) => {
          try { out[q] = await placesText(q, { limit: limit || 3 }); }
          catch (e) { out[q] = { error: e.code || "error", message: e.message }; }
        })
      );
      return sendJSON(res, 200, { results: out });
    }
    if (!query || !String(query).trim()) return sendJSON(res, 400, { error: "empty_query" });
    const results = await placesText(String(query), { limit: limit || 6 });
    return sendJSON(res, 200, { results });
  } catch (e) {
    return sendJSON(res, e.code === "NO_MAPS_KEY" ? 503 : 502, { error: e.code || "places_error", message: e.message });
  }
}
