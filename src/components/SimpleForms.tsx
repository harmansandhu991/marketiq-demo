"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { Field, Spinner } from "./ui";

export function ForgotForm() {
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState(""); const [dev, setDev] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  return (<form className="card mx-auto max-w-md space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); try { const r = await api<{ message: string; devMail?: { reset?: string } }>("/api/auth/forgot", { body: { email } }); setMsg(r.message); setDev(r.devMail?.reset ?? ""); } catch (x) { setErr((x as Error).message); } setBusy(false); }}>
    <Field label="Email"><input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
    {err && <p role="alert" className="text-sm text-red-300">{err}</p>}{msg && <p className="text-sm text-emerald-300">{msg}</p>}{dev && <p className="text-xs text-mute">Dev mail log link: <a className="underline" href={dev}>{dev}</a></p>}
    <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : "Send reset link"}</button><Link href="/studio-login" className="block text-center text-sm text-mute underline">Back to sign in</Link></form>);
}
export function ResetForm({ token }: { token: string }) {
  const [pw, setPw] = useState(""); const [ok, setOk] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (ok) return <div className="card mx-auto max-w-md text-center"><p>Password updated.</p><Link href="/studio-login" className="btn-primary mt-4">Sign in</Link></div>;
  return (<form className="card mx-auto max-w-md space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); try { await api("/api/auth/reset", { body: { token, password: pw } }); setOk(true); } catch (x) { setErr((x as Error).message); } setBusy(false); }}>
    <Field label="New password" hint="At least 10 characters with upper-case, lower-case and a number."><input required type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
    {err && <p role="alert" className="text-sm text-red-300">{err}</p>}<button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : "Set new password"}</button></form>);
}
export function VerifyEmail({ token }: { token: string }) {
  const [s, setS] = useState<"idle" | "ok" | "bad">("idle"); const [msg, setMsg] = useState("");
  return (<div className="card mx-auto max-w-md text-center space-y-4">{s === "ok" ? <p className="text-emerald-300">Email verified. Thank you!</p> : <><p>Confirm your email address.</p>{s === "bad" && <p className="text-sm text-red-300">{msg}</p>}<button className="btn-primary" onClick={async () => { try { await api("/api/auth/verify", { body: { token } }); setS("ok"); } catch (x) { setMsg((x as Error).message); setS("bad"); } }}>Verify email</button></>}<Link href="/studio" className="block text-sm text-mute underline">Continue to Studio</Link></div>);
}
export function AcceptInvite({ token }: { token: string }) {
  const [f, setF] = useState({ name: "", password: "" }); const [err, setErr] = useState(""); const [needAcct, setNeed] = useState(true); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) { e.preventDefault(); setBusy(true); setErr(""); try { const r = await api<{ redirect: string }>("/api/invitations/accept", { body: { token, name: f.name || undefined, password: f.password || undefined } }); window.location.href = r.redirect; } catch (x) { const ex = x as { message: string; code?: string }; setErr(ex.message); if (ex.code === "login_required") setNeed(false); setBusy(false); } }
  return (<form onSubmit={go} className="card mx-auto max-w-md space-y-4"><h2 className="text-lg font-bold">Accept invitation</h2><p className="text-sm text-mute">New to MarketIQ? Choose a name and password. Already have an account? <Link className="underline" href="/studio-login">Sign in first</Link>, then reopen this link.</p>
    {needAcct && <><Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field><Field label="Password"><input type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></Field></>}
    {err && <p role="alert" className="text-sm text-red-300">{err}</p>}<button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : "Accept invitation"}</button></form>);
}
