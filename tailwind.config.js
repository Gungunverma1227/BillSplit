/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F5FF',
          100: '#E0EBFF',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
          800: '#1E3A8A',
          900: '#172554',
          dark: '#0B192C',
        },
        beige: {
          50: '#FCFBF8',
          100: '#F7F3EC',
          200: '#EFE7DA',
          300: '#E3D6C2',
          400: '#CDB99F',
          500: '#B09778',
          600: '#8E7356',
          700: '#6E563F',
          800: '#4E3C2B',
          900: '#2E2217',
          surface: '#FDFBF7',
          card: '#F8F4ED',
          border: '#E8DDCF'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(30, 58, 138, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'elevated': '0 12px 32px -4px rgba(30, 58, 138, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
