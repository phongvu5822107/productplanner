/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Build ra ../web-autozalo — ProductPlanner.exe phục vụ ở /autozalo/ (chỉ tại máy). Cổng 8760 khớp PORT của server.
export default defineConfig({plugins:[react()],base:'./',build:{outDir:'../web-autozalo',emptyOutDir:true},
  server:{port:5197,proxy:{'/api':{target:'http://127.0.0.1:8760',changeOrigin:true}}},
  test:{environment:'jsdom',setupFiles:['./src/test/setup.ts'],maxWorkers:1}})
