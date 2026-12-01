"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "../ui";
import type { GenResult } from "./Workbench";
import { useStudio } from "./StudioProvider";

type PlanPost = { date: string; platform: string; title: string; caption: string; hashtags: string[] };
export function SaveCampaign({ r, brandId }: { r: GenResult; brandId: string | null }) {
  const toast = useToast(); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const posts = (r.output.posts as PlanPost[]) || []; if (!posts.length) return null;
  return <div className="card flex flex-wrap items-center justify-between gap-3"><div className="text-sm"><b>{posts.length} draft posts</b> can be added to your calendar as <b>drafts</b> (nothing is published).</div>
    <button className="btn-primary btn-sm" disabled={busy || done} onClick={async () => { setBusy(true); try {
      const c = await api<{ item: { id: string } }>("/api/campaigns", { body: { brand_id: brandId, name: String(r.output.title).slice(0, 120), goal: String(r.output.goal ?? ""), start_date: posts[0].date, end_date: posts[posts.length - 1].date, status: "draft" } });
      for (const p of posts.slice(0, 90)) await api("/api/posts", { body: { brand_id: brandId, campaign_id: c.item.id, title: p.title, caption: p.caption, hashtags: p.hashtags.join(" "), platform: p.platform, scheduled_at: p.date } });
      setDone(true); toast(`Saved campaign with ${posts.length} draft posts`); } catch (e) { toast((e as Error).message, "err"); } setBusy(false); }}>{done ? "Saved ✓" : busy ? "Saving…" : "Save as campaign + draft posts"}</button></div>;
}
export function SaveTasks({ r, brandId }: { r: GenResult; brandId: string | null }) {
  const toast = useToast(); const [done, setDone] = useState(false); const tasks = (r.output.tasks as { title: string }[]) || []; if (!tasks.length) return null;
  return <div className="card flex flex-wrap items-center justify-between gap-3"><div className="text-sm"><b>{tasks.length} tasks</b> can be added to your task list.</div><button className="btn-primary btn-sm" disabled={done} onClick={async () => { try { for (const [i, t] of tasks.entries()) await api("/api/tasks", { body: { brand_id: brandId, title: t.title, due_date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10) } }); setDone(true); toast("Tasks added"); } catch (e) { toast((e as Error).message, "err"); } }}>{done ? "Added ✓" : "Add to my tasks"}</button></div>;
}
export function SaveCaptions({ r, brandId }: { r: GenResult; brandId: string | null }) {
  const toast = useToast(); const [done, setDone] = useState(false); const caps = (r.output.captions as { caption: string; hashtags: string[]; pillar: string }[]) || []; if (!caps.length) return null;
  return <div className="card flex flex-wrap items-center justify-between gap-3"><div className="text-sm">Turn these <b>{caps.length} captions</b> into <b>draft</b> posts on the calendar (one per day from tomorrow).</div><button className="btn-primary btn-sm" disabled={done} onClick={async () => { try { for (const [i, c] of caps.entries()) await api("/api/posts", { body: { brand_id: brandId, title: c.pillar, caption: c.caption, hashtags: c.hashtags.join(" "), platform: "instagram", scheduled_at: new Date(Date.now() + (i + 1) * 86400000).toISOString().slice(0, 10) } }); setDone(true); toast("Draft posts created"); } catch (e) { toast((e as Error).message, "err"); } }}>{done ? "Created ✓" : "Create draft posts"}</button></div>;
}
export function ApplyIdentity({ r, brandId }: { r: GenResult; brandId: string | null }) {
  const toast = useToast(); const { reloadBrands, can } = useStudio(); const [done, setDone] = useState(false);
  if (r.kind !== "identity" || !brandId || !can("brands.manage")) return null;
  return <div className="card flex flex-wrap items-center justify-between gap-3"><div className="text-sm">Apply this palette and voice to your brand profile?</div><button className="btn-primary btn-sm" disabled={done} onClick={async () => { try { await api(`/api/brands/${brandId}/apply-identity`, { body: { generationId: r.id } }); setDone(true); reloadBrands(); toast("Brand profile updated"); } catch (e) { toast((e as Error).message, "err"); } }}>{done ? "Applied ✓" : "Apply to brand"}</button></div>;
}
export function Voiceover({ r }: { r: GenResult }) {
  const text = r.output.voiceover as string | undefined; const [speaking, setSpeaking] = useState(false);
  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return text ? <div className="card text-sm text-mute">Your browser has no speech synthesis; the voiceover text is above.</div> : null;
  return <div className="card flex items-center justify-between gap-3"><div className="text-sm">Preview the voiceover with your browser&apos;s built-in text-to-speech <span className="badge-sim">local preview — not a produced audio file</span></div><button className="btn-ghost btn-sm" onClick={() => { if (speaking) { speechSynthesis.cancel(); setSpeaking(false); return; } const u = new SpeechSynthesisUtterance(text); u.onend = () => setSpeaking(false); speechSynthesis.speak(u); setSpeaking(true); }}>{speaking ? "■ Stop" : "▶ Play"}</button></div>;
}
