export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#2ea0ff" /></linearGradient></defs>
      <rect width="64" height="64" rx="16" fill="#0b1230" />
      <path d="M14 46V20l12 14 12-14v26" fill="none" stroke="url(#lg)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="19" r="5" fill="#2ea0ff" />
    </svg>
  );
}
export function Logo({ sub }: { sub?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-tight"><span className="block text-[17px] font-extrabold tracking-tight">MarketIQ <span className="grad-text">AI</span></span>{sub && <span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-mute">{sub}</span>}</span>
    </span>
  );
}
