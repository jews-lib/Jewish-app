import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--c-bg) / <alpha-value>)",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        surface2: "rgb(var(--c-surface2) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        muted: "rgb(var(--c-muted) / <alpha-value>)",
        line: "rgb(var(--c-line) / <alpha-value>)",
        gold: {
          DEFAULT: "rgb(var(--c-gold) / <alpha-value>)",
          soft: "rgb(var(--c-gold-soft) / <alpha-value>)",
        },
        olive: "rgb(var(--c-olive) / <alpha-value>)",
        wine: "rgb(var(--c-wine) / <alpha-value>)",
        blue: "rgb(var(--c-blue) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        hebrew: ["var(--font-hebrew)", "var(--font-torah)", "serif"],
        torah: ["var(--font-torah)", "var(--font-hebrew)", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgb(20 24 18 / 0.04), 0 12px 32px -18px rgb(20 24 18 / 0.18)",
        lift: "0 2px 4px rgb(20 24 18 / 0.05), 0 24px 48px -24px rgb(20 24 18 / 0.28)",
        inset: "inset 0 1px 0 rgb(255 255 255 / 0.35)",
      },
      backgroundImage: {
        "paper-grain":
          "radial-gradient(rgb(var(--c-gold) / 0.055) 0.7px, transparent 0.7px), radial-gradient(rgb(var(--c-ink) / 0.025) 0.7px, transparent 0.7px)",
        "hero-glow":
          "radial-gradient(ellipse 80% 60% at 70% 0%, rgb(var(--c-gold) / 0.16), transparent 60%), radial-gradient(ellipse 60% 50% at 0% 100%, rgb(var(--c-olive) / 0.12), transparent 60%)",
      },
      backgroundSize: {
        grain: "18px 18px, 24px 24px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-700px 0" },
          "100%": { backgroundPosition: "700px 0" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.4s ease both",
        shimmer: "shimmer 1.8s linear infinite",
        "soft-pulse": "soft-pulse 2.8s ease-in-out infinite",
      },
      transitionTimingFunction: {
        silk: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
