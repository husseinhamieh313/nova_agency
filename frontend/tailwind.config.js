/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      // Room for a full-screen picture with text beside it.
      screens: { wide: { raw: '(min-width: 1024px) and (min-aspect-ratio: 7/5)' } },
      colors: {
        // Brand green. 400 is the logo green: a surface for black type.
        // 600 and darker are the only steps that pass AA as text on white.
        nova: {
          50: '#effef0',
          100: '#dcfcde',
          200: '#b3f8b8',
          300: '#7bf484',
          400: '#3cf24a',
          500: '#1fd42f',
          600: '#0c7a19',
          700: '#0a6315',
          800: '#084c11',
          900: '#06380d',
          950: '#031f07',
        },
      },
      fontFamily: {
        sans: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Anybody Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl: '8px', '2xl': '10px', '3xl': '12px' },
      transitionTimingFunction: { nova: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
  plugins: [],
};
