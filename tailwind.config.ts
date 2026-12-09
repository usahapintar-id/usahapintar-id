import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F8FAFC",
        paperDark: "#F1F5F9",
        surface: "#FFFFFF",
        ink: "#0F172A",
        forest: {
          DEFAULT: "#15803D",
          light: "#16A34A",
          dark: "#14532D",
          soft: "#ECFDF5",
        },
        ledger: "#DC2626",
        brass: {
          DEFAULT: "#B45309",
          soft: "#FFFBEB",
        },
        muted: "#64748B",
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Fraunces"', "sans-serif"],
        serif: ['"Fraunces"', "Georgia", "serif"],
        body: ['"Plus Jakarta Sans"', "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        stamp: "0 1px 2px rgba(15,23,42,0.04)",
        "stamp-md": "0 2px 6px rgba(15,23,42,0.05)",
        "stamp-lg": "0 8px 24px -6px rgba(15,23,42,0.10)",
        "stamp-brass": "0 4px 12px -4px rgba(180,83,9,0.16)",
        "stamp-forest": "0 6px 18px -6px rgba(21,128,61,0.20)",
        soft: "0 4px 16px -4px rgba(15,23,42,0.06)",
        card: "0 1px 2px rgba(15,23,42,0.04)",
        "card-hover": "0 4px 12px -2px rgba(15,23,42,0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
