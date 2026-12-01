"use client";
import { useEffect, useState, createContext, useContext, useCallback, type ReactNode } from "react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [t, setT] = useState("dark");
  useEffect(() => setT(document.documentElement.getAttribute("data-theme") || "dark"), []);
  return (
    <button type="button" aria-label={`Switch to ${t === "dark" ? "light" : "dark"} theme`} className={`btn-ghost btn-sm !rounded-full ${className}`}
      onClick={() => { const n = t === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-theme", n); localStorage.setItem("miq-theme", n); setT(n); fetch("/api/me", { method: "PATCH", headers: { "Content-Type": "application/json", "x-csrf-token": decodeURIComponent((document.cookie.match(/miq_csrf=([^;]+)/) || [])[1] || "") }, body: JSON.stringify({ theme: n }) }).catch(() => {}); }}>
      {t === "dark" ? "☀ Light" : "☾ Dark"}
    </button>
  );
}

type Toast = { id: number; msg: string; kind: "ok" | "err" };
const ToastCtx = createContext<(msg: string, kind?: "ok" | "err") => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((msg: string, kind: "ok" | "err" = "ok") => { const id = Date.now() + Math.random(); setItems((x) => [...x, { id, msg, kind }]); setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 5000); }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-xl ${t.kind === "ok" ? "border-emerald-400/40 bg-surface text-ink" : "border-red-400/50 bg-surface text-red-300"}`}>{t.msg}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="block"><span className="label">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}</label>;
}
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => { if (!open) return; const h = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`max-h-[90vh] w-full overflow-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button className="btn-ghost btn-sm" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  );
}
export function Spinner() { return <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-label="Loading" />; }
export function Empty({ children }: { children: ReactNode }) { return <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-mute">{children}</div>; }
export const DemoBadge = ({ show = true }: { show?: boolean }) => show ? <span className="badge-demo">DEMO DATA</span> : null;
export const SimBadge = ({ label = "SIMULATED" }: { label?: string }) => <span className="badge-sim">{label}</span>;
export function statusBadge(s: string) {
  const ok = ["active", "approved", "published", "paid", "accepted", "done", "won", "signed", "completed", "scheduled"]; const bad = ["rejected", "lost", "canceled", "void", "declined", "past_due", "failed"]; const warn = ["pending", "pending_approval", "new", "draft", "todo", "prospect", "trialing", "sent", "open", "review"];
  const cls = ok.includes(s) ? "badge-ok" : bad.includes(s) ? "badge-bad" : warn.includes(s) ? "badge-warn" : "badge-mute";
  return <span className={cls}>{s.replace(/_/g, " ")}</span>;
}
export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>{desc && <p className="mt-1 max-w-2xl text-sm text-mute">{desc}</p>}</div><div className="flex flex-wrap gap-2">{actions}</div></div>;
}
export function useFetch<T = any>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null); const [err, setErr] = useState<string | null>(null); const [loading, setLoading] = useState(true);
  const [n, setN] = useState(0);
  useEffect(() => { if (!path) return; let off = false; setLoading(true);
    fetch(path, { credentials: "same-origin" }).then(async (r) => { const j = await r.json().catch(() => ({})); if (off) return; if (!r.ok) { setErr(j.error || `Error ${r.status}`); setData(null); } else { setData(j); setErr(null); } }).catch((e) => !off && setErr(String(e))).finally(() => !off && setLoading(false));
    return () => { off = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, n, ...deps]);
  return { data, err, loading, reload: () => setN((x) => x + 1), setData };
}
