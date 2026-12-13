/** @type {import('tailwindcss').Config} */
// Tokens follow .temp/design.md §6 and §17. Colors are CSS variables holding
// "R G B" channels, so Tailwind opacity modifiers work (e.g. bg-gold/10).
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: { 1: token('surface-1'), 2: token('surface-2') },
        line: { DEFAULT: token('line'), strong: token('line-strong') },
        ink: { DEFAULT: token('text'), muted: token('text-muted'), faint: token('text-faint') },
        bronze: token('bronze'),
        silver: token('silver'),
        gold: token('gold'),
        'on-gold': token('on-gold'),
        success: token('success'),
        warning: token('warning'),
        danger: token('danger'),
      },
      fontFamily: {
        display: ['"Space Grotesk Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { sm: '4px', DEFAULT: '6px' },
      maxWidth: { container: '1440px', reading: '720px' },
      transitionTimingFunction: { std: 'cubic-bezier(0.2, 0, 0, 1)' },
      transitionDuration: { fast: '150ms', base: '240ms', slow: '400ms' },
    },
  },
  plugins: [],
};
