import { route } from "@/lib/http";
import { db } from "@/lib/db";
import { features } from "@/lib/settings";
import { HttpError } from "@/lib/http";
// Client approval portal: a client sees ONLY rows tied to their own client_id inside the agency org.
export const GET = route({ perm: "portal.view" }, (c) => {
  if (!features().client_portal) throw new HttpError(403, "The client portal is disabled by the administrator.");
  const cid = c.auth.clientId; if (!cid && !c.auth.superAdmin) throw new HttpError(403, "Your account is not linked to a client record.");
  const client = db.get("SELECT id,name,contact_name,industry,status FROM clients WHERE id=? AND org_id=?", cid ?? "", c.orgId);
  const approvals = db.all("SELECT * FROM approvals WHERE org_id=? AND client_id=? ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC", c.orgId, cid ?? "");
  const items = approvals.map((a) => ({ ...a, post: (a as { ref_type: string }).ref_type === "post" ? db.get("SELECT id,title,caption,hashtags,platform,scheduled_at,status,asset_id FROM posts WHERE id=? AND org_id=?", (a as { ref_id: string }).ref_id, c.orgId) : null }));
  return {
    client, approvals: items,
    projects: db.all("SELECT id,name,service,status,due_date FROM projects WHERE org_id=? AND client_id=? ORDER BY created_at DESC", c.orgId, cid ?? ""),
    docs: db.all("SELECT id,kind,number,title,amount_cents,currency,status,created_at FROM client_docs WHERE org_id=? AND client_id=? AND status <> 'draft' ORDER BY created_at DESC", c.orgId, cid ?? ""),
  };
});
