import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, (c) => {
  const type = c.query.get("type") === "security" ? "security_logs" : "audit_logs";
  const level = c.query.get("level");
  return { items: db.all(`SELECT * FROM ${type} ${type === "security_logs" && level ? "WHERE level = ?" : ""} ORDER BY created_at DESC LIMIT 300`, ...(type === "security_logs" && level ? [level] : [])) };
});
