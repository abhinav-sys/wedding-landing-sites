"use client";

import type { ThemeTokens } from "@/lib/themes";

export function CornerToran({ color = "#C5A059" }: { color?: string }) {
  return (
    <svg viewBox="0 0 160 120" className="h-24 w-28 sm:h-32 sm:w-40" aria-hidden>
      <path
        d="M8 8c28 6 42 28 48 52-18-8-36-10-48-6V8zm144 0c-28 6-42 28-48 52 18-8 36-10 48-6V8z"
        fill="none"
        stroke={color}
        strokeWidth="2"
      />
      <path
        d="M20 20c18 4 28 18 32 34M140 20c-18 4-28 18-32 34"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
        opacity="0.7"
      />
      <circle cx="52" cy="58" r="3" fill={color} />
      <circle cx="108" cy="58" r="3" fill={color} />
      <path d="M52 58c8 14 20 22 28 24 8-2 20-10 28-24" fill="none" stroke="#D48C9A" strokeWidth="1.5" />
    </svg>
  );
}

export function HangingBells({ color = "#C5A059" }: { color?: string }) {
  const bells = [
    { x: 30, len: 42 },
    { x: 70, len: 64 },
    { x: 110, len: 36 },
    { x: 150, len: 58 },
    { x: 190, len: 44 },
    { x: 230, len: 70 },
  ];
  return (
    <svg viewBox="0 0 260 100" className="mx-auto h-16 w-full max-w-md" aria-hidden>
      {bells.map((b, i) => (
        <g key={i}>
          <line x1={b.x} y1="0" x2={b.x} y2={b.len - 12} stroke={color} strokeWidth="0.8" />
          <path
            d={`M${b.x - 7} ${b.len - 12} Q${b.x} ${b.len + 10} ${b.x + 7} ${b.len - 12} Z`}
            fill={color}
            opacity="0.9"
          />
          <circle cx={b.x} cy={b.len - 18} r="1.5" fill="#3E2723" />
        </g>
      ))}
    </svg>
  );
}

export function TempleHeroArt({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 800 420" className="mx-auto w-full max-w-3xl" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDFBF7" />
          <stop offset="100%" stopColor="#E8C9A0" />
        </linearGradient>
      </defs>
      <rect width="800" height="420" fill="url(#sky)" />
      <path d="M0 260 C120 220 220 300 340 250 C460 200 560 280 800 230 L800 420 L0 420 Z" fill="#E6D3B5" opacity="0.7" />
      <path d="M0 300 C180 270 300 330 450 290 C600 250 700 320 800 290 L800 420 L0 420 Z" fill="#D9C0A0" />
      <g transform="translate(250 80)" fill={theme.gold}>
        <path d="M150 20 L170 70 L130 70 Z" />
        <rect x="120" y="70" width="60" height="18" />
        <path d="M90 88 L210 88 L200 110 L100 110 Z" />
        <rect x="105" y="110" width="90" height="140" />
        <rect x="60" y="150" width="40" height="100" opacity="0.85" />
        <rect x="200" y="150" width="40" height="100" opacity="0.85" />
        <path d="M60 150 L80 120 L100 150 Z" />
        <path d="M200 150 L220 120 L240 150 Z" />
        <rect x="130" y="180" width="40" height="70" fill={theme.brown} opacity="0.35" />
        <circle cx="150" cy="12" r="4" fill={theme.terracotta} />
        <line x1="150" y1="0" x2="150" y2="12" stroke={theme.terracotta} strokeWidth="2" />
      </g>
      <text x="400" y="70" textAnchor="middle" fill={theme.brown} fontSize="14" opacity="0.55">
        शुभ विवाह
      </text>
    </svg>
  );
}

export function PeacockHeroArt({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 800 420" className="mx-auto w-full max-w-3xl" aria-hidden>
      <rect width="800" height="420" fill={theme.accentSoft} />
      <ellipse cx="400" cy="340" rx="260" ry="40" fill="#9bb8a8" opacity="0.5" />
      <g transform="translate(300 90)">
        <path
          d="M100 40 C160 0 220 40 200 110 C240 90 260 140 210 160 C230 210 160 230 120 190 C80 230 20 200 50 150 C0 140 20 80 70 90 C60 40 120 20 100 40 Z"
          fill={theme.green}
          opacity="0.85"
        />
        <circle cx="150" cy="100" r="18" fill={theme.gold} />
        <circle cx="150" cy="100" r="8" fill={theme.pink} />
        <circle cx="90" cy="130" r="12" fill={theme.gold} opacity="0.7" />
        <circle cx="200" cy="140" r="12" fill={theme.gold} opacity="0.7" />
      </g>
      <g fill={theme.pink}>
        <ellipse cx="180" cy="320" rx="28" ry="14" />
        <ellipse cx="240" cy="340" rx="22" ry="12" />
        <ellipse cx="560" cy="330" rx="26" ry="13" />
        <ellipse cx="620" cy="350" rx="20" ry="10" />
      </g>
    </svg>
  );
}

export function PalaceHeroArt({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 800 420" className="mx-auto w-full max-w-3xl" aria-hidden>
      <rect width="800" height="420" fill={theme.accentSoft} />
      <path
        d="M80 400 V160 Q200 40 400 40 Q600 40 720 160 V400 Z"
        fill="none"
        stroke={theme.terracotta}
        strokeWidth="3"
      />
      <path
        d="M120 400 V180 Q240 80 400 80 Q560 80 680 180 V400"
        fill="none"
        stroke={theme.gold}
        strokeWidth="1.5"
        opacity="0.8"
      />
      {[200, 320, 440, 560].map((x) => (
        <path
          key={x}
          d={`M${x} 400 V220 Q${x + 30} 170 ${x + 60} 220 V400`}
          fill={theme.gold}
          opacity="0.25"
        />
      ))}
      <circle cx="400" cy="120" r="18" fill={theme.gold} opacity="0.8" />
    </svg>
  );
}

export function KeralaHeroArt({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 800 420" className="mx-auto w-full max-w-3xl" aria-hidden>
      <rect width="800" height="420" fill={theme.accentSoft} />
      <g stroke={theme.green} fill="none" strokeWidth="3">
        <path d="M120 360 C140 220 80 140 160 80" />
        <path d="M160 80 C200 140 220 200 200 360" />
        <path d="M640 360 C620 220 680 140 600 80" />
        <path d="M600 80 C560 140 540 200 560 360" />
      </g>
      <g fill={theme.gold}>
        {[280, 340, 400, 460, 520].map((x, i) => (
          <g key={x} transform={`translate(${x} ${280 - (i % 2) * 20})`}>
            <rect x="-6" y="0" width="12" height="40" rx="2" />
            <ellipse cx="0" cy="0" rx="14" ry="8" fill={theme.terracotta} />
          </g>
        ))}
      </g>
      <path d="M300 200 L400 120 L500 200 L480 320 L320 320 Z" fill={theme.brown} opacity="0.2" />
      <path d="M340 320 V220 H460 V320" fill="none" stroke={theme.gold} strokeWidth="2" />
    </svg>
  );
}

export function FloralHeroArt({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 800 420" className="mx-auto w-full max-w-3xl" aria-hidden>
      <rect width="800" height="420" fill={theme.ivory} />
      <circle cx="400" cy="200" r="90" fill="none" stroke={theme.pink} strokeWidth="1.2" opacity="0.5" />
      <circle cx="400" cy="200" r="50" fill={theme.pink} opacity="0.2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="400"
          cy="200"
          rx="24"
          ry="48"
          fill={theme.pink}
          opacity="0.35"
          transform={`rotate(${deg} 400 200)`}
        />
      ))}
      <circle cx="400" cy="200" r="16" fill={theme.gold} />
      <path
        d="M120 340 C200 280 280 380 400 320 C520 260 620 360 700 300"
        fill="none"
        stroke={theme.green}
        strokeWidth="2"
        opacity="0.4"
      />
    </svg>
  );
}

export function AnandHeroArt({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 800 420" className="mx-auto w-full max-w-3xl" aria-hidden>
      <rect width="800" height="420" fill={theme.accentSoft} />
      <circle cx="400" cy="190" r="70" fill="none" stroke={theme.gold} strokeWidth="3" />
      <circle cx="400" cy="190" r="48" fill="none" stroke={theme.terracotta} strokeWidth="2" />
      <path d="M400 130 L412 170 L454 170 L420 194 L432 236 L400 210 L368 236 L380 194 L346 170 L388 170 Z" fill={theme.gold} />
      <g fill={theme.terracotta} opacity="0.7">
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={140 + i * 48} cy="340" r="10" />
        ))}
      </g>
      <text x="400" y="390" textAnchor="middle" fill={theme.brown} fontSize="16" opacity="0.6">
        ਆਨੰਦ ਕਾਰਜ
      </text>
    </svg>
  );
}

export function HeroArt({ theme }: { theme: ThemeTokens }) {
  switch (theme.motifs.hero) {
    case "peacock":
      return <PeacockHeroArt theme={theme} />;
    case "palace":
      return <PalaceHeroArt theme={theme} />;
    case "kerala":
      return <KeralaHeroArt theme={theme} />;
    case "floral":
      return <FloralHeroArt theme={theme} />;
    case "anand":
      return <AnandHeroArt theme={theme} />;
    default:
      return <TempleHeroArt theme={theme} />;
  }
}

export function ElephantFooter({ theme }: { theme: ThemeTokens }) {
  return (
    <svg viewBox="0 0 900 260" className="mx-auto w-full max-w-4xl" aria-hidden>
      <rect width="900" height="260" fill={theme.accentSoft} />
      <ellipse cx="450" cy="210" rx="320" ry="28" fill="#7aa0b5" opacity="0.35" />
      <g fill={theme.pink}>
        <ellipse cx="280" cy="200" rx="30" ry="16" />
        <ellipse cx="340" cy="210" rx="24" ry="12" />
        <ellipse cx="520" cy="205" rx="28" ry="14" />
        <ellipse cx="580" cy="215" rx="22" ry="11" />
      </g>
      <g transform="translate(480 40)">
        <ellipse cx="80" cy="120" rx="70" ry="50" fill="#8a8f86" />
        <rect x="40" y="70" width="100" height="50" fill={theme.terracotta} />
        <path d="M40 70 Q90 40 140 70" fill={theme.gold} />
        <circle cx="30" cy="110" r="22" fill="#8a8f86" />
        <path d="M18 120 Q0 160 30 170" fill="none" stroke="#8a8f86" strokeWidth="14" strokeLinecap="round" />
        <circle cx="22" cy="104" r="3" fill={theme.brown} />
      </g>
      <path d="M80 120 Q160 40 200 120" fill="none" stroke={theme.gold} strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

export function ThemeFooter({ theme }: { theme: ThemeTokens }) {
  if (theme.motifs.footer === "elephant") return <ElephantFooter theme={theme} />;
  const label =
    theme.motifs.footer === "lotus"
      ? "lotus pond"
      : theme.motifs.footer === "diya"
        ? "diya glow"
        : theme.motifs.footer === "palms"
          ? "palm dusk"
          : theme.motifs.footer === "rose"
            ? "rose garden"
            : "marigold path";
  return (
    <svg viewBox="0 0 900 200" className="mx-auto w-full max-w-4xl" aria-hidden>
      <rect width="900" height="200" fill={theme.accentSoft} />
      <circle cx="450" cy="100" r="40" fill={theme.pink} opacity="0.35" />
      <circle cx="450" cy="100" r="18" fill={theme.gold} />
      {[320, 380, 520, 580].map((x) => (
        <circle key={x} cx={x} cy="120" r="16" fill={theme.pink} opacity="0.45" />
      ))}
      <text x="450" y="180" textAnchor="middle" fill={theme.brown} fontSize="14" opacity="0.5">
        {label}
      </text>
    </svg>
  );
}
