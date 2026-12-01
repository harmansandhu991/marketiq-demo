import { route, z, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
// Clients can accept/reject proposals, quotes and contracts addressed to them. Nothing is charged.
export const POST = route({ perm: "portal.view", body: z.object({ decision: z.enum(["accepted", "rejected"]) }) }, (c) => {
  const d = db.get<{ id: string; kind: string; status: string }>("SELECT * FROM client_docs WHERE id=? AND org_id=? AND client_id=? AND status <> 'draft'", c.params.id, c.orgId, c.auth.clientId ?? "none"); if (!d) throw notFound();
  if (!["proposal", "quote", "contract"].includes(d.kind)) throw new HttpError(400, "Only proposals, quotes and contracts can be accepted.");
  if (d.status !== "sent") throw new HttpError(409, `Already ${d.status}.`);
  db.run("UPDATE client_docs SET status=? WHERE id=?", c.body.decision, d.id); audit(c.orgId, c.auth.user.id, `doc.${c.body.decision}`, d.id, undefined, c.ip); return { ok: true };
});
