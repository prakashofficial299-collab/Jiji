/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#fbfbfa",
        "paper-dark": "#f3f3f0",
        ink: "#0f172a",
        "ink-muted": "#475569",
        "ink-faint": "#94a3b8",
        brand: {
          teal: "#0d9488",
          "teal-dark": "#0f766e",
          amber: "#d97706",
          navy: "#0f172a",
        }
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Geist Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
