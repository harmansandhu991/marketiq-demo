import { item } from "@/lib/crud";
import { taskSchema } from "@/lib/schemas";
export const { GET, PATCH, DELETE } = item({ table: "tasks", perm: "studio.use", schema: taskSchema });
