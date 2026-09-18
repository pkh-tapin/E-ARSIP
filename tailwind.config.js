/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        themeGreen: '#16a34a',
        themeGreenLight: '#4ade80',
        themeOrange: '#f97316',
        themeOrangeLight: '#fb923c',
        themeWhite: '#ffffff',
        themeBg: '#f4f7f6',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}