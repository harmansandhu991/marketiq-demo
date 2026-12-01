import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ToastProvider } from "@/components/ui";
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider><SiteHeader /><main id="main">{children}</main><SiteFooter /></ToastProvider>;
}
