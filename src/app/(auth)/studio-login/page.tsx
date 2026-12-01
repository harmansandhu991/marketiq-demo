import { AuthForm } from "@/components/AuthForm";
export const metadata = { title: "Studio Login" };
export default function Page() { return (<div><h1 className="mb-6 text-center text-3xl font-extrabold">MarketIQ Studio — sign in</h1><AuthForm mode="login" audience="studio" /></div>); }
