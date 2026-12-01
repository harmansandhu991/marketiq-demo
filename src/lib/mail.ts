import { db } from "./db";
import { uid, now } from "./util";
import { env } from "./env";
/** DEV MAIL LOG: no real email is ever sent. Messages are stored in mail_log and visible to Super Admins. */
export function sendMail(to: string, subject: string, body: string) {
  db.insert("mail_log", { id: uid("mail"), to_email: to, subject, body, mode: "log", created_at: now() });
  if (process.env.NODE_ENV !== "test") console.log(`[mail-log] to=${to} subject=${subject}`);
}
export const devLinks = (links: Record<string, string>) => (env.devShowMailLinks ? { devMail: links } : {});
