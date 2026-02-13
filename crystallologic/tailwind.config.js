/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        glass: "rgba(255, 255, 255, 0.90)",
        border: "#cbd5e1",
        accent: "#2563eb",
      },
      fontFamily: {
        mono: ['SF Mono', 'Segoe UI Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}