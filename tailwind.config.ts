import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/ui/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        beetroot: {
          50: "#fff5f8",
          100: "#ffe6ee",
          200: "#ffbfd4",
          300: "#ff93b6",
          400: "#ff5d92",
          500: "#d7366b",
          600: "#a71c4e",
          700: "#7d123a",
          800: "#550a26",
          900: "#2a0413",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)"],
        sans: ["var(--font-inter)"],
      },
      maxWidth: {
        wrap: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;

