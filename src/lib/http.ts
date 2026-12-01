import { NextResponse } from "next/server";
import { z, ZodError, type ZodTypeAny } from "zod";
import { authFromToken, parseCookies, SESSION_COOKIE, CSRF_COOKIE, type Auth } from "./auth";
import { can, type Perm } from "./rbac";
import { rateLimit } from "./ratelimit";
import { seclog } from "./log";
import { timingSafeEqual } from "node:crypto";

export class HttpError extends Error {
  constructor(public status: number, message: string, public code = "error") { super(message); }
}
export const bad = (m: string) => new HttpError(400, m, "bad_request");
export const notFound = (m = "Not found") => new HttpError(404, m, "not_found");
export const forbidden = (m = "You do not have permission to do that") => new HttpError(403, m, "forbidden");

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  return (xf ? xf.split(",")[0].trim() : req.headers.get("x-real-ip")) || "local";
}

export interface Ctx<B = unknown> {
  req: Request; ip: string; body: B; query: URLSearchParams; params: Record<string, string>;
  auth: Auth; orgId: string; // orgId guaranteed when auth:'org'
}
interface Opts<S extends ZodTypeAny | undefined> {
  auth?: "none" | "user" | "org" | "super";
  perm?: Perm;
  csrf?: boolean;
  rate?: { key: string; limit: number; windowMs: number; by?: "ip" | "user" };
  body?: S;
}

function csrfOk(req: Request): boolean {
  const cookies = parseCookies(req.headers.get("cookie"));
  const c = cookies[CSRF_COOKIE]; const h = req.headers.get("x-csrf-token");
  if (!c || !h || c.length !== h.length) return false;
  if (!timingSafeEqual(Buffer.from(c), Buffer.from(h))) return false;
  const origin = req.headers.get("origin");
  if (origin) { try { const oh = new URL(origin).host; const hosts = [req.headers.get("host"), req.headers.get("x-forwarded-host")]; if (!hosts.includes(oh)) return false; } catch { return false; } }
  return true;
}

type Handler<S extends ZodTypeAny | undefined> = (c: Ctx<S extends ZodTypeAny ? z.infer<S> : undefined>) => Promise<unknown> | unknown;

export function route<S extends ZodTypeAny | undefined = undefined>(opts: Opts<S>, handler: Handler<S>) {
  return async (req: Request, rc: any): Promise<Response> => {
    const ip = clientIp(req);
    try {
      const method = req.method.toUpperCase();
      if (!["GET", "HEAD", "OPTIONS"].includes(method) && opts.csrf !== false && !csrfOk(req)) {
        seclog("csrf_block", "warn", { ip, detail: { path: new URL(req.url).pathname } });
        throw new HttpError(403, "CSRF check failed. Reload the page and try again.", "csrf");
      }
      const cookies = parseCookies(req.headers.get("cookie"));
      const authMode = opts.auth ?? "org";
      let auth = authMode === "none" ? authFromToken(cookies[SESSION_COOKIE]) : authFromToken(cookies[SESSION_COOKIE]);
      if (authMode !== "none" && !auth) throw new HttpError(401, "Please sign in.", "unauthenticated");
      if (authMode === "super" && !auth!.superAdmin) { seclog("authz_denied", "warn", { userId: auth!.user.id, ip, detail: { path: new URL(req.url).pathname } }); throw forbidden("Super Admin only"); }
      if (authMode === "org") {
        if (!auth!.orgId) throw new HttpError(409, "No workspace selected.", "no_org");
      }
      if (opts.perm && auth && !can(auth.role, opts.perm, auth.superAdmin)) {
        seclog("authz_denied", "warn", { userId: auth.user.id, ip, detail: { perm: opts.perm, path: new URL(req.url).pathname } });
        throw forbidden();
      }
      if (opts.rate) {
        const k = `${opts.rate.key}:${opts.rate.by === "user" && auth ? auth.user.id : ip}`;
        const retry = rateLimit(k, opts.rate.limit, opts.rate.windowMs);
        if (retry) { seclog("rate_limited", "warn", { ip, userId: auth?.user.id, detail: { key: opts.rate.key } }); const r = NextResponse.json({ error: "Too many requests. Please slow down.", code: "rate_limited" }, { status: 429 }); r.headers.set("Retry-After", String(retry)); return r; }
      }
      let body: unknown = undefined;
      if (opts.body) {
        const text = await req.text();
        if (text.length > 1_000_000) throw new HttpError(413, "Request too large", "too_large");
        let json: unknown; try { json = text ? JSON.parse(text) : {}; } catch { throw bad("Body must be valid JSON"); }
        body = (opts.body as ZodTypeAny).parse(json);
      }
      const params = rc?.params ? await rc.params : {};
      const out = await (handler as (c: Ctx<unknown>) => unknown)({ req, ip, body, query: new URL(req.url).searchParams, params, auth: auth as Auth, orgId: (auth?.orgId ?? "") });
      if (out instanceof Response) return out;
      return NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof ZodError) return NextResponse.json({ error: e.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "), code: "validation" }, { status: 400 });
      if (e instanceof HttpError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
      console.error("[api-error]", req.method, new URL(req.url).pathname, e);
      return NextResponse.json({ error: "Internal server error", code: "internal" }, { status: 500 });
    }
  };
}
export { z };
