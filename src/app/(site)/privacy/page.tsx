import { Section } from "@/components/site/SiteChrome";
export const metadata = { title: "Privacy Policy" };
export default function Privacy() {
  return (
    <Section><article className="prose-sm max-w-3xl space-y-4 text-mute">
      <h1 className="h1 text-ink">Privacy Policy</h1>
      <p className="badge-warn">Template draft for the v0.1 early-access build. Have it reviewed by a qualified lawyer before public launch.</p>
      <h2 className="text-xl font-bold text-ink">What we collect</h2><p>Information you give us: name, email, phone, company, the services you ask about, messages, and booking times submitted through forms; account details (name, email, password hash) when you register; content you create in MarketIQ Studio (brands, posts, files); billing records.</p>
      <h2 className="text-xl font-bold text-ink">How we use it</h2><p>To respond to enquiries, provide the service, secure accounts, and meet legal duties. We do not sell personal information. We do not send marketing emails without consent.</p>
      <h2 className="text-xl font-bold text-ink">AI processing</h2><p>In the default configuration, AI features run on a built-in simulated engine and send nothing to third parties. If an administrator connects an AI provider (OpenAI, xAI, Google), the text you submit to AI tools is sent to that provider to produce results.</p>
      <h2 className="text-xl font-bold text-ink">Your rights</h2><p>You can export your data and delete your account from Studio → Settings. You can also contact us to request access, correction or deletion.</p>
      <h2 className="text-xl font-bold text-ink">Security</h2><p>Passwords are hashed (scrypt), sessions use secure cookies, access is role-based and workspace-isolated, and security-relevant actions are logged.</p>
      <h2 className="text-xl font-bold text-ink">Contact</h2><p>Use the <a className="underline" href="/contact">contact form</a>.</p>
    </article></Section>
  );
}
