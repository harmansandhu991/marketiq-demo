import { route, z } from "@/lib/http";
import { validateCoupon } from "@/lib/billing/service";
export const POST = route({ perm: "billing.manage", rate: { key: "coupon", limit: 20, windowMs: 3600_000, by: "user" }, body: z.object({ code: z.string().trim().min(1).max(40) }) }, (c) => { const k = validateCoupon(c.body.code)!; return { code: k.code, percentOff: k.percent_off }; });
