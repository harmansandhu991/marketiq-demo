import { collection } from "@/lib/crud";
import { campaignSchema } from "@/lib/schemas";
export const { GET, POST } = collection({ table: "campaigns", perm: "studio.use", schema: campaignSchema, jsonCols: ["plan"], filters: ["status", "brand_id"] });
