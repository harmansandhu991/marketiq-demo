import { collection } from "@/lib/crud";
import { competitorSchema } from "@/lib/schemas";
export const { GET, POST } = collection({ table: "competitors", perm: "studio.use", schema: competitorSchema, jsonCols: ["verified", "ai_analysis"] });
