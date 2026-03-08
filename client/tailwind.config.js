/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Orbitron"', 'ui-monospace', 'monospace'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        conflict: '#ef4444',
        politics: '#3b82f6',
        economy: '#f59e0b',
        technology: '#06b6d4',
        environment: '#22c55e',
        science: '#a855f7',
        sports: '#f97316',
        surface: 'rgba(12, 18, 35, 0.75)',
        'surface-solid': '#0c1223',
        'border-glow': 'rgba(56, 120, 200, 0.15)',
        'accent-cyan': '#38bdf8',
        'accent-pink': '#f472b6',
        void: '#06080f',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'slide-in-right': 'slideInRight 0.3s ease-out forwards',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        scan: 'scan 8s linear infinite',
      },
      keyframes: {
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scan: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100vh' },
        },
      },
    },
  },
  plugins: [],
}
