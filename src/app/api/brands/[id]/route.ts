import { item } from "@/lib/crud";
import { brandSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "brands", perm: "studio.use", writePerm: "brands.manage", schema: brandSchema, jsonCols: ["colors", "identity"] });
