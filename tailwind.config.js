/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        lagoon: {
          400: '#24c6dc',
          500: '#14a8c7',
          600: '#0d88a8'
        },
        sand: {
          100: '#fdf6e4',
          200: '#f5e3ba',
          300: '#e8c78a'
        },
        blossom: {
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e'
        }
      }
    }
  },
  plugins: []
};
