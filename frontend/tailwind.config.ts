import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "#DFECC6",
        ink: {
          DEFAULT: "#000000",
          soft: "#929292",
          muted: "#6F6F6F",
          faint: "#B5B5B5",
        },
        caption: "#485C11",
        sage: {
          DEFAULT: "#DFECC6",
          deep: "#8E9C78",
        },
        accent: {
          primary: "#000000",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F8FAFC",
        },
        border: {
          DEFAULT: "#E5E7EB",
          subtle: "#F1F5F9",
        },
      },
    },
  },
  plugins: [],
};

export default config;

