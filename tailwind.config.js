/* eslint-disable @typescript-eslint/no-require-imports */
const { join } = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Scan every app + lib for class names. JIT compilation keeps the styles
  // bundle proportional to actual usage — nothing ships unless something
  // references it.
  content: [
    join(__dirname, 'apps/**/src/**/*.{html,ts}'),
    join(__dirname, 'libs/**/src/**/*.{html,ts}'),
  ],
  theme: {
    extend: {
      // Map Tailwind color names to the design-tokens CSS custom properties so
      // utilities and PrimeNG share the same theming surface.
      colors: {
        brand: 'var(--color-brand)',
        'brand-strong': 'var(--color-brand-strong)',
        'brand-soft': 'var(--color-brand-soft)',
        accent: 'var(--color-accent)',
        'accent-strong': 'var(--color-accent-strong)',
        'accent-soft': 'var(--color-accent-soft)',
        canvas: 'var(--color-bg-canvas)',
        surface: 'var(--color-bg-surface)',
        'text-primary': 'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
      },
      fontFamily: {
        sans: 'var(--font-family-base)',
        mono: 'var(--font-family-mono)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
      },
    },
  },
  plugins: [],
};
