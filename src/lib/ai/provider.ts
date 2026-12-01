import { env } from "../env";
export interface BrandCtx { name: string; industry: string; description?: string | null; audience?: string | null; voice?: string | null; colors?: string[] }
export interface GenRequest { kind: string; prompt: string; brand: BrandCtx; params?: Record<string, unknown> }
export interface GenResult { output: Record<string, unknown>; model: string }
export interface AIProvider {
  id: string; label: string; simulated: boolean;
  generate(req: GenRequest): Promise<GenResult>;
  /** returns SVG markup for simulated images. Real image providers are not implemented in v0.1. */
  generateImage?(req: GenRequest): Promise<{ svg: string; model: string }>;
}
export interface ProviderInfo { id: string; label: string; configured: boolean; implemented: boolean; note: string }
export function providerCatalog(): ProviderInfo[] {
  return [
    { id: "simulated", label: "Simulated (default)", configured: true, implemented: true, note: "Deterministic template engine. No external calls, no cost. Output is clearly labelled simulated." },
    { id: "openai", label: "OpenAI", configured: !!env.openaiKey, implemented: true, note: "Text via Chat Completions. Needs OPENAI_API_KEY. Untested without a key." },
    { id: "xai", label: "xAI Grok", configured: !!env.xaiKey, implemented: true, note: "Text via OpenAI-compatible API. Needs XAI_API_KEY. Untested without a key." },
    { id: "gemini", label: "Google Gemini", configured: !!env.geminiKey, implemented: true, note: "Text via generateContent REST. Needs GEMINI_API_KEY. Untested without a key." },
    { id: "runway", label: "Runway (video)", configured: !!env.runwayKey, implemented: false, note: "Not implemented in v0.1: video generation is simulated (script/storyboard only)." },
  ];
}
