import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        surface2: "rgb(var(--surface2) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        mute: "rgb(var(--mute) / <alpha-value>)",
        navy: { 950: "#070b1f", 900: "#0b1230", 800: "#111a44", 700: "#18235c" },
        violet: { DEFAULT: "#7c5cff", 400: "#9b82ff", 500: "#7c5cff", 600: "#6845f0" },
        electric: { DEFAULT: "#2ea0ff", 500: "#2ea0ff" },
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"] },
      boxShadow: { glow: "0 10px 40px -10px rgba(124,92,255,.45)" },
    },
  },
  plugins: [],
};
export default config;
