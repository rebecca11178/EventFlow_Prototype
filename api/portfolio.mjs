import { readBody, sendJSON, requireMethod, llm } from "./_lib.mjs";

// Enterprise (CR-002): apply a plain-language instruction (EN or ZH) to the
// multi-tenant event portfolio and return the updated array.
export default async function handler(req, res) {
  if (!requireMethod(req, res, "POST")) return;
  const { portfolio, instruction } = await readBody(req);
  if (!Array.isArray(portfolio)) return sendJSON(res, 400, { error: "missing_portfolio" });
  if (!instruction || !String(instruction).trim()) return sendJSON(res, 400, { error: "empty_instruction" });
  const prompt =
`You manage an event-portfolio console. The instruction may be English or Chinese.
Current portfolio (JSON array): ${JSON.stringify(portfolio)}
Apply this instruction: "${instruction}"
Return ONLY the full updated JSON array, same shape:
[{"event":string,"tenant":string,"guests":number,"budget":number,"status":"live"|"build"|"plan","golive":string}]
Keep events not mentioned unchanged. You may update status/progress, go-live dates, budgets, or add/remove events. "status" must be one of live, build, plan.`;
  try {
    const data = await llm(prompt, { json: true });
    const arr = Array.isArray(data) ? data : data.portfolio;
    if (!Array.isArray(arr)) return sendJSON(res, 502, { error: "bad_shape" });
    const clean = arr.map((r) => ({
      event: String(r.event || "Untitled"),
      tenant: String(r.tenant || "—"),
      guests: Math.max(parseInt(r.guests) || 0, 0),
      budget: Math.max(Math.round(Number(r.budget)) || 0, 0),
      status: ["live", "build", "plan"].includes(r.status) ? r.status : "plan",
      golive: String(r.golive || ""),
    }));
    return sendJSON(res, 200, { portfolio: clean });
  } catch (e) {
    return sendJSON(res, ["NO_GEMINI_KEY", "NO_LLM_KEY"].includes(e.code) ? 503 : 502, { error: e.code || "llm_error", message: e.message });
  }
}
