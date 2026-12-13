/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        kraft: {
          50: '#fbf8f3',
          100: '#f5eee2',
          200: '#eadac3',
          300: '#ddc09c',
          400: '#ce9e6d',
          500: '#c2844c',
          600: '#b46f40',
          700: '#965836',
          800: '#7a4831',
          900: '#643c2b',
        },
      },
    },
  },
  plugins: [],
}
