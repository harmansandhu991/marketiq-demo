import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "org" }, (c) => {
  const a = c.auth; const clientOnly = a.role === "client" && !a.superAdmin;
  if (clientOnly) return { items: db.all("SELECT * FROM approvals WHERE org_id = ? AND client_id = ? ORDER BY created_at DESC LIMIT 200", c.orgId, a.clientId ?? "none") };
  if (!(a.superAdmin || ["agency_manager", "agency_employee", "business_owner", "subscriber", "brand_manager"].includes(a.role || ""))) return { items: [] };
  return { items: db.all("SELECT * FROM approvals WHERE org_id = ? ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 200", c.orgId) };
});
