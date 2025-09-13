/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'field-green': '#2d5016',
        'pitch-green': '#3c6e20',
        'gold': '#ffd700',
        'silver': '#c0c0c0',
        'bronze': '#cd7f32',
      },
      backgroundImage: {
        'football-pitch': "linear-gradient(to bottom, #3c6e20, #2d5016)",
      }
    },
  },
  plugins: [],
}