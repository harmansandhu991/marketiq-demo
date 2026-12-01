import { requireCrm } from "@/lib/agency";
import { collection } from "@/lib/crud";
import { projectSchema } from "@/lib/schemas";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
export const { GET, POST } = collection({ table: "projects", perm: "crm.manage", gate: requireCrm, schema: projectSchema, filters: ["client_id", "status"], beforeCreate: (c, d) => { if (!db.get("SELECT 1 x FROM clients WHERE id=? AND org_id=?", d.client_id as string, c.orgId)) throw new HttpError(404, "Client not found"); } });
