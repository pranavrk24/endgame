// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

// https://astro.build/config
export default defineConfig({
  integrations: [svelte()],
  output: 'server', // for API routes; switch to 'static' if preferred for pure static
  adapter: undefined, // Vercel/Netlify will inject adapter on deploy
});
