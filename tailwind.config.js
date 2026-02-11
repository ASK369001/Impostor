/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: '#FF00FF',
          blue: '#4400FF',
          green: '#00FF00',
          purple: '#9D00FF',
        },
      },
      fontFamily: {
        funky: ['"Fredoka One"', 'cursive'],
      },
      animation: {
        'bounce-fast': 'bounce 0.5s infinite',
        'pulse-fast': 'pulse 0.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
