import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/templates/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--p-bg)",
        foreground: "var(--p-ink)",
        surface: {
          DEFAULT: "var(--p-surface)",
          subtle: "var(--p-surface-subtle)",
        },
        ivory: "#FBF8F3",
        ink: "#1C1917",
        accent: {
          DEFAULT: "#7A1F2B",
          hover: "#631822",
        },
        gold: {
          DEFAULT: "#C99A3B",
          soft: "#E8D5A8",
          bright: "#DFC27A",
        },
        /* Legacy/template-scoped tokens (resolved only inside [data-template="royal-temple"]) */
        kt: {
          "maroon-deep": "var(--kt-maroon-deep)",
          maroon: "var(--kt-maroon)",
          crimson: "var(--kt-crimson)",
          gold: "var(--kt-gold)",
          "gold-light": "var(--kt-gold-light)",
          marigold: "var(--kt-marigold)",
          saffron: "var(--kt-saffron)",
          rose: "var(--kt-rose)",
          teal: "var(--kt-teal)",
          indigo: "var(--kt-indigo)",
          plum: "var(--kt-plum)",
          cream: "var(--kt-cream)",
          parchment: "var(--kt-parchment)",
          peach: "var(--kt-peach)",
          blush: "var(--kt-blush)",
          dawn: "var(--kt-dawn)",
          ink: "var(--kt-ink)",
          muted: "var(--kt-muted)",
          "on-dark": "var(--kt-on-dark)",
          "gold-text": "var(--kt-gold-text)",
        },
      },
      borderRadius: {
        "p-sm": "var(--p-r-sm)",
        "p-md": "var(--p-r-md)",
        "p-lg": "var(--p-r-lg)",
        "kt-sm": "var(--kt-r-sm)",
        "kt-md": "var(--kt-r-md)",
        "kt-lg": "var(--kt-r-lg)",
        "kt-pill": "var(--kt-r-pill)",
      },
      transitionTimingFunction: {
        "kt-out": "var(--kt-ease-out)",
        "kt-inout": "var(--kt-ease-inout)",
        "kt-back": "var(--kt-ease-back)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        /* Template-only font families */
        script: ["var(--font-great-vibes)", "cursive"],
        playfair: ["var(--font-playfair)", "serif"],
        cormorant: ["var(--font-cormorant)", "serif"],
        lora: ["var(--font-lora)", "serif"],
        pinyon: ["var(--font-pinyon)", "cursive"],
        marcellus: ["var(--font-marcellus-sc)", "serif"],
        jost: ["var(--font-jost)", "sans-serif"],
        tiro: ["var(--font-tiro)", "serif"],
        "kt-display": ["var(--font-cormorant)", "serif"],
        "kt-label": ["var(--font-cinzel-label)", "serif"],
        "kt-body": ["var(--font-jost)", "sans-serif"],
        "kt-hindi": ["var(--font-tiro)", "serif"],
      },
      boxShadow: {
        "p-xs": "var(--p-shadow-xs)",
        "p-sm": "var(--p-shadow-sm)",
        "p-md": "var(--p-shadow-md)",
        "p-lg": "var(--p-shadow-lg)",
        "kt-card": "var(--kt-shadow-card)",
        "kt-lift": "var(--kt-shadow-lift)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s ease-out both",
        shimmer: "shimmer 6s linear infinite",
        floaty: "floaty 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
