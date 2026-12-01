import { item } from "@/lib/crud";
import { influencerSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "influencers", perm: "studio.use", schema: influencerSchema });
