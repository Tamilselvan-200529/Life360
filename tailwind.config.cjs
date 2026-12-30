module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: '#52796F',
          50: '#F1F6F4',
          100: '#E2ECE8',
          200: '#C5DAD2',
          300: '#9CBDB0',
          400: '#729B8D',
          500: '#52796F',
          600: '#416159',
          700: '#354F52',
          800: '#2A3F42',
          900: '#1D2C2E'
        },
        ivory: {
          DEFAULT: '#F8F7F2',
          soft: '#F1EFE7',
          card: '#FFFFFF'
        },
        charcoal: {
          DEFAULT: '#202922',
          soft: '#4B574E',
          muted: '#6B776E'
        },
        gold: {
          DEFAULT: '#D4A373',
          soft: '#F4E8D9',
          dark: '#A97848'
        }
      },
      fontFamily: {
        display: ['"Fraunces"', '"Noto Sans Tamil"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(32, 41, 34, 0.05), 0 1px 3px rgba(32, 41, 34, 0.04)',
        card: '0 10px 30px -12px rgba(32, 41, 34, 0.08), 0 1px 3px rgba(32, 41, 34, 0.03)',
        glow: '0 18px 40px -16px rgba(82, 121, 111, 0.32)'
      }
    }
  }
}
