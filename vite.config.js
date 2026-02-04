import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/website-pencatatan-produk/', // ⬅️ WAJIB untuk deploy manual
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})