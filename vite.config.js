import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// In development the API is proxied through the Vite server, so the browser
// sees one origin (http://localhost:5173). That keeps the HttpOnly admin
// cookie first-party and matches the backend's FRONTEND_ORIGIN check.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'http://localhost:5000',
          changeOrigin: false,
        },
      },
    },
  }
})
