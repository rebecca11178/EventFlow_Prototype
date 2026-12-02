import { readBody, sendJSON, requireMethod, llm } from "./_lib.mjs";

// Parses a plain-language event brief (English or Chinese) into structured
// fields, and asks follow-up questions when key details are missing.
export default async function handler(req, res) {
  if (!requireMethod(req, res, "POST")) return;
  const { text, types } = await readBody(req);
  if (!text || !String(text).trim()) return sendJSON(res, 400, { error: "empty_text" });
  const typeList = Array.isArray(types) && types.length ? types : ["wedding", "birthday", "conference", "gala"];
  const today = new Date().toISOString().slice(0, 10);
  const prompt =
`You are the intake parser for an event-planning app. The brief may be in English or Chinese; understand either. Today is ${today}.
Return ONLY a JSON object of this shape:
{
  "fields": {
    "type": one of ${JSON.stringify(typeList)},
    "guests": integer (estimate if vague),
    "budget": integer total budget in US dollars (convert other currencies; if unsure use the number stated),
    "city": string or "",
    "date": "YYYY-MM-DD" or "",
    "style": short string describing look/vibe or "",
    "religion": string if a religious/cultural tradition applies (e.g. "Catholic", "Hindu", "Jewish") or "",
    "officiant": string describing who leads the ceremony (e.g. "priest", "celebrant", "none") or "",
    "cuisine": string dietary/cuisine needs or "",
    "notes": short string of other requests (may keep the user's language)
  },
  "missing": array of important field names the brief did NOT specify,
  "followups": array of up to 3 { "field": string, "question": string } — ONE short clarifying question each, written in the SAME language as the brief, ONLY for important missing details,
  "methodology": one of "waterfall","hybrid","agile","scrum" — the project-management approach that best fits this event,
  "methodologyReason": one short sentence (SAME language as the brief) saying why that approach fits.
}
Rules: For weddings and religious/cultural ceremonies, if "religion", "officiant" or "style" is not stated, add a followup for it. Keep questions short and friendly. Do not invent facts — leave unknown fields "".
Type guidance: if the brief describes building software — an app, website, web app, MVP, a product feature, or a data/AI project — pick the matching software type (e.g. "appdev", "webapp", "feature", "dataproj") rather than an event type.
Methodology guidance: a one-off event with a fixed date and well-known steps fits "waterfall"; an event with a fixed date but evolving scope fits "hybrid"; software builds and anything highly iterative or experimental fit "scrum" (or "agile"). Most single events are "waterfall" or "hybrid"; most software builds are "scrum".
Brief:
${text}`;
  try {
    const data = await llm(prompt, { json: true });
    return sendJSON(res, 200, data);
  } catch (e) {
    return sendJSON(res, ["NO_GEMINI_KEY", "NO_LLM_KEY"].includes(e.code) ? 503 : 502, { error: e.code || "llm_error", message: e.message });
  }
}
