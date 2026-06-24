import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  server: { port: 5193 },
  test: { globals: true, environment: 'jsdom' },
  plugins: [
    VitePWA({
      selfDestroying: true, // ship a service worker that unregisters the old one + clears caches (kills stale-cache problem)
      registerType: 'autoUpdate',
      includeAssets: ['assets/sprites/*.{png,jpg}'],
      manifest: {
        name: 'Flappy Iftah',
        short_name: 'Flappy Iftah',
        background_color: '#8fd6e8',
        theme_color: '#8fd6e8',
        display: 'fullscreen',
        orientation: 'portrait',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ]
})
