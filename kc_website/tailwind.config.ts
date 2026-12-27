import type { Config } from "tailwindcss";

// Light theme: white page, Shuttle Gray sections and text, gold accents.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "#FFFFFF", // page background
        section: "#F2F4F7", // cards and sections (light shuttle tint)
        ink: "#1E2430", // main text
        shuttle: "#5F6672", // Shuttle Gray: secondary text
        line: "#E3E6EC", // soft borders
        navy: { DEFAULT: "#1E2430", card: "#F2F4F7", deep: "#E8EBF0" }, // text on gold buttons
        gold: { DEFAULT: "#A8781F", light: "#C9A55A", dark: "#8A6418", line: "rgba(168,120,31,0.35)" },
        "gold-soft": "#FBF4E4",
        crimson: "#B3263C", // from the KC ad palette: accent only
        emerald: "#1F7A5A",
        violet: "#4B2A7B",
        mist: "#5F6672",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "var(--font-tamil)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(90deg, #D9B66E 0%, #EBD59E 100%)",
        "card-gradient": "linear-gradient(180deg, #FFFFFF 0%, #F5F7FA 100%)",
        "hero-gradient": "linear-gradient(180deg, #FBF4E4 0%, #FFFFFF 70%)",
        "kc-stripe": "linear-gradient(90deg, #A8781F 0%, #B3263C 35%, #4B2A7B 65%, #1F7A5A 100%)",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(30,36,48,0.18), 0 2px 6px -2px rgba(30,36,48,0.06)",
        "card-hover": "0 22px 40px -16px rgba(30,36,48,0.25), 0 4px 10px -4px rgba(30,36,48,0.08)",
        gold: "0 10px 24px -8px rgba(168,120,31,0.55)",
      },
    },
  },
  plugins: [],
};
export default config;
