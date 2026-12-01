import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { audit } from "@/lib/log";
import { clearSessionCookie } from "@/lib/auth";
import { deleteFile } from "@/lib/uploads";
import { NextResponse } from "next/server";
// Account deletion: removes the user; workspaces they solely own are deleted with all data.
export const POST = route({ auth: "user", rate: { key: "del", limit: 5, windowMs: 3600_000, by: "user" }, body: z.object({ password: z.string().max(200), confirm: z.literal("DELETE") }) }, async (c) => {
  const u = db.get<{ password_hash: string | null; platform_role: string | null }>("SELECT password_hash, platform_role FROM users WHERE id = ?", c.auth.user.id)!;
  if (u.platform_role === "super_admin") throw new HttpError(400, "Super Admin accounts cannot be self-deleted.");
  if (!(await verifyPassword(c.body.password, u.password_hash))) throw new HttpError(400, "Password is incorrect.");
  db.tx(() => {
    for (const o of c.auth.orgs) {
      const others = db.get<{ n: number }>("SELECT COUNT(*) n FROM memberships WHERE org_id = ? AND user_id <> ?", o.id, c.auth.user.id)!.n;
      if (others === 0 && o.kind !== "agency") {
        for (const a of db.all<{ storage_key: string | null }>("SELECT storage_key FROM assets WHERE org_id = ?", o.id)) if (a.storage_key) deleteFile(a.storage_key);
        for (const t of ["brands", "products", "influencers", "campaigns", "posts", "assets", "generations", "agent_tasks", "tasks", "approvals", "competitors", "clients", "projects", "client_docs", "metrics", "billing_invoices", "credit_ledger", "ai_usage"]) db.run(`DELETE FROM ${t} WHERE org_id = ?`, o.id);
        db.run("DELETE FROM orgs WHERE id = ?", o.id);
      }
    }
    db.run("DELETE FROM notifications WHERE user_id = ?", c.auth.user.id);
    db.run("DELETE FROM users WHERE id = ?", c.auth.user.id);
  });
  audit(null, c.auth.user.id, "account.delete", c.auth.user.id, undefined, c.ip);
  const res = NextResponse.json({ ok: true }); res.headers.append("Set-Cookie", clearSessionCookie()); return res;
});
