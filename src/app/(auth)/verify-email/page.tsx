import { VerifyEmail } from "@/components/SimpleForms";
export const metadata = { title: "Verify email" };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) { const { token } = await searchParams; return (<div><h1 className="mb-6 text-center text-3xl font-extrabold">Verify your email</h1>{token ? <VerifyEmail token={token} /> : <p className="text-center text-mute">Missing token.</p>}</div>); }
