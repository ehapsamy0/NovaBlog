import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2563eb",
          50: "#eff4ff",
          100: "#dbe7fe",
          200: "#c3d6fd",
          300: "#a5c0fc",
          400: "#7ca2f8",
          500: "#4f83f2",
          600: "#2563eb",
          700: "#1d4fd7",
          800: "#1e3fae",
          900: "#1e3487",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#0ea5e9",
          foreground: "#f0f9ff",
        },
        muted: "#e2e8f0",
        accent: "#0f172a",
      },
      boxShadow: {
        "soft-card": "0 20px 50px -20px rgba(37, 99, 235, 0.35)",
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.75rem",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.8" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-in-up": "fadeInUp 0.5s ease forwards",
        "pulse-glow": "pulseGlow 2.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
