/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B0F14',
        'background-alt': '#0F141B',
        'surface-card': '#121821',
        'surface-elevated': '#161D28',
        'surface-border': '#1F2937',
        'surface-border-subtle': '#2A3649',
        
        // Brand & Accent Colors
        primary: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
          muted: '#1D4ED8',
          subtle: '#1E3A5F',
        },
        accent: {
          DEFAULT: '#60A5FA',
          soft: '#1E3A5F',
          glow: 'rgba(96, 165, 250, 0.15)',
        },
        
        // Typography Colors
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
        },
        
        // Semantic Indicators
        status: {
          success: '#22C55E',
          warning: '#F59E0B',
          error: '#F87171',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        card: '14px',
        DEFAULT: '8px',
        lg: '12px',
        xl: '14px',
        '2xl': '18px',
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(31, 41, 55, 0.6)',
        'card-hover': '0 8px 30px -4px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(96, 165, 250, 0.3)',
        glow: '0 0 25px -5px rgba(59, 130, 246, 0.3)',
      },
    },
  },
  plugins: [],
};

