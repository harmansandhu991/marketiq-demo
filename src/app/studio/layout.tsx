import { requireAuth } from "@/lib/session-server";
import { Shell } from "@/components/studio/Shell";
export const dynamic = "force-dynamic";
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await requireAuth("/studio-login");
  return <Shell>{children}</Shell>;
}
