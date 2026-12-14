/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Futuristic dark background palette ──
        dark: {
          950: '#050810',
          900: '#080d1a',
          800: '#0d1526',
          700: '#121d33',
          600: '#1a2740',
          500: '#223050',
          400: '#2e4068',
        },
        // ── Sensor accent colors ──
        humid: {
          DEFAULT: '#1fb65f',   // kelembapan hijau
          dim:     '#0e5c30',
          glow:    'rgba(31,182,95,0.35)',
          soft:    'rgba(31,182,95,0.12)',
        },
        temp: {
          DEFAULT: '#4cc7f4',   // suhu biru
          dim:     '#1a7fab',
          glow:    'rgba(76,199,244,0.35)',
          soft:    'rgba(76,199,244,0.12)',
        },
        // ── Mood colors ──
        mood: {
          dry:    '#ef4444',   // kering — merah
          ideal:  '#1fb65f',   // ideal  — hijau
          wet:    '#3b82f6',   // basah  — biru
          nodata: '#6b7280',   // no data — abu
        },
        // ── Keep legacy names (used in components) ──
        sage: {
          DEFAULT: '#A8BFA3',
          50:  '#F2F6F1', 100: '#E4EDE2', 200: '#C9DBC5',
          300: '#A8BFA3', 400: '#89A683', 500: '#6B8D64',
        },
        cream: {
          DEFAULT: '#F7F3E9',
          50: '#FDFCF8', 100: '#FAF8F1', 200: '#F7F3E9',
          300: '#F0E9D5', 400: '#E8DCC0',
        },
        forest: {
          DEFAULT: '#344E41',
          50: '#E8EDE9', 500: '#344E41', 600: '#283D33',
        },
        brown: { DEFAULT: '#9B7653', 600: '#604832' },
      },
      fontFamily: {
        nunito:  ['Nunito',  'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem', '3xl': '1.5rem', '4xl': '2rem',
      },
      boxShadow: {
        'card':        '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover':  '0 8px 40px rgba(0,0,0,0.6)',
        'soft':        '0 2px 15px rgba(0,0,0,0.3)',
        'humid':       '0 0 24px rgba(31,182,95,0.4)',
        'temp':        '0 0 24px rgba(76,199,244,0.4)',
        'glow-humid':  '0 0 40px rgba(31,182,95,0.3), 0 0 80px rgba(31,182,95,0.1)',
        'glow-temp':   '0 0 40px rgba(76,199,244,0.3), 0 0 80px rgba(76,199,244,0.1)',
      },
      animation: {
        'float':          'float 3s ease-in-out infinite',
        'float-slow':     'float 5s ease-in-out infinite',
        'pulse-soft':     'pulse-soft 2s ease-in-out infinite',
        'spin-slow':      'spin 4s linear infinite',
        'fade-in':        'fade-in-page 0.4s ease-out',
        'bounce-slow':    'bounce-slow 2s ease-in-out infinite',
        'zzz':            'zzz-rise 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px) rotate(-1deg)' },
          '50%':     { transform: 'translateY(-12px) rotate(1deg)' },
        },
        'pulse-soft': {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0.5' },
        },
        'bounce-slow': {
          '0%,100%': { transform: 'translateY(0)' },
          '50%':     { transform: 'translateY(-8px)' },
        },
        'zzz-rise': {
          '0%':   { transform: 'translateY(0) scale(0.8)', opacity: '0' },
          '30%':  { opacity: '1' },
          '100%': { transform: 'translateY(-28px) scale(1.2)', opacity: '0' },
        },
        'fade-in-page': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
