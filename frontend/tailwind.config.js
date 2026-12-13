/** @type {import('tailwindcss').Config} */
// Catatan: jangan menimpa emerald/amber dengan satu nilai hex; itu menghapus seluruh skala (50–900).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palet utama: hijau hutan (gaya Donezo)
        brand: {
          50: '#effaf3', 100: '#d8f1e1', 200: '#b3e3c5', 300: '#7fcb9f', 400: '#4aaf79',
          500: '#2a9460', 600: '#1f7a4d', 700: '#18633f', 800: '#145032', 900: '#0f3d27', 950: '#0a2a1b',
        },
        canvas: '#eef1ef',
      },
      borderRadius: { '4xl': '2rem' },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui'] },
    },
  },
  plugins: [],
};
