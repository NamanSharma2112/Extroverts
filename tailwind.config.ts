import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          900: "#08050F",
          800: "#0D0818",
          700: "#140D24",
          600: "#1B1230",
          500: "#241740",
          400: "#33224F",
        },
        line: {
          DEFAULT: "#31234C",
          soft: "#241839",
          bright: "#4A3370",
        },
        cream: {
          DEFAULT: "#F6F3FF",
          dim: "#CFC5E8",
          muted: "#9C8FBC",
          faint: "#6E6288",
        },
        violet: {
          DEFAULT: "#7C3AED",
          soft: "#9F67F5",
          deep: "#5B21B6",
        },
        fuchsia: {
          DEFAULT: "#D946EF",
          soft: "#E888F7",
        },
        hot: {
          DEFAULT: "#FF3D8B",
          soft: "#FF7AAE",
        },
        gold: {
          DEFAULT: "#FFC24B",
          soft: "#FFD98A",
        },
        good: {
          DEFAULT: "#34D399",
          deep: "#059669",
        },
        bad: {
          DEFAULT: "#FF5470",
          soft: "#FF8C9E",
          deep: "#B91C3C",
        },
      },
      backgroundImage: {
        "brand-grad":
          "linear-gradient(115deg, #7C3AED 0%, #D946EF 52%, #FF3D8B 100%)",
        "brand-grad-soft":
          "linear-gradient(115deg, rgba(124,58,237,0.16) 0%, rgba(217,70,239,0.16) 52%, rgba(255,61,139,0.16) 100%)",
      },
      boxShadow: {
        glow: "0 10px 40px -12px rgba(217, 70, 239, 0.55)",
        "glow-lg": "0 18px 60px -14px rgba(217, 70, 239, 0.65)",
        card: "0 24px 60px -30px rgba(0, 0, 0, 0.9)",
        "focus-ring": "0 0 0 3px rgba(217, 70, 239, 0.28)",
        "focus-ring-bad": "0 0 0 3px rgba(255, 84, 112, 0.26)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-in-right": {
          from: { opacity: "0", transform: "translateX(28px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in-left": {
          from: { opacity: "0", transform: "translateX(-28px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(-14px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-7px)" },
          "40%": { transform: "translateX(6px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(3px)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "33%": { transform: "translate3d(3%, -4%, 0) scale(1.06)" },
          "66%": { transform: "translate3d(-3%, 3%, 0) scale(0.97)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.82)" },
          "60%": { transform: "scale(1.04)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "sweep-x": {
          from: { transform: "translateX(-110%)" },
          to: { transform: "translateX(210%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,0.8,0.3,1) both",
        "fade-in": "fade-in 0.45s ease both",
        "slide-in-right": "slide-in-right 0.38s cubic-bezier(0.22,0.8,0.3,1) both",
        "slide-in-left": "slide-in-left 0.38s cubic-bezier(0.22,0.8,0.3,1) both",
        "toast-in": "toast-in 0.32s cubic-bezier(0.22,0.8,0.3,1) both",
        shake: "shake 0.42s ease-in-out both",
        drift: "drift 26s ease-in-out infinite",
        "pop-in": "pop-in 0.5s cubic-bezier(0.22,1.2,0.4,1) both",
        "sweep-x": "sweep-x 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
