import { route, notFound } from "@/lib/http";
import { db } from "@/lib/db";
import { readFileByKey, deleteFile } from "@/lib/uploads";
import { audit } from "@/lib/log";
import { NextResponse } from "next/server";
type A = { id: string; name: string; mime: string; storage_key: string | null; inline_svg: string | null };
export const GET = route({ perm: "studio.use" }, (c) => {
  const a = db.get<A>("SELECT id,name,mime,storage_key,inline_svg FROM assets WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!a) throw notFound();
  const dl = c.query.get("download") === "1";
  const headers: Record<string, string> = { "Content-Type": a.mime, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:", "Cache-Control": "private, max-age=60" };
  if (dl || a.mime === "application/pdf") headers["Content-Disposition"] = `${dl ? "attachment" : "inline"}; filename="${a.name.replace(/"/g, "")}"`;
  if (a.inline_svg) return new NextResponse(a.inline_svg, { headers });
  const buf = a.storage_key ? readFileByKey(a.storage_key) : null; if (!buf) throw notFound("File missing");
  return new NextResponse(new Uint8Array(buf), { headers });
});
export const DELETE = route({ perm: "studio.use" }, (c) => {
  const a = db.get<A>("SELECT id,name,mime,storage_key,inline_svg FROM assets WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!a) throw notFound();
  if (a.storage_key) deleteFile(a.storage_key); db.run("DELETE FROM assets WHERE id=?", a.id); audit(c.orgId, c.auth.user.id, "asset.delete", a.id, undefined, c.ip); return { ok: true };
});
