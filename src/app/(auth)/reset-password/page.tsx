import { ResetForm } from "@/components/SimpleForms";
export const metadata = { title: "Reset password" };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) { const { token } = await searchParams; return (<div><h1 className="mb-6 text-center text-3xl font-extrabold">Choose a new password</h1>{token ? <ResetForm token={token} /> : <p className="text-center text-mute">Missing reset token.</p>}</div>); }
