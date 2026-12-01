import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, () => ({ items: db.all("SELECT id,name,kind,is_demo FROM orgs ORDER BY kind, name") }));
