import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#202438",
        cloud: "#F4F6FB",
        line: "#E4E8F3",
        violet: "#7164F4",
        blue: "#4C8DFF",
        mint: "#3ECF8E",
        softGreen: "#E8F8EF"
      },
      boxShadow: {
        card: "0 14px 28px rgba(33, 45, 74, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
