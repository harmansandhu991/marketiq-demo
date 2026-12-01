import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, (c) => {
  const q = (c.query.get("q") || "").trim().toLowerCase();
  const rows = db.all(`SELECT u.id,u.email,u.name,u.platform_role,u.email_verified_at,u.disabled,u.is_demo,u.created_at,u.last_login_at,
    (SELECT GROUP_CONCAT(o.name || ' (' || m.role || ')', '; ') FROM memberships m JOIN orgs o ON o.id=m.org_id WHERE m.user_id=u.id) AS memberships
    FROM users u ${q ? "WHERE lower(u.email) LIKE ? OR lower(u.name) LIKE ?" : ""} ORDER BY u.created_at DESC LIMIT 300`, ...(q ? [`%${q}%`, `%${q}%`] : []));
  return { items: rows };
});
