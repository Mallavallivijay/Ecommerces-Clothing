import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
    base: "/",
  server:{
     host: "0.0.0.0",
    port:3090,
    cors:{
      origin: [
        "http://inspirecart-dev.gruhapandittuitions.com/"
      ],
      credentials: true
    }
    
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
})
