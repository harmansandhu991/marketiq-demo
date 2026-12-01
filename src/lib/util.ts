import { randomBytes, createHash, randomUUID } from "node:crypto";
export const uid = (prefix = "") => (prefix ? prefix + "_" : "") + randomUUID().replace(/-/g, "").slice(0, 20);
export const now = () => new Date().toISOString();
export const token = (n = 32) => randomBytes(n).toString("base64url");
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const addDays = (d: Date | string, n: number) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };
export const cents = (n: number) => Math.round(n * 100);
export const money = (c: number, cur = "CAD") => new Intl.NumberFormat("en-CA", { style: "currency", currency: cur }).format(c / 100);
export function hash32(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed: string) { let a = hash32(seed) || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function pick<T>(r: () => number, arr: T[]): T { return arr[Math.floor(r() * arr.length)]; }
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
