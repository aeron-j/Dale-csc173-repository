import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// base './' keeps every URL relative, so the build works from any GitHub Pages path.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // registered by hand in src/main.tsx
      manifest: {
        name: 'Mosquito Breeding Site Detector',
        short_name: 'Breeding Sites',
        description: 'Find containers where mosquitoes can breed, right on your phone. Works offline.',
        theme_color: '#1b6b47',
        background_color: '#f7f8f7',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Cache the app, the runtime and the two phone-sized models up front.
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2,wasm,onnx,webmanifest}'],
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/models/best_640.onnx'),
            handler: 'CacheFirst',
            options: { cacheName: 'model-640', cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    }),
  ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
});
