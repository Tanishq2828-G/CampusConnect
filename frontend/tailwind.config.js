/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        au: {
          navy: '#252F4D',
          'navy-dark': '#1A2238',
          'navy-light': '#334168',
          red: '#C82035',
          'red-dark': '#A6182A',
          'red-light': '#E03349',
          grey: '#F4F4F5',
          border: '#E2E5EC',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px rgba(37, 47, 77, 0.08)',
        'card-hover': '0 14px 40px rgba(37, 47, 77, 0.14)',
        nav: '0 10px 35px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
