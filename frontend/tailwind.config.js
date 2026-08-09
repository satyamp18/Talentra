/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#F5F3EE',
          secondary: '#EFEEE8',
        },
        surface: '#FAF9F6',
        card: '#F9F8F4',
        border: '#DDDAD1',
        primary: {
          text: '#20231F',
          brand: '#315C4A',
        },
        secondary: {
          text: '#676A63',
          brand: '#718D68',
        },
        muted: '#92958D',
        accent: '#C9963E',
        status: {
          success: '#4F7D5A',
          warning: '#C58A32',
          danger: '#B65C5C',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        display: ['Manrope', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 2px 8px rgba(32, 35, 31, 0.04)',
        card: '0 4px 16px rgba(49, 92, 74, 0.05)',
      }
    },
  },
  plugins: [],
}
