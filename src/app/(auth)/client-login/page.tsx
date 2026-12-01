import { AuthForm } from "@/components/AuthForm";
export const metadata = { title: "Client Login" };
export default function Page() { return (<div><h1 className="mb-2 text-center text-3xl font-extrabold">Client portal — sign in</h1><p className="mb-6 text-center text-sm text-mute">For MarketIQ Agency clients: review and approve work, view proposals and invoices.</p><AuthForm mode="login" audience="client" /></div>); }
