import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, () => ({ note: "DEV MAIL LOG — no email is ever delivered by this build.", items: db.all("SELECT * FROM mail_log ORDER BY created_at DESC LIMIT 100") }));
