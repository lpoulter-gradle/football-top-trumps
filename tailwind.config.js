/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pastel-purple': '#E8DFF5',
        'pastel-pink': '#FCE1E4',
        'pastel-blue': '#DAEAF6',
        'pastel-mint': '#C6F7E2',
        'pastel-peach': '#FFE5CC',
        'pastel-lavender': '#E5DEFF',
        'pastel-yellow': '#FFF9C4',
        'pastel-coral': '#FFDDD2',
        'gold': '#FFD700',
        'silver': '#E5E5E5',
        'bronze': '#CD7F32',
      },
      backgroundImage: {
        'pastel-gradient': "linear-gradient(135deg, #E8DFF5 0%, #FCE1E4 25%, #DAEAF6 50%, #C6F7E2 75%, #FFE5CC 100%)",
        'soft-gradient': "linear-gradient(to bottom right, #E5DEFF, #DAEAF6)",
      }
    },
  },
  plugins: [],
}