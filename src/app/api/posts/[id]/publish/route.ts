import { route, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { features } from "@/lib/settings";
// Publishing to real platforms requires official APIs (Meta Graph, LinkedIn, X, TikTok...). None are implemented in v0.1.
export const POST = route({ perm: "studio.use" }, (c) => {
  const p = db.get<{ id: string; status: string }>("SELECT * FROM posts WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!p) throw notFound();
  if (!["approved", "scheduled"].includes(p.status)) throw new HttpError(409, "Post must be approved before publishing.", "needs_approval");
  if (!features().social_publishing) throw new HttpError(501, "Publishing is not available: no official social-platform API is connected in this build (feature disabled). The post stays approved/scheduled inside MarketIQ.", "not_configured");
  throw new HttpError(501, "Social publishing connectors (Meta, LinkedIn, X, TikTok) are not implemented in v0.1.", "not_implemented");
});
