/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F3E9DD',
        rose: '#8D555B',
        beige: '#D9BFAE',
        sage: '#465747',
        brown: '#583D3C',
        ink: '#2C1810',
        papercard: '#FFFDF9',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 24px rgba(88, 61, 60, 0.12)',
        deeper: '0 14px 36px rgba(88, 61, 60, 0.20)',
      },
    },
  },
  plugins: [],
}
