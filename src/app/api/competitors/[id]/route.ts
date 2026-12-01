import { item } from "@/lib/crud";
import { competitorSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "competitors", perm: "studio.use", schema: competitorSchema, jsonCols: ["verified", "ai_analysis"] });
