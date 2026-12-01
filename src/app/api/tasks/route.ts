import { collection } from "@/lib/crud";
import { taskSchema } from "@/lib/schemas";
export const { GET, POST } = collection({ table: "tasks", perm: "studio.use", schema: taskSchema, orderBy: "CASE status WHEN 'done' THEN 1 ELSE 0 END, due_date, created_at DESC", filters: ["status", "client_id"] });
