"use client";
import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

export interface Me { user: { id: string; email: string; name: string; theme: string; verified: boolean; isDemo: boolean }; superAdmin: boolean; role: string | null; roleLabel: string | null; perms: string[]; clientId: string | null; orgs: { id: string; name: string; kind: string; role: string; isDemo: boolean }[]; activeOrg: { id: string; name: string; kind: string; is_demo?: number } | null; crm: boolean; subscription: { plan: string; planName: string; status: string; mode: string; credits: number; creditsMax: number; periodEnd: string | null; cancelAtPeriodEnd: boolean; pendingPlan: string | null } | null; demoMode: boolean; features: Record<string, boolean>; billingMode: string; unread: number; announcements: { id: string; title: string; body: string }[] }
export interface Brand { id: string; name: string; industry: string; description: string | null; audience: string | null; voice: string | null; website: string | null; colors: string[] | null; identity: unknown; is_demo: number }
interface Ctx { me: Me | null; brands: Brand[]; brandId: string | null; setBrandId: (id: string | null) => void; brand: Brand | null; reloadMe: () => void; reloadBrands: () => void; can: (p: string) => boolean; loading: boolean }
const C = createContext<Ctx>({ me: null, brands: [], brandId: null, setBrandId: () => {}, brand: null, reloadMe: () => {}, reloadBrands: () => {}, can: () => false, loading: true });
export const useStudio = () => useContext(C);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null); const [brands, setBrands] = useState<Brand[]>([]); const [brandId, setB] = useState<string | null>(null); const [loading, setLoading] = useState(true);
  const reloadMe = useCallback(() => { fetch("/api/me").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((m: Me) => { setMe(m); if (m.user.theme) { /* theme already applied client-side */ } }).catch((s) => { if (s === 401) window.location.href = "/studio-login"; }).finally(() => setLoading(false)); }, []);
  const reloadBrands = useCallback(() => { fetch("/api/brands").then((r) => (r.ok ? r.json() : { items: [] })).then((j) => setBrands(j.items ?? [])); }, []);
  useEffect(reloadMe, [reloadMe]);
  useEffect(() => { if (me?.activeOrg) reloadBrands(); }, [me?.activeOrg?.id, reloadBrands]);
  useEffect(() => { const saved = localStorage.getItem("miq-brand"); if (brands.length) setB(brands.some((b) => b.id === saved) ? saved : brands[0].id); else setB(null); }, [brands]);
  const setBrandId = (id: string | null) => { setB(id); if (id) localStorage.setItem("miq-brand", id); };
  const can = (p: string) => !!me && (me.superAdmin || me.perms.includes(p));
  return <C.Provider value={{ me, brands, brandId, setBrandId, brand: brands.find((b) => b.id === brandId) ?? null, reloadMe, reloadBrands, can, loading }}>{children}</C.Provider>;
}
