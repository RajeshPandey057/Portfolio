// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import svelte from '@astrojs/svelte';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://rajeshpandey.dev',
  // Accept either request form. Source links and canonicals use directory-style URLs.
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    sitemap(),
    svelte(),
  ],

  // Token colours come from the --astro-code-* variables in global.css, so code
  // blocks follow the light and dark themes.
  markdown: {
    shikiConfig: { theme: 'css-variables' },
  },

  // Self-hosted fonts. Maple Mono sets the interface, headings, and code;
  // Atkinson sets article text. BaseHead emits the matching @font-face rules.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Maple Mono',
      cssVariable: '--font-maple',
      fallbacks: ['monospace'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/maple-mono-regular.woff2'],
            weight: 400,
            style: 'normal',
            display: 'swap',
          },
          {
            src: ['./src/assets/fonts/maple-mono-bold.woff2'],
            weight: 700,
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Atkinson',
      cssVariable: '--font-atkinson',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/atkinson-regular.woff'],
            weight: 400,
            style: 'normal',
            display: 'swap',
          },
          {
            src: ['./src/assets/fonts/atkinson-bold.woff'],
            weight: 700,
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
