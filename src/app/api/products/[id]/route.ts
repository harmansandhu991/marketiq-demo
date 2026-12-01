import { item } from "@/lib/crud";
import { productSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "products", perm: "studio.use", schema: productSchema });
