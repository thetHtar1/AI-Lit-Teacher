import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#f6f1e7",
          deep: "#efe6d6",
        },
        ink: {
          DEFAULT: "#1c2430",
          soft: "#4a5568",
        },
        pine: {
          DEFAULT: "#1f6a4a",
          dark: "#164e37",
        },
        clay: "#9c4329",
        gold: "#8a5a12",
        indigo: "#2c4c7c",
        line: "#e2d8c8",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28, 36, 48, 0.04), 0 12px 32px rgba(28, 36, 48, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
