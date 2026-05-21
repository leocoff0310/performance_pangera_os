import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#EAEEDE", 100: "#D6DEC2", 200: "#C5D0B8", 400: "#A8B89C",
          600: "#7A8B6E", 800: "#4A5740",
        },
        ink: { DEFAULT: "#1A1A1A", 2: "#2C2C2A" },
        bg: { DEFAULT: "#EFEEE8", 2: "#E6E5DE" },
        muted: "#888780",
        amber: { 50: "#FAEEDA", 600: "#BA7517", 700: "#9A6014" },
      },
      fontFamily: {
        sans: ["Geist", "sans-serif"],
        serif: ["Instrument Serif", "serif"],
      },
      borderRadius: { "2xl": "20px", "3xl": "28px" },
    },
  },
} satisfies Config;
