import { requireCrm } from "@/lib/agency";
import { item } from "@/lib/crud";
import { docSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "client_docs", perm: "crm.manage", gate: requireCrm, schema: docSchema, jsonCols: ["body"] });
