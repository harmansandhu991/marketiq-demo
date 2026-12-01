"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { Field, Spinner } from "./ui";

export function AuthForm({ mode, audience }: { mode: "login" | "register"; audience?: "studio" | "client" }) {
  const [f, setF] = useState({ name: "", email: "", password: "", workspaceName: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [info, setInfo] = useState<string | null>(null);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await api<{ redirect: string; devMail?: { verify?: string } }>(mode === "login" ? "/api/auth/login" : "/api/auth/register", { body: mode === "login" ? { email: f.email, password: f.password } : f });
      if (r.devMail?.verify) { setInfo(r.devMail.verify); setTimeout(() => (window.location.href = r.redirect), 1800); } else window.location.href = r.redirect;
    } catch (e2) { setErr((e2 as Error).message); setBusy(false); }
  }
  async function demo(persona: string) { setErr(""); setBusy(true); try { const r = await api<{ redirect: string }>("/api/auth/demo", { body: { persona } }); window.location.href = r.redirect; } catch (e2) { setErr((e2 as Error).message); setBusy(false); } }
  return (
    <div className="mx-auto w-full max-w-md">
      <form onSubmit={submit} className="card space-y-4" aria-label={mode}>
        {mode === "register" && <><Field label="Your name"><input required className="input" value={f.name} onChange={set("name")} autoComplete="name" /></Field><Field label="Workspace / business name (optional)"><input className="input" value={f.workspaceName} onChange={set("workspaceName")} /></Field></>}
        <Field label="Email"><input required type="email" className="input" value={f.email} onChange={set("email")} autoComplete="email" /></Field>
        <Field label="Password" hint={mode === "register" ? "At least 10 characters with upper-case, lower-case and a number." : undefined}><input required type="password" className="input" value={f.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} /></Field>
        {err && <p role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 p-2.5 text-sm text-red-300">{err}</p>}
        {info && <p className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-300">Account created. Dev mail log verification link (no email was sent): <a className="underline" href={info}>{info}</a></p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : mode === "login" ? "Sign in" : "Create account"}</button>
        <a href="/api/auth/google" className="btn-ghost w-full" title="Works only when the server has Google credentials configured">Continue with Google</a>
        <div className="flex justify-between text-sm text-mute">{mode === "login" ? <><Link href="/forgot-password" className="underline">Forgot password?</Link><Link href="/register" className="underline">Create account</Link></> : <Link href="/studio-login" className="underline">Already have an account? Sign in</Link>}</div>
      </form>
      {mode === "login" && (
        <div className="card mt-4 space-y-3">
          <div className="flex items-center gap-2"><h2 className="font-bold">Demo mode</h2><span className="badge-demo">DEMO DATA</span></div>
          <p className="text-xs text-mute">One-click sign-in to seeded sample accounts (works while Demo Mode is on). Everything inside is fictional.</p>
          <div className="grid grid-cols-2 gap-2">
            {(audience === "client" ? [["client", "Demo client"]] : [["subscriber", "Business owner"], ["agency", "Agency manager"], ["creator", "Creator"], ["client", "Client portal"]]).map(([p, l]) => <button key={p} type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => demo(p)}>{l}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}
