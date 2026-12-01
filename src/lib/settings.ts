import { db } from "./db";
import { now } from "./util";
export const DEFAULT_FEATURES: Record<string, boolean> = {
  ai_command_centre: true, social_publishing: false, paid_ads_activation: false, competitor_intel: true,
  client_portal: true, public_registration: true, google_login: true, billing: true,
};
export function getSetting<T = string>(key: string, def: T): T {
  const r = db.get<{ value: string }>("SELECT value FROM settings WHERE key = ?", key);
  if (!r) return def;
  try { return JSON.parse(r.value) as T; } catch { return def; }
}
export function setSetting(key: string, value: unknown) {
  db.run("INSERT INTO settings(key,value,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at", key, JSON.stringify(value), now());
}
export const isDemoMode = () => getSetting<boolean>("demo_mode", true);
export const features = () => ({ ...DEFAULT_FEATURES, ...getSetting<Record<string, boolean>>("features", {}) });
