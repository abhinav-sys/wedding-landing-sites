import type { TemplateId } from "@/lib/schema";
import { THEMES } from "@/lib/themes";

/** Mini SVG preview used on marketing cards (not blank gradient panels). */
export function TemplatePreviewArt({
  templateId,
  className = "h-44 w-full",
}: {
  templateId: TemplateId;
  className?: string;
}) {
  const theme = THEMES[templateId];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: theme.heroOverlay }}>
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden>
        <rect width="400" height="220" fill={theme.accentSoft} />
        {/* sky wash */}
        <path d="M0 140 C80 110 140 160 220 130 C300 100 340 150 400 120 L400 220 L0 220 Z" fill={theme.ivory} opacity="0.55" />
        {theme.motifs.hero === "temple" && (
          <g fill={theme.gold} transform="translate(150 48)">
            <path d="M50 8 L62 40 H38 Z" />
            <rect x="30" y="40" width="40" height="70" />
            <rect x="10" y="70" width="20" height="40" opacity="0.85" />
            <rect x="70" y="70" width="20" height="40" opacity="0.85" />
            <rect x="42" y="75" width="16" height="35" fill={theme.brown} opacity="0.35" />
          </g>
        )}
        {theme.motifs.hero === "peacock" && (
          <g transform="translate(140 50)">
            <path d="M60 20 C100 0 130 40 110 80 C140 70 150 110 110 120 C90 150 40 140 50 100 C10 100 20 50 60 20 Z" fill={theme.green} opacity="0.9" />
            <circle cx="85" cy="70" r="12" fill={theme.gold} />
            <circle cx="85" cy="70" r="5" fill={theme.pink} />
          </g>
        )}
        {theme.motifs.hero === "palace" && (
          <path
            d="M60 190 V90 Q120 30 200 30 Q280 30 340 90 V190"
            fill="none"
            stroke={theme.terracotta}
            strokeWidth="3"
          />
        )}
        {theme.motifs.hero === "kerala" && (
          <g stroke={theme.green} fill="none" strokeWidth="3">
            <path d="M70 190 C90 100 40 60 110 30" />
            <path d="M110 30 C140 70 150 120 130 190" />
            <path d="M300 190 C280 100 330 60 260 30" />
            <path d="M260 30 C230 70 220 120 240 190" />
          </g>
        )}
        {theme.motifs.hero === "floral" && (
          <g>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="200"
                cy="110"
                rx="14"
                ry="36"
                fill={theme.pink}
                opacity="0.45"
                transform={`rotate(${deg} 200 110)`}
              />
            ))}
            <circle cx="200" cy="110" r="12" fill={theme.gold} />
          </g>
        )}
        {theme.motifs.hero === "anand" && (
          <g>
            <circle cx="200" cy="100" r="42" fill="none" stroke={theme.gold} strokeWidth="3" />
            <path d="M200 68 L208 92 L234 92 L214 108 L222 134 L200 118 L178 134 L186 108 L166 92 L192 92 Z" fill={theme.gold} />
          </g>
        )}
        <text x="200" y="200" textAnchor="middle" fill={theme.brown} fontSize="11" opacity="0.55">
          {templateId.replace(/-/g, " ")}
        </text>
      </svg>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
        style={{ background: `linear-gradient(transparent, ${theme.ivory}33)` }}
      />
    </div>
  );
}
