import { db } from "./db";
export const SLOT_HOURS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
export const agencyOrgId = () => db.get<{ id: string }>("SELECT id FROM orgs WHERE kind = 'agency' ORDER BY created_at LIMIT 1")?.id ?? null;
import { HttpError, type Ctx } from "./http";
import { getSub } from "./billing/service";
import { PLANS } from "./plans";
/** Client management is available in the agency org or on the Agency plan. */
export function requireCrm(c: Ctx) {
  if (c.auth.superAdmin) return;
  const org = db.get<{ kind: string }>("SELECT kind FROM orgs WHERE id = ?", c.orgId);
  if (org?.kind === "agency") return;
  const sub = getSub(c.orgId);
  if (!sub || !PLANS[sub.plan].crm) throw new HttpError(402, "Client management is part of the Agency plan.", "plan_required");
}
