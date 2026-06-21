/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F4EC",
        panel: "#FFFFFF",
        sage: "#DCE6DA",
        sageDark: "#C3D4C0",
        ink: "#2B2B28",
        inkSoft: "#5C5B54",
        primary: {
          DEFAULT: "#2F5D4E",
          dark: "#1F4438",
          light: "#3F7A5C",
        },
        accent: {
          DEFAULT: "#C4762E",
          dark: "#A35F1F",
          light: "#E0934A",
        },
        danger: "#B23A2E",
        border: "#C9D6C5",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        card: "14px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(43,43,40,0.06), 0 4px 12px rgba(43,43,40,0.06)",
        stamp: "inset 0 0 0 1.5px #C9D6C5",
      },
    },
  },
  plugins: [],
};
