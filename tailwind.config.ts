import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0A0F0D",
        panel: "#111813",
        panel2: "#182019",
        border: "#233029",
        text: "#EAF1EC",
        muted: "#8AA096",
        pitch: {
          DEFAULT: "#2F9E63",
          bright: "#4ADE80",
          deep: "#1B5E3A"
        },
        chalk: "#F2F0E6",
        amber: "#E0A458",
        danger: "#E5484D"
      },
      fontFamily: {
        display: [
          "Arial Narrow",
          "Helvetica Neue Condensed",
          "Roboto Condensed",
          "Segoe UI",
          "system-ui",
          "sans-serif"
        ],
        body: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif"
        ],
        mono: ["ui-monospace", "SF Mono", "Consolas", "monospace"]
      },
      backgroundImage: {
        "pitch-lines":
          "repeating-linear-gradient(90deg, rgba(242,240,230,0.02) 0px, rgba(242,240,230,0.02) 1px, transparent 1px, transparent 64px)"
      }
    }
  },
  plugins: []
};

export default config;
