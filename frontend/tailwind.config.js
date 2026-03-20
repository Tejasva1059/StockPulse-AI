/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Zerodha-inspired dark theme
        'primary': '#00D09C', // Zerodha green
        'secondary': '#387ED1', // Blue accent
        'danger': '#E31C25', // Red
        'warning': '#F5A623', // Orange/Yellow
        'dark': {
          '900': '#000000',
          '800': '#0A0A0A',
          '700': '#111111',
          '600': '#1A1A1A',
          '500': '#222222',
          '400': '#333333',
          '300': '#444444',
        },
        'gray': {
          '100': '#F5F5F5',
          '200': '#EEEEEE',
          '300': '#E0E0E0',
          '400': '#BDBDBD',
          '500': '#9E9E9E',
          '600': '#757575',
          '700': '#616161',
          '800': '#424242',
        }
      },
      fontFamily: {
        'sans': ['Manrope', 'Space Grotesk', 'Segoe UI', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
