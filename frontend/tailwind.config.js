/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142B4A',
          50: '#EEF3F9',
          100: '#D4E1F0',
          600: '#1D3E69',
          700: '#142B4A',
          800: '#0E1F36',
          900: '#091424',
        },
        brand: {
          DEFAULT: '#2878E5',
          50: '#EBF3FE',
          100: '#D1E4FC',
          500: '#2878E5',
          600: '#1C62C4',
          700: '#154D9C',
        },
        accent: {
          DEFAULT: '#F59E0B',
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706',
        },
        surface: '#F7F9FC',
        ink: '#202B3C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
