import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { adminFinance } from "@/lib/admin";
import { uid, now } from "@/lib/util";
import { audit } from "@/lib/log";
export const GET = route({ auth: "super" }, () => ({
  finance: adminFinance(), expenses: db.all("SELECT * FROM expenses ORDER BY incurred_on DESC LIMIT 200"),
  invoicesByMonth: db.all("SELECT substr(created_at,1,7) month, COUNT(*) n, SUM(amount_cents) amount_cents FROM billing_invoices GROUP BY 1 ORDER BY 1 DESC LIMIT 12"),
  expensesByMonth: db.all("SELECT substr(incurred_on,1,7) month, SUM(amount_cents) amount_cents FROM expenses GROUP BY 1 ORDER BY 1 DESC LIMIT 12"),
  recentInvoices: db.all("SELECT i.*, o.name org_name FROM billing_invoices i JOIN orgs o ON o.id=i.org_id ORDER BY i.created_at DESC LIMIT 50"),
}));
export const POST = route({ auth: "super", body: z.object({ category: z.string().trim().min(1).max(60), description: z.string().trim().min(1).max(200), amount_cents: z.number().int().min(0).max(1e10), incurred_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }) }, (c) => {
  const id = uid("exp"); db.insert("expenses", { id, ...c.body, is_demo: 0, created_at: now() }); audit(null, c.auth.user.id, "admin.expense_add", id, c.body, c.ip); return { id };
});
