import { db } from "./db";
import { uid, now } from "./util";
import { hashPassword } from "./password";
import { startSubscription } from "./billing/service";
import { createEmailToken } from "./auth";
import { sendMail, devLinks } from "./mail";
import { env } from "./env";
import type { Role } from "./rbac";
import type { PlanId } from "./plans";

export async function createUserWithWorkspace(p: { email: string; name: string; password?: string | null; googleId?: string; verified?: boolean; workspaceName?: string; role?: Role; plan?: PlanId; demo?: boolean }) {
  const userId = uid("usr"); const orgId = uid("org");
  const ph = p.password ? await hashPassword(p.password) : null;
  db.tx(() => {
    db.insert("users", { id: userId, email: p.email.toLowerCase(), name: p.name, password_hash: ph, google_id: p.googleId ?? null, email_verified_at: p.verified ? now() : null, is_demo: !!p.demo, theme: "dark", created_at: now() });
    db.insert("orgs", { id: orgId, name: p.workspaceName || `${p.name}'s workspace`, kind: "workspace", is_demo: !!p.demo, created_at: now() });
    db.insert("memberships", { id: uid("mem"), org_id: orgId, user_id: userId, role: p.role ?? "subscriber", created_at: now() });
    startSubscription(orgId, p.plan ?? "starter", "month", "simulated", "trialing");
    db.insert("notifications", { id: uid("ntf"), user_id: userId, org_id: orgId, title: "Welcome to MarketIQ Studio", body: "Your workspace is on a simulated Starter plan (no real charge). Create your first brand to get started.", link: "/studio", created_at: now() });
  });
  return { userId, orgId };
}
export function sendVerification(userId: string, email: string, name: string) {
  const t = createEmailToken(userId, "verify", 48);
  const link = `${env.appUrl}/verify-email?token=${t}`;
  sendMail(email, "Verify your MarketIQ email", `Hi ${name},\n\nConfirm your email: ${link}\n\n(Dev mail log — not actually delivered.)`);
  return devLinks({ verify: link });
}
