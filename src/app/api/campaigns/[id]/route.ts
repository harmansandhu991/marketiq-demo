import { item } from "@/lib/crud";
import { campaignSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "campaigns", perm: "studio.use", schema: campaignSchema, jsonCols: ["plan"] });
