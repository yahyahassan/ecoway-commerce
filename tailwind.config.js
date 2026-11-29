/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        eco: { dark: '#542C42', main: '#8E4E6D', light: '#A95F7E', lighter: '#D994AA', pale: '#F6DCE4', paleLight: '#FFF5F7' },
        accent: { gold: '#D9B36C', green: '#B86E8A' },
        bg: { dark: '#542C42', light: '#FFFAF9' },
      },
      fontFamily: { arabic: ['Cairo', 'sans-serif'], english: ['DM Sans', 'sans-serif'] },
      animation: { 'fade-in': 'fadeIn .6s ease-out forwards', 'slide-up': 'slideUp .7s ease-out forwards', 'scale-in': 'scaleIn .5s ease-out forwards', float: 'float 3s ease-in-out infinite' },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(30px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { '0%': { opacity: '0', transform: 'scale(.9)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [],
};
