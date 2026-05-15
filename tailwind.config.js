/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        n: {
          bg:      '#070f1b',
          surface: '#0d1a2d',
          card:    '#0f2035',
          border:  '#1a3050',
          muted:   '#335075',
          text:    '#e2e8f0',
          subtle:  '#94a3b8',
          cyan:    '#22d3ee',
          green:   '#10b981',
          gold:    '#f59e0b',
          red:     '#ef4444',
          blue:    '#3b82f6',
          purple:  '#8b5cf6',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in':  'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'bounce-dot': 'bounceDot 1.2s infinite ease-in-out',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:   { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        bounceDot: { '0%,80%,100%': { transform: 'scale(0)' }, '40%': { transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}
