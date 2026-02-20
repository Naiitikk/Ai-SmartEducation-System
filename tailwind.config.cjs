module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        primary: '#2563EB',
        secondary: '#60A5FA',
        accent: '#93C5FD',
        'navy-900': '#0f172a'
      },
      borderRadius: {
        '2xl': '1rem'
      },
      boxShadow: {
        glass: '0 8px 30px rgba(2,6,23,0.12)'
      },
      keyframes: {
        gradient: {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' }
        }
      },
      animation: {
        'gradient-x': 'gradient 8s ease infinite'
      }
    }
  },
  plugins: []
}
