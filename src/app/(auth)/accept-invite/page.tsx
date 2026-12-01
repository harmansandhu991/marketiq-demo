import { AcceptInvite } from "@/components/SimpleForms";
export const metadata = { title: "Accept invitation" };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) { const { token } = await searchParams; return (<div>{token ? <AcceptInvite token={token} /> : <p className="text-center text-mute">Missing invitation token.</p>}</div>); }
