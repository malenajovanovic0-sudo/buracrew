import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',   // 320px+  mobile
        sm: '1.25rem',     // 640px+
        md: '1.5rem',      // 768px+  tablet
        lg: '2rem',        // 1024px+ laptop
        xl: '2.5rem',      // 1280px+
        '2xl': '2rem',     // 1400px+ capped
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1400px',
      }
    },
    screens: {
      // Mobile-first breakpoints
      xs: '360px',    // small phones (baseline)
      sm: '640px',    // large phones
      md: '768px',    // tablets
      lg: '1024px',   // laptops / small desktops
      xl: '1280px',   // standard desktops
      '2xl': '1440px', // large desktops
      '3xl': '1920px', // 4K / ultra-wide
    },
    extend: {
      fontFamily: {
        sans: ['Clash Grotesk', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        'montserrat': ['Montserrat', 'sans-serif'],
      },
      colors: {
        orange: {
          DEFAULT: '#F15A22',
          light: '#F15A22/80',
          dark: '#D34111',
        },
        navy: {
          DEFAULT: '#2A3953',
          light: '#2A3953/80',
          dark: '#1A2438',
        },
        ocean: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        border: '#E5E5E5',
        input: '#FFFFFF',
        ring: '#F15A22',
        background: '#FFFFFF',
        foreground: '#000000',
        primary: {
          DEFAULT: '#F15A22',
          foreground: '#FFFFFF'
        },
        secondary: {
          DEFAULT: '#2A3953',
          foreground: '#FFFFFF'
        },
        destructive: {
          DEFAULT: '#F15A22',
          foreground: '#FFFFFF'
        },
        muted: {
          DEFAULT: '#F8F8F8',
          foreground: '#2A3953'
        },
        accent: {
          DEFAULT: '#F8F8F8',
          foreground: '#F15A22'
        },
        popover: {
          DEFAULT: '#FFFFFF',
          foreground: '#000000'
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#000000'
        },
        sidebar: {
          DEFAULT: '#2A3953',
          foreground: '#FFFFFF',
          primary: '#F15A22',
          'primary-foreground': '#FFFFFF',
          accent: '#FFFFFF/10',
          'accent-foreground': '#FFFFFF',
          border: '#FFFFFF/20',
          ring: '#F15A22'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0'
          },
          to: {
            height: 'var(--radix-accordion-content-height)'
          }
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)'
          },
          to: {
            height: '0'
          }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        'wave': {
          '0%': { transform: 'translateX(0) translateZ(0) scaleY(1)' },
          '50%': { transform: 'translateX(-25%) translateZ(0) scaleY(0.55)' },
          '100%': { transform: 'translateX(-50%) translateZ(0) scaleY(1)' }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.7s ease-in-out forwards',
        'fade-in-up': 'fade-in-up 0.7s ease-out forwards',
        'float': 'float 4s ease-in-out infinite',
        'wave': 'wave 7s ease-in-out infinite linear'
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
