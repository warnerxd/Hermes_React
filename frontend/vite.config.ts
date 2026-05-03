import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:8000',
      '/vehiculos': 'http://localhost:8000',
      '/admin': 'http://localhost:8000',
      '/proveedores': 'http://localhost:8000',
      '/historial-vehiculos': 'http://localhost:8000',
      '/preoperacional-diario': 'http://localhost:8000',
      '/vehiculos-pendientes': 'http://localhost:8000',
      '/uploads': 'http://localhost:8000',
      '/health': 'http://localhost:8000',
    },
  },
})
