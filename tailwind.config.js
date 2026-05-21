/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#032110',
          gold: '#bf9c5c'
        },
        blue: {
          50: '#fdfbf7',
          100: '#f9f5ea',
          200: '#f0e6d1',
          300: '#e4d1b1',
          400: '#d5b98c',
          500: '#bf9c5c', // The gold color for main accents
          600: '#bf9c5c', // The gold color (replacing blue-600)
          700: '#032110', // The dark green color for hover/darker accents
          800: '#032110',
          900: '#032110',
          950: '#032110',
        },
      },
      fontFamily: {
        bebas: ['Bebas Neue', 'cursive'],
        inter: ['Inter', 'sans-serif'],
        disket: ['Disket Mono', 'monospace'],
        geist: ['Geist', 'sans-serif'],
        "geist-mono": ['Geist Mono', 'monospace'],
      },
      animation: {
        rainbow: "glow 2.5s linear infinite",
      },
      keyframes: {
        glow: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
      },
    },
  },
  plugins: [],
}
