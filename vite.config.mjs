import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { extensions, ember } from '@embroider/vite';
import { babel } from '@rollup/plugin-babel';

export default defineConfig({
  // Where the site lives on its host: / locally, /jungfrau-kung-fare/ on
  // GitHub Pages (BASE_PATH, set by .github/workflows/pages.yml)
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    ember(),
    babel({
      babelHelpers: 'runtime',
      extensions,
    }),
    tailwindcss(),
  ],
});
