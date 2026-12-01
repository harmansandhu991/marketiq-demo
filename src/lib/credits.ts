import { db } from "./db";
import { HttpError } from "./http";
import { uid, now } from "./util";
export const CREDIT_COST = { text: 1, strategy: 5, plan: 10, image: 4, video: 8, command: 25, analysis: 3 } as const;
export type CreditKind = keyof typeof CREDIT_COST;

export function balance(orgId: string): number {
  return db.get<{ credits_balance: number }>("SELECT credits_balance FROM subscriptions WHERE org_id = ?", orgId)?.credits_balance ?? 0;
}
export function adjustCredits(orgId: string, delta: number, reason: string, ref?: string) {
  return db.tx(() => {
    const cur = balance(orgId);
    if (delta < 0 && cur + delta < 0) throw new HttpError(402, `Not enough AI credits (${cur} left, ${-delta} needed). Upgrade your plan or add credits.`, "insufficient_credits");
    const next = cur + delta;
    db.run("UPDATE subscriptions SET credits_balance = ? WHERE org_id = ?", next, orgId);
    db.insert("credit_ledger", { id: uid("cl"), org_id: orgId, delta, reason, ref: ref ?? null, balance_after: next, created_at: now() });
    return next;
  });
}
export function recordUsage(orgId: string, userId: string | null, provider: string, model: string | null, kind: string, credits: number, simulated: boolean, costCents = 0) {
  db.insert("ai_usage", { id: uid("use"), org_id: orgId, user_id: userId, provider, model, kind, credits, cost_cents: costCents, simulated, created_at: now() });
}
