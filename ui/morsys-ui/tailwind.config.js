/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        aquamarine: {
          DEFAULT: '#6AF2C9',
          darkest: '#004F3D'
        },
        morsys: {
          primary: '#D93600', // Naranja Industrial Pulido
          bg: 'var(--color-bg)',
          surface: 'var(--color-surface)',
          header: 'var(--color-header)',
          text: 'var(--color-text)',
          muted: 'var(--color-muted)',
          border: 'var(--color-border)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
