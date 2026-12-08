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
        background: "#0b1f18",
        foreground: "#f7f1e6",
        forest: {
          DEFAULT: "#1a3c32",
          deep: "#0b1f18",
          soft: "#2a5246",
          mist: "#dce9df",
        },
        gold: {
          DEFAULT: "#c5a059",
          soft: "#e8d5a8",
          bright: "#dfc27a",
        },
        ivory: "#fdfbf7",
        ink: "#1c1712",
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
        display: ["var(--font-cinzel)", "serif"],
        script: ["var(--font-great-vibes)", "cursive"],
        playfair: ["var(--font-playfair)", "serif"],
        cormorant: ["var(--font-cormorant)", "serif"],
        lora: ["var(--font-lora)", "serif"],
        sans: ["var(--font-montserrat)", "sans-serif"],
        pinyon: ["var(--font-pinyon)", "cursive"],
        marcellus: ["var(--font-marcellus-sc)", "serif"],
        jost: ["var(--font-jost)", "sans-serif"],
        tiro: ["var(--font-tiro)", "serif"],
        "kt-display": ["var(--font-cormorant)", "serif"],
        "kt-label": ["var(--font-cinzel-label)", "serif"],
        "kt-body": ["var(--font-jost)", "sans-serif"],
        "kt-hindi": ["var(--font-tiro)", "serif"],
      },
      backgroundImage: {
        "forest-glow":
          "radial-gradient(ellipse 80% 60% at 20% 10%, rgba(197,160,89,0.18), transparent 55%), radial-gradient(ellipse 70% 50% at 90% 20%, rgba(74,93,78,0.35), transparent 50%), linear-gradient(165deg, #0b1f18 0%, #143028 42%, #1a3c32 100%)",
        "gold-sheen":
          "linear-gradient(120deg, transparent 20%, rgba(197,160,89,0.12) 45%, transparent 70%)",
        "motif-dots":
          "radial-gradient(circle at 1px 1px, rgba(197,160,89,0.14) 1px, transparent 0)",
      },
      backgroundSize: {
        motif: "28px 28px",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(197,160,89,0.25), 0 24px 60px rgba(0,0,0,0.35)",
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
