import { collection } from "@/lib/crud";
import { brandSchema } from "@/lib/schemas";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { getSub } from "@/lib/billing/service";
import { PLANS } from "@/lib/plans";
import { isDemoMode } from "@/lib/settings";
export const { GET, POST } = collection({ table: "brands", perm: "studio.use", writePerm: "brands.manage", schema: brandSchema, jsonCols: ["colors", "identity"],
  beforeCreate: (c, d) => {
    const sub = getSub(c.orgId); const max = sub ? PLANS[sub.plan].brands : 1;
    if ((db.get<{ n: number }>("SELECT COUNT(*) n FROM brands WHERE org_id = ?", c.orgId)?.n ?? 0) >= max) throw new HttpError(402, `Your ${sub ? PLANS[sub.plan].name : ""} plan includes ${max} brand(s). Upgrade to add more.`, "brand_limit");
    d.is_demo = isDemoMode() && false;
  } });
