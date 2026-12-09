/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sapphire: {
          dark: '#0A1D36',
          deep: '#102B50',
          royal: '#174A85',
          blue: '#1A5FC2',
          light: '#2B72CA',
          ice: '#EBF3FC'
        },
        gold: {
          DEFAULT: '#C6A15B',
          light: '#E5C378',
          pale: '#FDF8ED',
          dark: '#9D7B38'
        },
        charcoal: {
          DEFAULT: '#202A35',
          light: '#334155'
        },
        'light-grey': '#F5F7FA',
        'border-grey': '#E2E8F0',
      },
      fontFamily: {
        serifBrand: ['Marcellus', 'Cormorant Garamond', 'Playfair Display', 'serif'],
        heading: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Outfit', 'Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        marcellus: ['Marcellus', 'serif'],
        playfair: ['Playfair Display', 'Georgia', 'serif'],
        outfit: ['Outfit', 'sans-serif'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        'sapphire-sm': '0 2px 4px rgba(16, 43, 80, 0.04)',
        'sapphire-md': '0 6px 18px rgba(16, 43, 80, 0.08)',
        'sapphire-lg': '0 14px 34px rgba(16, 43, 80, 0.12)',
        'sapphire-xl': '0 24px 50px rgba(16, 43, 80, 0.18)',
        'gold': '0 10px 25px rgba(198, 161, 91, 0.35)',
      }
    },
  },
  plugins: [],
}
