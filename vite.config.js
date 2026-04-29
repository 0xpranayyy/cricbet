import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

export default defineConfig({
  plugins: [
    nodePolyfills({ include: ['crypto', 'buffer', 'stream', 'util'] }),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'CricBet — Cricket Prediction Markets',
        short_name: 'CricBet',
        description: "India's first cricket-only Polymarket frontend",
        theme_color: '#15803d',
        background_color: '#0a0f0a',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
  resolve: {
    alias: { crypto: 'crypto-browserify' }
  },
  define: {
    global: 'globalThis',
  },
  server: {
    proxy: {
      '/gamma-api': { target: 'https://gamma-api.polymarket.com', changeOrigin: true, rewrite: p => p.replace(/^\/gamma-api/, '') },
      '/clob-api':  { target: 'https://clob.polymarket.com',       changeOrigin: true, rewrite: p => p.replace(/^\/clob-api/, '')  },
      '/api':       { target: 'http://localhost:3000',              changeOrigin: true }
    }
  }
})
