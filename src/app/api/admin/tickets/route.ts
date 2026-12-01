import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, () => ({ items: db.all("SELECT t.*, u.email, u.name FROM tickets t LEFT JOIN users u ON u.id=t.user_id ORDER BY CASE t.status WHEN 'closed' THEN 1 ELSE 0 END, t.created_at DESC LIMIT 200") }));
