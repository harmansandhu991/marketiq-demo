import { collection } from "@/lib/crud";
import { influencerSchema } from "@/lib/schemas";
export const { GET, POST } = collection({ table: "influencers", perm: "studio.use", schema: influencerSchema, filters: ["status", "platform"] });
