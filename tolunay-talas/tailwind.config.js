/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080808',
        coal: '#111111',
        gold: { DEFAULT: '#C6A15B', light: '#E5CC91', deep: '#8C6E36' },
        snow: '#F5F5F5',
        ash: '#929292',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond Variable"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { label: '0.28em' },
      maxWidth: { shell: '84rem' },
      transitionTimingFunction: { lux: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
