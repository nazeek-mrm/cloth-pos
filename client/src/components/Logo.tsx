// Temporary logo. Replace the SVG below with the real logo when it is ready.
export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-label="Ken's Collection">
      <circle cx="24" cy="24" r="23" fill="#EFEFEA" stroke="#C8984C" strokeWidth="2" />
      <g fill="none" stroke="#0E3326" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 14a3.5 3.5 0 1 1 3.5 3.5c-2 .6-3.5 1.6-3.5 3.5v2" />
        <path d="M24 23 9 33h30z" />
      </g>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark />
      <div className="leading-tight">
        <div className={`font-serif text-lg font-semibold ${light ? 'text-cream' : 'text-wine'}`}>
          Ken&rsquo;s Collection
        </div>
        <div className={`text-[11px] uppercase tracking-[0.2em] ${light ? 'text-rose' : 'text-mauve'}`}>
          Point of Sale
        </div>
      </div>
    </div>
  );
}
