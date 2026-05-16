/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        trendyol: {
          orange: '#F27A1A',
          'orange-dark': '#E06510',
          light: '#FFF3E8',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
