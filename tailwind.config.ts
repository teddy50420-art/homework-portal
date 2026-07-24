import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        board: "#2B3A32",       // 黑板深綠
        boardline: "#3E5347",   // 板溝邊框
        chalk: "#F4F1E6",       // 粉筆白
        marker: "#F2C14E",      // 螢光筆黃(強調色)
        clip: "#D96C4C",        // 迴紋針橘紅(次強調)
        paper: "#FBF8F1",       // 紙張底色
        ink: "#26302A",         // 內文墨色
      },
      fontFamily: {
        display: ["'Zhi Mang Xing'", "'Noto Sans TC'", "cursive"],
        body: ["'Noto Sans TC'", "system-ui", "sans-serif"],
        mono: ["'Space Mono'", "monospace"],
      },
      boxShadow: {
        card: "4px 4px 0 rgba(43,58,50,0.15)",
        pin: "0 6px 14px rgba(0,0,0,0.18)",
      },
    },
  },
  plugins: [],
};
export default config;
