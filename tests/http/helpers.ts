import { Client } from "./client";
export const PW = "Test-Passw0rd-123";
export const uniq = () => Math.random().toString(36).slice(2, 9);
/** Registers a fresh user (own workspace) and returns a logged-in client. */
export async function newUser(name = "Tester") {
  const c = new Client(); const email = `t_${uniq()}@example.com`;
  const r = await c.post("/api/auth/register", { name, email, password: PW, workspaceName: `WS ${uniq()}` });
  if (r.status !== 200) throw new Error("register failed " + JSON.stringify(r.data));
  return { c, email, dev: r.data };
}
export async function asDemo(email: string) { const c = new Client(); await c.login(email); return c; }
export const D = (e: string) => `${e}@demo.marketiq.local`;
export const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000001e221bc330000000049454e44ae426082", "hex");
