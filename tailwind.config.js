/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        graphite: '#17151B',
        plum: '#221F28',
        'plum-hi': '#2B2733',
        bone: '#E9E4D8',
        ash: '#8C8794',
        rule: '#3A3542',
        amber: '#F0A43A',
        verdigris: '#4E9E8F',
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        cipher: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        meta: ['0.875rem', { lineHeight: '1.4' }],
        body: ['1.0625rem', { lineHeight: '1.6' }],
        lead: ['1.3125rem', { lineHeight: '1.5' }],
        h3: ['1.6875rem', { lineHeight: '1.2' }],
        h2: ['2.25rem', { lineHeight: '1.1' }],
      },
      maxWidth: {
        page: '1200px',
        prose: '68ch',
      },
    },
  },
  plugins: [],
};
