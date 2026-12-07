/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#B5121A',
          dark: '#8B0E14',
          maroon: '#7D1216',
          deep: '#600B0F',
          soft: '#FEECEE',
          tint: '#FFF7F7',
        },
        surface: {
          DEFAULT: '#FAFAF8',
          card: '#FFFFFF',
          muted: '#F5F5F4',
          border: '#E8E8E8',
        },
        ink: {
          DEFAULT: '#141414',
          muted: '#6B6B6B',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', '"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Manrope"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        ar: ['"Tajawal"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        card: '0 1px 1px rgba(0,0,0,0.02), 0 8px 24px -8px rgba(0,0,0,0.06)',
        elevated: '0 1px 1px rgba(0,0,0,0.02), 0 8px 24px -8px rgba(0,0,0,0.10), 0 24px 56px -20px rgba(181,18,26,0.18)',
        brand: '0 18px 40px -15px rgba(181,18,26,0.45)',
      },
    },
  },
  plugins: [],
};
