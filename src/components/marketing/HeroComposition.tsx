/** Full-bleed decorative kalash / mandap silhouette for the marketing hero. */
export function HeroComposition() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-3xl sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:w-[48%] sm:-translate-y-1/2">
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-gold/10 blur-3xl" />
      <svg viewBox="0 0 520 560" className="relative w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.35)]" aria-hidden>
        <defs>
          <linearGradient id="pot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8D5A8" />
            <stop offset="55%" stopColor="#C5A059" />
            <stop offset="100%" stopColor="#8A6A2F" />
          </linearGradient>
          <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6F8F74" />
            <stop offset="100%" stopColor="#2F5D4A" />
          </linearGradient>
        </defs>
        {/* soft ground */}
        <ellipse cx="260" cy="500" rx="180" ry="28" fill="#C5A059" opacity="0.18" />
        {/* mango leaves */}
        <g fill="url(#leaf)" opacity="0.92">
          <ellipse cx="160" cy="210" rx="28" ry="70" transform="rotate(-28 160 210)" />
          <ellipse cx="200" cy="180" rx="26" ry="68" transform="rotate(-8 200 180)" />
          <ellipse cx="320" cy="180" rx="26" ry="68" transform="rotate(8 320 180)" />
          <ellipse cx="360" cy="210" rx="28" ry="70" transform="rotate(28 360 210)" />
          <ellipse cx="260" cy="150" rx="24" ry="64" />
        </g>
        {/* coconut / kalash body */}
        <path
          d="M180 250 C180 200 220 170 260 170 C300 170 340 200 340 250 C340 330 310 420 260 450 C210 420 180 330 180 250 Z"
          fill="url(#pot)"
        />
        <ellipse cx="260" cy="250" rx="78" ry="22" fill="#F3E4D0" opacity="0.55" />
        <rect x="232" y="145" width="56" height="28" rx="8" fill="#C5A059" />
        <circle cx="260" cy="130" r="18" fill="#D48C9A" />
        <circle cx="260" cy="130" r="8" fill="#FDFBF7" opacity="0.7" />
        {/* temple hint behind */}
        <g fill="#C5A059" opacity="0.22">
          <path d="M70 420 L95 340 L120 420 Z" />
          <rect x="78" y="420" width="34" height="50" />
          <path d="M400 420 L425 340 L450 420 Z" />
          <rect x="408" y="420" width="34" height="50" />
        </g>
        <text x="260" y="530" textAnchor="middle" fill="#E8D5A8" fontSize="18" letterSpacing="6" opacity="0.7">
          KALASH
        </text>
      </svg>
    </div>
  );
}
