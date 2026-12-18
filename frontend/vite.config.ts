/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { chuyenAppHtml } from '../frontend-chung/chuyen-app/vite-plugin'

// Build ra thẳng ../web — thư mục mà ProductPlanner.exe phục vụ.
// base: './' để mọi đường dẫn asset là tương đối.
export default defineConfig({
  // chuyenAppHtml: script vẽ khung nối của hiệu ứng chuyển app ngay đầu <body>, trước bundle.
  plugins: [react(), chuyenAppHtml('planner')],
  base: './',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@chung': fileURLToPath(new URL('../frontend-chung', import.meta.url)),
    },
  },
  build: {
    outDir: '../web',
    emptyOutDir: true,
    assetsDir: 'assets',
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Tách three ra chunk riêng: nó là hơn nửa bundle và chỉ cần khi vào
        // màn Tổng quan. Tra cứu không phải chờ nó tải xong.
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('@react-three')) return 'three'
          if (id.includes('node_modules/react')) return 'react'
          return undefined
        },
      },
    },
  },
  server: {
    port: 5199,
    fs: { allow: ['.', '../frontend-chung'] },
    // Chuyển tiếp /api sang app đang chạy (hoặc `ProductPlanner.exe server`).
    // Cổng cố định 8760 — khớp PORT trong rust/src/server.rs.
    proxy: { '/api': { target: 'http://127.0.0.1:8760', changeOrigin: true } },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
