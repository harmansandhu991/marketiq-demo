import { requireCrm } from "@/lib/agency";
import { item } from "@/lib/crud";
import { projectSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "projects", perm: "crm.manage", gate: requireCrm, schema: projectSchema });
