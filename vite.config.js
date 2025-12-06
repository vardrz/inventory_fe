import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Ini memaksa Vite untuk mendengarkan di 0.0.0.0
    allowedHosts: ['localhost', '127.0.0.1']
  }
})
