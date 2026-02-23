import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-noto-sans)", "sans-serif"],
      },
      colors: {
        cream: "#F5F0E8",
        sage: "#8B9A7D",
        terracotta: "#C17F59",
        charcoal: "#2C2C2C",
      },
    },
  },
  plugins: [],
};
export default config;
