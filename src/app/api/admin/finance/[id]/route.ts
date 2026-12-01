import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const DELETE = route({ auth: "super" }, (c) => { db.run("DELETE FROM expenses WHERE id=?", c.params.id); return { ok: true }; });
