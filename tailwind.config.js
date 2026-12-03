/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Brooklyn Hub design tokens (same values as the design canvas).
      colors: {
        brand: {
          DEFAULT: '#0B6E4F',
          50: '#F2F8F5',
          100: '#E4F1EC',
          200: '#C3E0D3',
          600: '#0E8A63',
          700: '#0B6E4F',
          800: '#08523B',
          900: '#063D2C',
        },
        ink: {
          DEFAULT: '#14201C', // text, dark bands
          soft: '#3E4A45', // secondary text
          muted: '#5B6661', // tertiary text (passes 4.5:1 on white)
          line: '#45524D', // borders on dark bands
          mist: '#C9D1CD', // light text on dark bands
        },
        surface: {
          DEFAULT: '#F4F5F4', // page background
          field: '#F1F3F2', // inputs, image wells
          line: '#E3E6E4', // hairlines, card borders
          border: '#D3D8D5', // control borders
          strong: '#C5CBC8',
        },
        flash: '#F5C542', // flash-sale yellow (timer chips)
        sale: {
          DEFAULT: '#B83A10', // stock bars, badges
          100: '#FCEBDD', // discount badge background
          text: '#8F2D0C', // discount badge text
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
