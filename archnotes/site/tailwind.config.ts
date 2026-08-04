import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forge: {
          teal: '#0F766E',
          amber: '#F59E0B',
          slate: '#0F172A',
          surfaceLight: '#F8FAFC',
          surfaceDark: '#020617',
        },
      },
      fontFamily: {
        display: ['Geist', 'Satoshi', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      typography: () => ({
        forge: {
          css: {
            '--tw-prose-links': '#0F766E',
            '--tw-prose-bold': '#0F172A',
            a: { textDecoration: 'none', fontWeight: '600' },
            'a:hover': { textDecoration: 'underline' },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
