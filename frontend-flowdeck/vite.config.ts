/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({plugins:[react()],base:'./',build:{outDir:'../web-flowdeck',emptyOutDir:true},
  server:{port:5198,proxy:{'/api':{target:'http://127.0.0.1:8760',changeOrigin:true}}},
  test:{environment:'jsdom',setupFiles:['./src/test/setup.ts'],maxWorkers:1}})
