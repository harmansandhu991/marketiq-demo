"use client";
import { useState } from "react";
import { api, fmtDate } from "@/lib/client";
import { PageHeader, useFetch, useToast, DemoBadge } from "@/components/ui";
export default function Page() {
  const toast = useToast(); const [q, setQ] = useState(""); const l = useFetch<{ items: any[] }>(`/api/admin/users?q=${encodeURIComponent(q)}`);
  const patch = async (id: string, body: any) => { try { await api(`/api/admin/users/${id}`, { method: "PATCH", body }); l.reload(); } catch (e) { toast((e as Error).message, "err"); } };
  return (<div><PageHeader title="Users" actions={<input className="input !w-64" placeholder="Search name or email" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />} />
    <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>User</th><th>Memberships</th><th>Verified</th><th>Last login</th><th>Status</th><th /></tr></thead><tbody>{l.data?.items.map((u) => <tr key={u.id}><td><b>{u.name}</b> {u.platform_role ? <span className="badge-sim">super admin</span> : null} {u.is_demo ? <DemoBadge /> : null}<div className="text-xs text-mute">{u.email}</div></td><td className="max-w-xs text-xs">{u.memberships ?? "—"}</td><td>{u.email_verified_at ? "✓" : <button className="underline text-xs" onClick={() => patch(u.id, { verifyEmail: true })}>verify</button>}</td><td className="text-xs">{fmtDate(u.last_login_at)}</td><td>{u.disabled ? <span className="badge-bad">disabled</span> : <span className="badge-ok">active</span>}</td><td className="text-right"><button className="btn-ghost btn-sm" onClick={() => patch(u.id, { disabled: !u.disabled })}>{u.disabled ? "Enable" : "Disable"}</button></td></tr>)}</tbody></table></div></div>);
}
