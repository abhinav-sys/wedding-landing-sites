type Props = {
  className?: string;
  /** "lotus" (default) or "kalash" centre glyph */
  glyph?: "lotus" | "kalash";
};

export function OrnamentDivider({ className = "", glyph = "lotus" }: Props) {
  return (
    <div className={`rt-ornament ${className}`.trim()} aria-hidden>
      <svg
        className="rt-ornament__glyph"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        {glyph === "kalash" ? (
          <>
            <path d="M12 3.2c.5 1.1 1.4 1.9 2.4 2.2-.9.4-1.6 1.1-2 2-.4-.9-1.1-1.6-2-2 1-.3 1.9-1.1 2.4-2.2Z" />
            <path d="M8.2 9.2c1.1-.7 2.4-1.1 3.8-1.1s2.7.4 3.8 1.1c.6 2.2.2 4.4-1.1 6.1-.7.9-1.6 1.6-2.7 2v2.5h-2v-2.5c-1.1-.4-2-1.1-2.7-2-1.3-1.7-1.7-3.9-1.1-6.1Z" />
            <ellipse cx="12" cy="9.4" rx="5.2" ry="1.3" opacity="0.85" />
          </>
        ) : (
          <>
            <path d="M12 19c-1.6-2.2-4.2-3.6-7-3.8 1.4-1.6 2.2-3.6 2.2-5.7 1.8 1.1 3.4 2.7 4.8 4.6 1.4-1.9 3-3.5 4.8-4.6 0 2.1.8 4.1 2.2 5.7-2.8.2-5.4 1.6-7 3.8Z" />
            <path d="M12 5.2c.9 1.4 2.4 2.4 4.1 2.7-1.2.8-2.1 2-2.6 3.4-.5-1.4-1.4-2.6-2.6-3.4 1.7-.3 3.2-1.3 4.1-2.7-.9 0-4.1 0-3 0Z" opacity="0.9" />
            <circle cx="12" cy="11.2" r="1.35" />
          </>
        )}
      </svg>
    </div>
  );
}
