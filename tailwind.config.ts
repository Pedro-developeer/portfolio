import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        pixel: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        retro: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        space: {
          obsidian: '#05070C',
          deep: '#0A0E17',
          surface: '#0F1524',
          titanium: '#94A3B8',
          amber: '#F59E0B',
          gold: '#FBBF24',
          indigo: '#818CF8',
        },
        primary: {
          100: '#818CF8',
        },
        secondary: {
          100: '#F59E0B',
        },
      },
      screens: {
        mini: '389px',
        mobile: '540px',
        lg: '1080px',
      },
    },
  },
  plugins: [],
}

export default config
