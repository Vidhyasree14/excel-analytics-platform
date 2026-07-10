/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAFAFA",
        "canvas-dark": "#0A0A10",
        surface: "#FFFFFF",
        "surface-dark": "#14141C",
        "surface-2": "#F4F4F6",
        "surface-2-dark": "#1B1B26",
        border: "#E7E7EC",
        "border-dark": "#26262F",
        ink: "#121218",
        "ink-dark": "#F1F1F4",
        muted: "#6B6B7A",
        "muted-dark": "#9A9AAB",
        primary: "#6D5EF9",
        "primary-2": "#8B7CFF",
        emerald: "#10B981",
        amber: "#F59E0B",
        rose: "#F43F5E",
        sky: "#0EA5E9",
        "rose-bg": "#FEE9EC",
        "rose-bg-dark": "#2B1620",
        "amber-bg": "#FEF3E2",
        "amber-bg-dark": "#2A2110",
        "emerald-bg": "#E4F7EF",
        "emerald-bg-dark": "#0F2A21",
      },
      fontFamily: {
        display: ["Manrope", "sans-serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(18,18,24,0.04), 0 8px 24px -12px rgba(18,18,24,0.10)",
        glow: "0 0 0 1px rgba(109,94,249,0.4), 0 8px 24px -8px rgba(109,94,249,0.45)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
}
