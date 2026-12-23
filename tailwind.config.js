/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        onyx: '#111111',
        charcoal: '#1F1F1F',
        deep: '#292929',
        crimson: '#DC2626',
        bright: '#FF6B6B',
        soft: '#F8F8F8',
        muted: '#A1A1AA',
        line: '#333333',
        amberwarn: '#F59E0B',
      },
      fontFamily: {
        display: ['var(--font-space)', 'sans-serif'],
        heading: ['var(--font-manrope)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 24px 60px -24px rgba(0,0,0,.65)',
        crimson: '0 12px 36px -12px rgba(220,38,38,.55)',
      },
    },
  },
  plugins: [],
};
