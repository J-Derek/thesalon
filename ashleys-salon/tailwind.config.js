/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--clr-primary)',
        'primary-light': 'var(--clr-primary-light)',
        accent: 'var(--clr-accent)',
        surface: 'var(--clr-surface)',
        bg: 'var(--clr-bg)',
        border: 'var(--clr-border)',
        muted: 'var(--clr-muted)',
        'brand-text': 'var(--clr-text)',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      animation: {
        'bounce-slow': 'bounce 3s infinite',
      }
    },
  },
  plugins: [],
}
