import { requireCrm } from "@/lib/agency";
import { collection } from "@/lib/crud";
import { docSchema } from "@/lib/schemas";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
const PFX: Record<string, string> = { proposal: "PR", quote: "QT", contract: "CT", invoice: "IN", report: "RP" };
export const { GET, POST } = collection({ table: "client_docs", perm: "crm.manage", gate: requireCrm, schema: docSchema, jsonCols: ["body"], filters: ["client_id", "kind", "status"],
  beforeCreate: (c, d) => {
    if (!db.get("SELECT 1 x FROM clients WHERE id=? AND org_id=?", d.client_id as string, c.orgId)) throw new HttpError(404, "Client not found");
    const n = (db.get<{ n: number }>("SELECT COUNT(*) n FROM client_docs WHERE org_id=? AND kind=?", c.orgId, d.kind as string)?.n ?? 0) + 1;
    d.number = `${PFX[d.kind as string]}-${new Date().getUTCFullYear()}-${String(n).padStart(4, "0")}`; d.created_by = c.auth.user.id;
    const items = (d.body as { items?: { amountCents: number }[] } | undefined)?.items; if (items && d.amount_cents === undefined) d.amount_cents = items.reduce((s, i) => s + i.amountCents, 0);
  } });
