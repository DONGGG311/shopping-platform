/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 暖橙色主色调（类似闲鱼）
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fdd9a8',
          300: '#fcbf75',
          400: '#fba14a',
          500: '#fa8123',  // 主色
          600: '#ea6b0d',
          700: '#c2550a',
          800: '#9a4410',
          900: '#7c3910',
        },
        // 柔和粉色辅助色
        accent: {
          50: '#fef1f7',
          100: '#fee5f0',
          200: '#fecce6',
          300: '#ffa2ce',
          400: '#fe6eac',
          500: '#f83f8b',
          600: '#e81d67',
          700: '#ca0f4e',
          800: '#a71041',
          900: '#8b1238',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
