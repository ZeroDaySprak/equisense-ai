import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cherry Cola + Hibiscus Tonic brand palette
        cherry: {
          DEFAULT: "#7C0116",
          50: "#FDF2F4",
          100: "#FAE0E5",
          200: "#F4B8C4",
          300: "#EC8397",
          400: "#E04D68",
          500: "#CC2244",
          600: "#A81535",
          700: "#7C0116",   // Cherry Cola primary
          800: "#5E0111",
          900: "#40000C",
          950: "#250007",
        },
        hibiscus: {
          DEFAULT: "#E0A4B0",
          50: "#FDF6F8",
          100: "#FAEDF1",
          200: "#F4D8E0",
          300: "#ECC0CB",
          400: "#E0A4B0",   // Hibiscus Tonic primary
          500: "#D4889A",
          600: "#C26A7F",
          700: "#A84F65",
          800: "#84384E",
          900: "#60253A",
          950: "#401828",
        },
        // Dark backgrounds
        bg: {
          primary: "#0A0608",
          secondary: "#120B0E",
          tertiary: "#1A0F13",
          card: "#1E1217",
          border: "#2D1820",
          input: "#170D10",
          hover: "#231519",
        },
        // Text
        text: {
          primary: "#F5E8EC",
          secondary: "#C4A8B0",
          muted: "#8A6570",
          faint: "#5A404A",
        },
        // Status colors (keeping semantic but in palette family)
        success: "#2DD4A8",
        warning: "#E0A430",
        danger: "#FF4D6D",
        info: "#E0A4B0",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "JetBrains Mono", "monospace"],
        display: ["Inter", "sans-serif"],
      },
      backgroundImage: {
        "cherry-gradient": "linear-gradient(135deg, #7C0116 0%, #3D000B 100%)",
        "hibiscus-gradient": "linear-gradient(135deg, #E0A4B0 0%, #C26A7F 100%)",
        "card-gradient": "linear-gradient(180deg, #1E1217 0%, #120B0E 100%)",
        "hero-gradient": "radial-gradient(ellipse at 50% 0%, #3D0010 0%, #0A0608 60%)",
      },
      boxShadow: {
        cherry: "0 0 30px rgba(124, 1, 22, 0.3)",
        hibiscus: "0 0 20px rgba(224, 164, 176, 0.15)",
        card: "0 4px 24px rgba(0, 0, 0, 0.4)",
        glow: "0 0 40px rgba(124, 1, 22, 0.2)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-cherry": "pulsecherry 2s ease-in-out infinite",
        "spin-slow": "spin 3s linear infinite",
        shimmer: "shimmer 1.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        pulsecherry: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(124, 1, 22, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(124, 1, 22, 0.6)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },
    },
  },
  plugins: [],
};

export default config;
