import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authFromToken, SESSION_COOKIE, type Auth } from "./auth";
import { can, type Perm } from "./rbac";
export async function getAuth(): Promise<Auth | null> {
  const c = await cookies();
  return authFromToken(c.get(SESSION_COOKIE)?.value);
}
export async function requireAuth(loginPath = "/studio-login", perm?: Perm): Promise<Auth> {
  const a = await getAuth();
  if (!a) redirect(loginPath);
  if (perm && !can(a.role, perm, a.superAdmin)) redirect("/studio?denied=1");
  return a;
}
export async function requireSuper(): Promise<Auth> {
  const a = await getAuth();
  if (!a) redirect("/studio-login");
  if (!a.superAdmin) redirect("/studio?denied=1");
  return a;
}
