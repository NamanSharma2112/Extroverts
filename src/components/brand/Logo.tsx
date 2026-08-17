/**
 * Extroverts mark: three overlapping discs reading as people converging —
 * doubles as a bokeh/disco motif at small sizes.
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ext-mark-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#D946EF" />
        </linearGradient>
        <linearGradient id="ext-mark-b" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#D946EF" />
          <stop offset="100%" stopColor="#FF3D8B" />
        </linearGradient>
        <linearGradient id="ext-mark-c" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF3D8B" />
          <stop offset="100%" stopColor="#FFC24B" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="15" r="11" fill="url(#ext-mark-a)" opacity="0.92" />
      <circle cx="28" cy="15" r="11" fill="url(#ext-mark-b)" opacity="0.82" />
      <circle cx="22" cy="28" r="11" fill="url(#ext-mark-c)" opacity="0.86" />
    </svg>
  );
}

export function Logo({
  className = "",
  size = "md",
  withTagline = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  withTagline?: boolean;
}) {
  const mark = { sm: "h-6 w-6", md: "h-8 w-8", lg: "h-11 w-11" }[size];
  const text = {
    sm: "text-[1rem] tracking-[0.16em]",
    md: "text-[1.1875rem] tracking-[0.17em]",
    lg: "text-[1.625rem] tracking-[0.18em]",
  }[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className={mark} />
      <div className="leading-none">
        <span className={`block font-bold text-cream ${text}`}>
          EXTROVERTS
        </span>
        {withTagline && (
          <span className="mt-1.5 block text-[0.625rem] font-medium uppercase tracking-[0.22em] text-cream-muted">
            Random people. Real parties.
          </span>
        )}
      </div>
    </div>
  );
}
