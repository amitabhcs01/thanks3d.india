/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#EA580C', // Thanks3D.india Vibrant Orange
          secondary: '#F97316', // Warm Orange Accent
          dark: '#111827', // Charcoal Black
          light: '#FFF7ED', // Soft Orange Tint
        },
      },
    },
  },
  plugins: [],
};
