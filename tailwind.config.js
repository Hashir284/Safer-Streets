/** @type {import('tailwindcss').Config} */
/*
 * SafeRoute Karachi — ONYX + CRIMSON design tokens.
 * Closed palette: onyx/charcoal/deep surfaces, crimson + bright accents,
 * soft/white text, muted secondary text, line hairlines, amber warnings only.
 */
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
      maxWidth: {
        shell: '1440px',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      boxShadow: {
        premium: '0 24px 60px -24px rgba(0,0,0,.65)',
        crimson: '0 12px 36px -12px rgba(220,38,38,.55)',
        lift: '0 32px 80px -32px rgba(0,0,0,.8)',
        insetline: 'inset 0 1px 0 rgba(255,255,255,.06)',
        glowsoft: '0 0 0 1px rgba(220,38,38,.35), 0 18px 48px -18px rgba(220,38,38,.45)',
      },
      letterSpacing: {
        eyebrow: '0.22em',
        mega: '-0.035em',
      },
      transitionTimingFunction: {
        cinematic: 'cubic-bezier(.22,1,.36,1)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'drawer-in': {
          from: { opacity: '0', transform: 'translateX(28px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(.97) translateY(10px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'fade-up': 'fade-up .7s cubic-bezier(.22,1,.36,1) both',
        'drawer-in': 'drawer-in .38s cubic-bezier(.22,1,.36,1) both',
        'scale-in': 'scale-in .38s cubic-bezier(.22,1,.36,1) both',
      },
    },
  },
  plugins: [],
};
