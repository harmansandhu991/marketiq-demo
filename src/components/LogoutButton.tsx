"use client";
import { api } from "@/lib/client";
export function LogoutButton() { return <button className="btn-ghost btn-sm" onClick={async () => { await api("/api/auth/logout", { body: {} }); window.location.href = "/"; }}>Sign out</button>; }
