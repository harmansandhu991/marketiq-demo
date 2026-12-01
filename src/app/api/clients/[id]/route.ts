import { requireCrm } from "@/lib/agency";
import { item } from "@/lib/crud";
import { clientSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "clients", perm: "crm.manage", gate: requireCrm, schema: clientSchema });
