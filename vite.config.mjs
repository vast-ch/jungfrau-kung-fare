import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { extensions, ember } from '@embroider/vite';
import { babel } from '@rollup/plugin-babel';
import { VitePWA } from 'vite-plugin-pwa';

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
    // Installable, works offline, and updates itself: a new release takes
    // over and reloads the app (app/pwa.ts checks for one daily)
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      // Icons from pwa-assets.config.mjs; index.html has its own head links
      pwaAssets: {
        config: true,
        overrideManifestIcons: true,
        includeHtmlHeadLinks: false,
        injectThemeColor: false,
      },
      manifest: {
        name: 'Jungfrau Kung Fare',
        short_name: 'Kung Fare',
        description:
          'Which Jungfrau Region pass to buy, why, and what it costs.',
        theme_color: '#0b0420',
        background_color: '#05010f',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        categories: ['travel', 'utilities'],
      },
      workbox: {
        // The app, its translations and the icons; the fonts come on first
        // use (each has many language subsets, most never needed)
        globPatterns: ['**/*.{js,css,html,svg,png,ico,txt}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // A new release takes over at once (then the page reloads itself)
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: {
              cacheName: 'fonts',
              expiration: { maxEntries: 60, maxAgeSeconds: 365 * 24 * 3600 },
            },
          },
        ],
      },
    }),
  ],
});
