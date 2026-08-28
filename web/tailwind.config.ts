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
        primary: "#F3BA2F",
        secondary: "#1E2329",
        gold: { DEFAULT: "#F3BA2F", dark: "#D8A800", light: "#FFF0B3" },
        crypto: {
          bg: "#0B0E11",
          card: "#1E2329",
          border: "#2B3139",
          muted: "#848E9C",
          green: "#0ECB81",
          red: "#F6465D",
          cyan: "#00D1FF",
        },
      },
    },
  },
  plugins: [],
};
export default config;
