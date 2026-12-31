import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Für GitHub Pages: Basis-Pfad = /<repo-name>/. In der Action über BASE_PATH gesetzt.
const base = process.env.BASE_PATH ?? '/LotseDigitaleSicherheit/';
const offen = process.env.ZUGANG_OFFEN === 'true';

const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'";

/** CSP nur im Build: Der Entwicklungsserver braucht Inline-Styles. noindex, solange die Seite gesperrt ist. */
function kopfdaten(): Plugin {
  return {
    name: 'lotse-kopfdaten',
    transformIndexHtml(html, ctx) {
      const csp = ctx.server ? '' : `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`;
      const robots = offen ? '' : '<meta name="robots" content="noindex, nofollow" />';
      return html.replace('<!--CSP-->', csp + robots);
    },
  };
}

export default defineConfig({
  base,
  build: { target: 'es2022' },
  plugins: [
    kopfdaten(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script', // externe Datei, damit die CSP ohne 'unsafe-inline' auskommt
      includeAssets: ['icon.svg', 'icon-180.png'],
      manifest: {
        name: 'Lotse – digitale Sicherheit',
        short_name: 'Lotse',
        description: 'Schritt für Schritt zu mehr digitaler Sicherheit.',
        lang: 'de',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#E9F3F8',
        theme_color: '#ffffff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,ics}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\.ics$/, /zugang\.json$/],
        runtimeCaching: [
          {
            // Erst Netz: Ein geänderter Zugangscode soll sofort gelten. Offline aus dem Cache.
            urlPattern: ({ url }) => url.pathname.endsWith('/zugang.json'),
            handler: 'NetworkFirst',
            options: { cacheName: 'lotse-zugang', networkTimeoutSeconds: 5 },
          },
        ],
      },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: ['tests/setup.ts'], include: ['tests/**/*.test.ts'] },
});
