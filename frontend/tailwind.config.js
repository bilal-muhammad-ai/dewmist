/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#087DE0",
          deep: "#123B91",
          cyan: "#19C5F3",
          green: "#16B84B",
          yellow: "#F9D900",
        },
        mist: {
          50: "#f4f7f6",
          100: "#e4eeea",
          700: "#2f5d50",
          900: "#1b332c",
        },
      },
      fontFamily: {
        sans: ["Noto Sans Arabic", "Noto Nastaliq Urdu", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Noto Nastaliq Urdu", "Noto Sans Arabic", "serif"],
      },
      screens: {
        tablet: "768px",
        desktop: "1200px",
      },
    },
  },
  plugins: [],
}
