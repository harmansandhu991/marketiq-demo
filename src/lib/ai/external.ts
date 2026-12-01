import { env } from "../env";
import type { AIProvider, GenRequest } from "./provider";
import { SIM_KINDS } from "./simulated";

const sys = (req: GenRequest) => `You are a marketing specialist AI inside MarketIQ Studio. Brand: ${req.brand.name} (industry: ${req.brand.industry}). Description: ${req.brand.description || "n/a"}. Audience: ${req.brand.audience || "n/a"}. Voice: ${req.brand.voice || "n/a"}.
Task kind: ${req.kind}. Respond ONLY with a JSON object (no markdown) with a "title" string and clearly named fields. Never invent statistics, clients, testimonials or certifications; label assumptions. Never claim anything was published, sent or spent.`;

function parse(text: string): Record<string, unknown> {
  const m = text.match(/\{[\s\S]*\}/); if (m) { try { return JSON.parse(m[0]); } catch { /* fallthrough */ } }
  return { title: "AI response", text };
}
function openaiCompat(id: string, label: string, baseUrl: string, key: () => string, model: string): AIProvider {
  return { id, label, simulated: false, async generate(req) {
    if (!key()) throw new Error(`${label} is not configured (missing API key).`);
    const r = await fetch(`${baseUrl}/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, messages: [{ role: "system", content: sys(req) }, { role: "user", content: `${req.prompt}\nParameters: ${JSON.stringify(req.params || {})}` }], temperature: 0.7 }) });
    const j = (await r.json()) as { choices?: { message: { content: string } }[]; error?: { message: string } };
    if (!r.ok) throw new Error(j.error?.message || `${label} error ${r.status}`);
    return { output: { ...parse(j.choices?.[0]?.message?.content || ""), simulated: false, provider: id }, model };
  } };
}
export const openaiProvider = openaiCompat("openai", "OpenAI", "https://api.openai.com/v1", () => env.openaiKey, process.env.OPENAI_MODEL || "gpt-4o-mini");
export const xaiProvider = openaiCompat("xai", "xAI Grok", "https://api.x.ai/v1", () => env.xaiKey, process.env.XAI_MODEL || "grok-3-mini");
export const geminiProvider: AIProvider = { id: "gemini", label: "Google Gemini", simulated: false, async generate(req) {
  if (!env.geminiKey) throw new Error("Gemini is not configured (missing API key).");
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "x-goog-api-key": env.geminiKey, "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: `${sys(req)}\n\n${req.prompt}\nParameters: ${JSON.stringify(req.params || {})}` }] }] }) });
  const j = (await r.json()) as { candidates?: { content: { parts: { text: string }[] } }[]; error?: { message: string } };
  if (!r.ok) throw new Error(j.error?.message || `Gemini error ${r.status}`);
  return { output: { ...parse(j.candidates?.[0]?.content.parts[0]?.text || ""), simulated: false, provider: "gemini" }, model };
} };
export { SIM_KINDS };
