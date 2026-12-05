/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fff8ec",
          100: "#ffecc7",
          200: "#ffd68f",
          300: "#fdc157",
          400: "#fbae38",
          500: "#faa61a",
          600: "#e8920a",
          700: "#c27908",
          800: "#9c6106",
          900: "#754904",
        },
        secondary: {
          50: "#f0ebff",
          100: "#e1d7ff",
          200: "#c3afff",
          300: "#a587ff",
          400: "#8A63FF",
          500: "#7a52e6",
          600: "#6a41cc",
          700: "#5a30b2",
          800: "#4a1f98",
          900: "#3a0e7e",
        },
        surface: {
          DEFAULT: "#F8F8FC",
          dark: "#0f0f1a",
        },
        border: {
          DEFAULT: "#ECECF5",
          dark: "#2a2a3d",
        },
        hover: "#FFF3DC",
        success: "#10B981",
        danger: "#EF4444",
        warning: "#F59E0B",
        info: "#3B82F6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
        "3xl": "20px",
      },
      boxShadow: {
        soft: "0 2px 15px -3px rgba(250,166,26,0.08), 0 4px 6px -2px rgba(250,166,26,0.04)",
        card: "0 1px 3px 0 rgba(0,0,0,0.05), 0 1px 2px 0 rgba(0,0,0,0.04)",
        "card-hover":
          "0 10px 25px -5px rgba(250,166,26,0.12), 0 4px 6px -2px rgba(250,166,26,0.06)",
        modal: "0 25px 50px -12px rgba(0,0,0,0.15)",
        sidebar: "4px 0 15px -3px rgba(0,0,0,0.05)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
        "pulse-soft": "pulseSoft 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
      },
    },
  },
  plugins: [],
};
