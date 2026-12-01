import { route, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
import { sniff, storeFile, MAX_UPLOAD } from "@/lib/uploads";
import { audit } from "@/lib/log";
export const GET = route({ perm: "studio.use" }, (c) => ({ items: db.all("SELECT id,brand_id,kind,name,mime,size,simulated,created_at, (storage_key IS NOT NULL) AS uploaded FROM assets WHERE org_id = ? ORDER BY created_at DESC LIMIT 300", c.orgId) }));
export const POST = route({ perm: "studio.use", rate: { key: "upload", limit: 30, windowMs: 3600_000, by: "user" } }, async (c) => {
  const len = Number(c.req.headers.get("content-length") || 0);
  if (len > MAX_UPLOAD + 100_000) throw new HttpError(413, "File too large (max 8 MB).");
  let form: FormData; try { form = await c.req.formData(); } catch { throw new HttpError(400, "Expected multipart form data."); }
  const f = form.get("file"); if (!(f instanceof File)) throw new HttpError(400, "No file provided.");
  if (f.size > MAX_UPLOAD) throw new HttpError(413, "File too large (max 8 MB).");
  if (f.size === 0) throw new HttpError(400, "File is empty.");
  const buf = Buffer.from(await f.arrayBuffer());
  const t = sniff(buf); if (!t) throw new HttpError(415, "Unsupported file type. Allowed: PNG, JPEG, GIF, WebP, PDF, MP4 (checked by content, not file name).");
  const brandId = String(form.get("brand_id") || "") || null;
  if (brandId && !db.get("SELECT 1 x FROM brands WHERE id=? AND org_id=?", brandId, c.orgId)) throw new HttpError(404, "Brand not found");
  const key = storeFile(buf, t.ext); const id = uid("ast");
  const safeName = (f.name || `upload.${t.ext}`).replace(/[^\w.\- ]/g, "_").slice(0, 100);
  db.insert("assets", { id, org_id: c.orgId, brand_id: brandId, kind: t.mime.startsWith("image/") ? "image" : t.mime.startsWith("video/") ? "video" : "document", name: safeName, mime: t.mime, size: buf.length, storage_key: key, simulated: false, created_by: c.auth.user.id, created_at: now() });
  audit(c.orgId, c.auth.user.id, "asset.upload", id, { mime: t.mime, size: buf.length }, c.ip);
  return { id, name: safeName, mime: t.mime, size: buf.length };
});
