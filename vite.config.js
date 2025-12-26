import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    rollupOptions: {
      input: {
        main: "login.html",
        dashboard: "index.html",
        redirect: "redirect.html",
        cardPengguna: "card_pengguna.html",
      },
    },
  },
  server: {
    open: '/login.html',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5189',
        changeOrigin: true,
        secure: false,
        // keep /api prefix so frontend calls `/api/...`
      },
    },
  }
})
