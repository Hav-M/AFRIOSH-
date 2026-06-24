module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // ── Design tokens ──────────────────────────────────────────────
      // Brand palette (exact hex values — migrating arbitrary `[#hex]`
      // classes to these tokens is visually lossless).
      colors: {
        navy: '#060e67',
        'navy-light': '#0a1480',
        'navy-deep': '#081284',
        accent: '#fa7304',
        'accent-hover': '#e86600',
        'accent-dark': '#e56800',
        danger: '#fa1823',
        sky: '#c7dbf4',
        info: '#60a5fa',
        steel: '#a8c0e8',
        royal: '#1a3bcc',
        mist: '#e8f2ff',
        blue: '#1d4ed8',
        // Admin/light-surface neutrals (the recurring ones)
        line: '#dde5f0',
        surface: '#f8faff',
        'surface-alt': '#f4f7fc',
      },
      fontFamily: {
        display: ['Unbounded', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(56, 189, 248, 0.18), 0 24px 80px rgba(15, 23, 42, 0.45)',
      },
      keyframes: {
        'loader-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.08)', opacity: '0.85' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'loader-pulse': 'loader-pulse 1.8s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
    },
  },
  plugins: [],
}
