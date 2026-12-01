import { collection } from "@/lib/crud";
import { productSchema } from "@/lib/schemas";
export const { GET, POST } = collection({ table: "products", perm: "studio.use", schema: productSchema });
