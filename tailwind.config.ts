/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1c1917",
          soft: "#44403c",
          faint: "#78716c",
        },
        paper: {
          DEFAULT: "#faf7f2",
          muted: "#f3efe8",
          line: "#e7e0d5",
        },
        brand: {
          DEFAULT: "#c2410c",
          soft: "#ea580c",
          warm: "#f97316",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      boxShadow: {
        card: "0 6px 24px -8px rgb(28 25 23 / 0.25)",
        soft: "0 2px 12px -4px rgb(28 25 23 / 0.15)",
      },
      keyframes: {
        "deal-in": {
          from: {
            opacity: "0",
            transform: "translate3d(-28px,-28px,0) scale(0.6) rotate(-12deg)",
          },
          to: { opacity: "1", transform: "translate3d(0,0,0) scale(1) rotate(0deg)" },
        },
      },
      animation: {
        "deal-in": "deal-in 0.3s cubic-bezier(0.2, 0.85, 0.3, 1.05) both",
      },
    },
  },
  plugins: [],
};
