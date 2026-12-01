// Minimal cookie-jar HTTP client for integration tests (honours the CSRF double-submit cookie).
export const BASE = process.env.TEST_BASE_URL || "http://localhost:3199";
export class Client {
  jar = new Map<string, string>();
  constructor(public ip = "10.0.0." + Math.floor(Math.random() * 250 + 2)) {}
  private cookieHeader() { return [...this.jar].map(([k, v]) => `${k}=${v}`).join("; "); }
  private absorb(r: Response) { for (const c of r.headers.getSetCookie?.() ?? []) { const [kv] = c.split(";"); const i = kv.indexOf("="); const k = kv.slice(0, i), v = kv.slice(i + 1); if (/Max-Age=0/i.test(c) || v === "") this.jar.delete(k); else this.jar.set(k, v); } }
  async req(method: string, path: string, body?: unknown, extra: { headers?: Record<string, string>; form?: FormData; noCsrf?: boolean; raw?: boolean } = {}) {
    if (!this.jar.has("miq_csrf")) { const r0 = await fetch(BASE + "/api/health", { headers: { cookie: this.cookieHeader() } }); this.absorb(r0); }
    const headers: Record<string, string> = { cookie: this.cookieHeader(), "x-forwarded-for": this.ip };
    if (!extra.noCsrf && this.jar.get("miq_csrf")) headers["x-csrf-token"] = this.jar.get("miq_csrf")!;
    Object.assign(headers, extra.headers ?? {});
    let b: BodyInit | undefined;
    if (extra.form) b = extra.form; else if (body !== undefined) { headers["content-type"] = "application/json"; b = JSON.stringify(body); }
    const r = await fetch(BASE + path, { method, headers, body: b, redirect: "manual" });
    this.absorb(r);
    const ct = r.headers.get("content-type") || "";
    const data = extra.raw ? Buffer.from(await r.arrayBuffer()) : ct.includes("json") ? await r.json().catch(() => null) : await r.text();
    return { status: r.status, data: data as any, headers: r.headers };
  }
  get(p: string, e = {}) { return this.req("GET", p, undefined, e); }
  post(p: string, b?: unknown, e = {}) { return this.req("POST", p, b ?? {}, e); }
  patch(p: string, b: unknown, e = {}) { return this.req("PATCH", p, b, e); }
  del(p: string, e = {}) { return this.req("DELETE", p, undefined, e); }
  async login(email: string, password = process.env.DEMO_PASSWORD || "Demo!2345-demo") { const r = await this.post("/api/auth/login", { email, password }); if (r.status !== 200) throw new Error(`login failed ${email}: ${r.status} ${JSON.stringify(r.data)}`); return r; }
}
