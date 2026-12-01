"use client";
export class ApiError extends Error { constructor(public status: number, message: string, public code?: string) { super(message); } }
function csrf() { const m = document.cookie.match(/(?:^|; )miq_csrf=([^;]+)/); return m ? decodeURIComponent(m[1]) : ""; }
export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const method = opts.method ?? (opts.body || opts.form ? "POST" : "GET");
  const headers: Record<string, string> = { "x-csrf-token": csrf() };
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form; else if (opts.body !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(opts.body); }
  const r = await fetch(path, { method, headers, body, credentials: "same-origin" });
  const ct = r.headers.get("content-type") || "";
  const data = ct.includes("json") ? await r.json() : await r.text();
  if (!r.ok) throw new ApiError(r.status, (data && data.error) || `Request failed (${r.status})`, data?.code);
  return data as T;
}
export const fmtMoney = (c: number | null | undefined, cur = "CAD") => c == null ? "—" : new Intl.NumberFormat("en-CA", { style: "currency", currency: cur, maximumFractionDigits: c % 100 === 0 ? 0 : 2 }).format(c / 100);
export const fmtNum = (n: number | null | undefined) => n == null ? "—" : new Intl.NumberFormat("en-CA").format(n);
export const fmtDate = (s?: string | null) => s ? new Date(s).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" }) : "—";
export const fmtDateTime = (s?: string | null) => s ? new Date(s).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }) : "—";
export function download(name: string, text: string, mime = "text/plain") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.click(); URL.revokeObjectURL(a.href); }
