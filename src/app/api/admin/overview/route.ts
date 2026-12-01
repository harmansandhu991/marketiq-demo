import { route } from "@/lib/http";
import { db } from "@/lib/db";
import { PLANS } from "@/lib/plans";
import { adminFinance } from "@/lib/admin";
export const GET = route({ auth: "super" }, () => {
  const n = (sql: string, ...p: string[]) => db.get<{ n: number }>(sql, ...p)?.n ?? 0;
  const subs = db.all<{ plan: keyof typeof PLANS; billing_interval: string; status: string; mode: string }>("SELECT plan,billing_interval,status,mode FROM subscriptions");
  const byPlan: Record<string, number> = {}; for (const s of subs) if (["active", "trialing"].includes(s.status)) byPlan[s.plan] = (byPlan[s.plan] ?? 0) + 1;
  return {
    users: n("SELECT COUNT(*) n FROM users"), orgs: n("SELECT COUNT(*) n FROM orgs WHERE kind='workspace'"), subscribers: subs.filter((s) => ["active", "trialing"].includes(s.status)).length,
    clients: n("SELECT COUNT(*) n FROM clients"), leads: n("SELECT COUNT(*) n FROM leads"), newLeads: n("SELECT COUNT(*) n FROM leads WHERE status='new'"), openTickets: n("SELECT COUNT(*) n FROM tickets WHERE status <> 'closed'"),
    byPlan, finance: adminFinance(), aiGenerations: n("SELECT COUNT(*) n FROM generations"),
    note: "MRR/revenue are computed from subscription records. While billing is SIMULATED, these figures are not real revenue.",
  };
});
