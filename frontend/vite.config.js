import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite Configuration
// This tells Vite how to build and serve our React app

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,  // Frontend runs on port 3000
    proxy: {
      // Proxy API requests to backend
      // When frontend makes request to /api, it forwards to http://localhost:5000
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})