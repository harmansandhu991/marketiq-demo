import { requireCrm } from "@/lib/agency";
import { collection } from "@/lib/crud";
import { clientSchema } from "@/lib/schemas";
export const { GET, POST } = collection({ table: "clients", perm: "crm.manage", gate: requireCrm, schema: clientSchema, filters: ["status"] });
