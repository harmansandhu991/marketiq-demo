import { route, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
export const POST = route({ perm: "crm.manage" }, (c) => {
  const l = db.get<{ id: string; name: string; email: string; company: string | null; status: string }>("SELECT * FROM leads WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!l) throw notFound();
  if (db.get("SELECT 1 x FROM clients WHERE org_id=? AND contact_email=?", c.orgId, l.email)) throw new HttpError(409, "A client with this email already exists.");
  const id = uid("cli");
  db.tx(() => { db.insert("clients", { id, org_id: c.orgId, name: l.company || l.name, contact_name: l.name, contact_email: l.email, status: "prospect", created_at: now() }); db.run("UPDATE leads SET status='won' WHERE id=?", l.id); });
  return { clientId: id };
});
