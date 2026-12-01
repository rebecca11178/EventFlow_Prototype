import { readBody, sendJSON, requireMethod, placeDetails } from "./_lib.mjs";

// Real venue details for the "check availability" step: opening hours,
// business status, phone and website so the planner can confirm a date.
// NOTE: public APIs do NOT expose real-time booking availability, so this
// returns the venue's hours/status and contact channels to confirm with.
export default async function handler(req, res) {
  if (!requireMethod(req, res, "POST")) return;
  const { placeId } = await readBody(req);
  if (!placeId) return sendJSON(res, 400, { error: "missing_placeId" });
  try {
    const d = await placeDetails(String(placeId));
    return sendJSON(res, 200, d);
  } catch (e) {
    return sendJSON(res, e.code === "NO_MAPS_KEY" ? 503 : 502, { error: e.code || "places_error", message: e.message });
  }
}
