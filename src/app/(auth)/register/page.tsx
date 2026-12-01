import { AuthForm } from "@/components/AuthForm";
export const metadata = { title: "Create your Studio account" };
export default function Page() { return (<div><h1 className="mb-2 text-center text-3xl font-extrabold">Create your MarketIQ Studio workspace</h1><p className="mb-6 text-center text-sm text-mute">Starts on a simulated Starter plan — no payment details needed.</p><AuthForm mode="register" /></div>); }
