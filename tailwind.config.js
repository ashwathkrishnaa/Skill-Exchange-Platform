/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f1fe',
          100: '#e9e3fd',
          200: '#d5c9fb',
          300: '#b8a1f7',
          400: '#9b76f2',
          500: '#834cea',
          600: '#712bdc',
          700: '#6020c0',
          800: '#511b9e',
          900: '#431780',
          950: '#2b0d5c',
        },
        surface: {
          light: '#ffffff',
          dark: '#0f172a'
        }
      },
      animation: {
        'gradient-x': 'gradient-x 15s ease infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center',
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center',
          },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
