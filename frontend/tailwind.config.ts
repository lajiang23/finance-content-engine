import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-deep": "#0b0f1a",
        "bg-card": "#111625",
        "bg-surface": "#181f30",
        gold: "#d4a853",
        blue: "#3b82f6",
        "text-primary": "#e8ebf2",
        "text-secondary": "#9ca3b8",
        "text-muted": "#5c647c",
        green: "#22c55e",
        red: "#ef4444",
      },
      fontFamily: {
        heading: ["'Noto Serif SC'", "serif"],
        body: ["'PingFang SC'", "'Noto Sans SC'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
