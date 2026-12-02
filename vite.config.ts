import fs from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  base: mode === 'mock'
    ? '/electrical-load-frontend/'
    : '/',

  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      manifest: {
        name: 'PowerCheck',
        short_name: 'PowerCheck',
        description: 'Каталог электрических приборов',
        theme_color: '#00b9ad',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait-primary',

        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },

      workbox: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,jpg,mp4}',
        ],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],

  server: {
    host: '0.0.0.0',

    https: fs.existsSync('certs/key.pem') &&
           fs.existsSync('certs/cert.pem')
        ? {
            key: fs.readFileSync('certs/key.pem'),
            cert: fs.readFileSync('certs/cert.pem'),
        }
        : undefined,

    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (_error, _req, res) => {
            if (
              'writeHead' in res &&
              !res.headersSent &&
              !res.writableEnded
            ) {
              res.writeHead(502, {
                'Content-Type': 'text/plain',
              })
              res.end('Bad Gateway')
            }
          })
        },
      },
      '/s3': {
        target: 'http://localhost:9000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/s3/, ''),
      },
    },
  },
}))
