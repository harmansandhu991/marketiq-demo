import fs from "node:fs";
import path from "node:path";
import { env } from "./env";
import { token } from "./util";
export const MAX_UPLOAD = 8 * 1024 * 1024;
const SIGS: { mime: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { mime: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/gif", ext: "gif", test: (b) => b.subarray(0, 4).toString("latin1") === "GIF8" },
  { mime: "image/webp", ext: "webp", test: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" },
  { mime: "application/pdf", ext: "pdf", test: (b) => b.subarray(0, 5).toString("latin1") === "%PDF-" },
  { mime: "video/mp4", ext: "mp4", test: (b) => b.subarray(4, 8).toString("latin1") === "ftyp" },
];
/** Validates by magic bytes (never trusts client mime/extension). Returns detected type or null. */
export function sniff(buf: Buffer) { const s = SIGS.find((x) => x.test(buf)); return s ? { mime: s.mime, ext: s.ext } : null; }
export function storeFile(buf: Buffer, ext: string) {
  const dir = path.resolve(env.uploadDir); fs.mkdirSync(dir, { recursive: true });
  const key = `${token(18)}.${ext}`; fs.writeFileSync(path.join(dir, key), buf, { mode: 0o600 }); return key;
}
export function readFileByKey(key: string) { if (!/^[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(key)) return null; const p = path.join(path.resolve(env.uploadDir), key); return fs.existsSync(p) ? fs.readFileSync(p) : null; }
export function deleteFile(key: string) { if (!/^[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(key)) return; try { fs.unlinkSync(path.join(path.resolve(env.uploadDir), key)); } catch { /* ignore */ } }
