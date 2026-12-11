import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // COREX design tokens — deep teal + warm amber
        primary: {
          DEFAULT: '#1a5f7a',
          50:  '#edf6f9',
          100: '#d0eaf3',
          200: '#a0d5e7',
          300: '#6fbdda',
          400: '#3ea6cc',
          500: '#1a5f7a',
          600: '#154e65',
          700: '#103d50',
          800: '#0b2c3b',
          900: '#061b25',
        },
        accent: {
          DEFAULT: '#e8a020',
          50:  '#fdf6e7',
          100: '#faeaca',
          200: '#f4d495',
          300: '#eebf5f',
          400: '#e8a020',  // main
          500: '#c4860f',
          600: '#a06c0a',
          700: '#7c5307',
          800: '#583a04',
          900: '#342202',
        },
        surface: {
          DEFAULT: '#ffffff',
          muted:   '#f4f7f9',
          border:  '#e1e8ed',
        },
        status: {
          success: '#16a34a',
          warning: '#d97706',
          error:   '#dc2626',
          info:    '#0284c7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        // 8px grid
        '0.5': '4px',
        '1':   '8px',
        '1.5': '12px',
        '2':   '16px',
        '3':   '24px',
        '4':   '32px',
        '5':   '40px',
        '6':   '48px',
      },
      borderRadius: {
        DEFAULT: '8px',
        sm:      '4px',
        md:      '8px',
        lg:      '12px',
        xl:      '16px',
      },
    },
  },
  plugins: [],
} satisfies Config;
