export function BrandLogo({ dark = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-md border ${
          dark
            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
            : 'border-[#89964E]/60 bg-[#89964E]/15 text-[#b8c675]'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="6" />
          <circle cx="11" cy="11" r="2" />
          <path d="M20 20l-4.2-4.2" strokeLinecap="round" />
        </svg>
      </div>
      <span
        className={`text-base font-semibold tracking-tight ${
          dark ? 'text-[#18181B]' : 'text-zinc-100'
        }`}
      >
        FindMyPart
      </span>
    </div>
  );
}

export function BearingIllustration({ className = 'w-40 h-40' }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="82" strokeWidth="2.5" className="text-zinc-200" />
      <circle cx="100" cy="100" r="66" strokeWidth="1.5" className="text-zinc-400" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const cx = 100 + Math.cos(rad) * 50;
        const cy = 100 + Math.sin(rad) * 50;
        return (
          <circle
            key={angle}
            cx={cx}
            cy={cy}
            r="11"
            strokeWidth="1.75"
            className="text-[#89964E]"
          />
        );
      })}
      <circle cx="100" cy="100" r="34" strokeWidth="1.5" className="text-zinc-400" />
      <circle cx="100" cy="100" r="20" strokeWidth="2.5" className="text-zinc-200" />
    </svg>
  );
}

export function IndustrialPartIcon({ type = 'gear', className = 'h-8 w-8' }) {
  if (type === 'sensor') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <rect x="10" y="17" width="22" height="14" rx="2" />
        <rect x="32" y="19" width="6" height="10" rx="1" />
        <path d="M4 24h6" strokeLinecap="round" />
        <path d="M41 18a9 9 0 0 1 0 12" strokeLinecap="round" />
        <path d="M44 14a14 14 0 0 1 0 20" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'valve') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <rect x="10" y="23" width="28" height="10" rx="1.5" />
        <path d="M24 12v11M16 12h16" strokeLinecap="round" />
        <path d="M7 20v16M41 20v16" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'motor') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <rect x="8" y="15" width="26" height="18" rx="2" />
        <rect x="34" y="21" width="8" height="6" rx="1" />
        <path d="M16 11h10v4H16z" />
        <path d="M13 20h14M13 24h14M13 28h14" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'conveyor') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <rect x="6" y="25" width="36" height="10" rx="5" />
        <circle cx="12" cy="30" r="2" />
        <circle cx="24" cy="30" r="2" />
        <circle cx="36" cy="30" r="2" />
        <rect x="17" y="13" width="12" height="10" rx="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="24" cy="24" r="11" />
      <circle cx="24" cy="24" r="4.5" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={deg}
          d="M24 7v4"
          strokeLinecap="round"
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
    </svg>
  );
}
