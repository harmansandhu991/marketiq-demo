"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Field, Spinner } from "../ui";
import { SERVICES } from "@/lib/plans";

type Kind = "contact" | "quote" | "consultation";
export function LeadForm({ kind, initialService }: { kind: Kind; initialService?: string }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", budget: "", message: "", website: "" });
  const [services, setServices] = useState<string[]>(initialService ? [initialService] : []);
  const [date, setDate] = useState(""); const [slot, setSlot] = useState(""); const [slots, setSlots] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [done, setDone] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  useEffect(() => { if (kind !== "consultation" || !date) return; setSlot(""); setSlots(null); fetch(`/api/public/slots?date=${date}`).then((r) => r.json()).then((j) => setSlots(j.slots ?? [])).catch(() => setSlots([])); }, [date, kind]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      await api("/api/public/lead", { body: { kind, name: f.name, email: f.email, phone: f.phone || undefined, company: f.company || undefined, budget: f.budget || undefined, message: f.message || undefined, services: services.length ? services : undefined, consultAt: kind === "consultation" ? `${date}T${slot}` : undefined, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, website: f.website } });
      setDone(true);
    } catch (e2) { setErr((e2 as Error).message); } finally { setBusy(false); }
  }
  if (done) return <div className="card border-emerald-400/40 text-center"><div className="text-3xl">✓</div><h3 className="mt-2 text-lg font-bold">Thank you — your {kind === "quote" ? "quote request" : kind === "consultation" ? "consultation booking" : "message"} was received.</h3><p className="mt-1 text-sm text-mute">It has been saved in our lead system. We&apos;ll reply by email. {kind === "consultation" && `Requested time: ${date} ${slot} (agency local time, Vancouver).`}</p></div>;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form onSubmit={submit} className="card space-y-4" aria-label={`${kind} form`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name *"><input required maxLength={100} className="input" value={f.name} onChange={set("name")} autoComplete="name" /></Field>
        <Field label="Email *"><input required type="email" maxLength={200} className="input" value={f.email} onChange={set("email")} autoComplete="email" /></Field>
        <Field label="Phone"><input className="input" maxLength={40} value={f.phone} onChange={set("phone")} autoComplete="tel" /></Field>
        <Field label="Company"><input className="input" maxLength={120} value={f.company} onChange={set("company")} autoComplete="organization" /></Field>
      </div>
      {kind !== "contact" && (
        <fieldset><legend className="label">Services of interest {kind === "quote" && "*"}</legend>
          <div className="grid gap-2 sm:grid-cols-2">{SERVICES.map((s) => <label key={s.slug} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface2 px-3 py-2 text-sm"><input type="checkbox" checked={services.includes(s.slug)} onChange={() => setServices(services.includes(s.slug) ? services.filter((x) => x !== s.slug) : [...services, s.slug])} />{s.name}</label>)}</div>
        </fieldset>
      )}
      {kind === "quote" && <Field label="Monthly budget (CAD)"><select className="input" value={f.budget} onChange={set("budget")}><option value="">Select…</option><option>Under $500</option><option>$500 – $1,000</option><option>$1,000 – $2,000</option><option>$2,000 – $4,000</option><option>$4,000+</option><option>One-off project</option></select></Field>}
      {kind === "consultation" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Preferred date * (Mon–Fri)"><input required type="date" min={today} className="input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field label="Time * (Vancouver time, 30 min)">
            <select required className="input" value={slot} onChange={(e) => setSlot(e.target.value)} disabled={!date || slots === null}>
              <option value="">{!date ? "Pick a date first" : slots === null ? "Loading…" : slots.length ? "Select a time…" : "No slots that day"}</option>{(slots ?? []).map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
      )}
      <Field label={kind === "contact" ? "Message *" : "Tell us about your project"}><textarea required={kind === "contact"} rows={5} maxLength={4000} className="input" value={f.message} onChange={set("message")} /></Field>
      <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label></div>
      {err && <p role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 p-2.5 text-sm text-red-300">{err}</p>}
      <button className="btn-primary w-full" disabled={busy || (kind === "consultation" && !slot)}>{busy ? <Spinner /> : kind === "quote" ? "Request my quote" : kind === "consultation" ? "Book consultation" : "Send message"}</button>
      <p className="text-xs text-mute">Submitting stores your details in our lead system so we can reply. No marketing emails are sent automatically. See our <a className="underline" href="/privacy">Privacy Policy</a>.</p>
    </form>
  );
}
