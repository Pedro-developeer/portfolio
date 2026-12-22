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
        pixel: ['"Press Start 2P"', 'ui-monospace', 'monospace'],
        retro: ['"Silkscreen"', 'ui-monospace', 'monospace'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['"JetBrains Mono"', 'system-ui', 'sans-serif'],
      },
      colors: {
        psx: {
          void: '#0b0419',
          deep: '#14082c',
          panel: '#1a0c3a',
          violet: '#7c3aed',
          lavender: '#c4b5fd',
          amber: '#f58b28',
          visor: '#ff9e3b',
          cream: '#cfc6a4',
          crimson: '#c94534',
          mint: '#5eead4',
        },
        primary: {
          100: '#8b5cf6',
        },
        secondary: {
          100: '#f58b28',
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
