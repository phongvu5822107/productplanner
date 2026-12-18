/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { chuyenAppHtml } from '../frontend-chung/chuyen-app/vite-plugin'
// chuyenAppHtml: script vẽ khung nối của hiệu ứng chuyển app ngay đầu <body>, trước bundle.
export default defineConfig({plugins:[react(),chuyenAppHtml('flowdeck')],base:'./',
  resolve:{alias:{'@chung':fileURLToPath(new URL('../frontend-chung',import.meta.url))}},
  build:{outDir:'../web-flowdeck',emptyOutDir:true},
  server:{port:5198,fs:{allow:['.','../frontend-chung']},proxy:{'/api':{target:'http://127.0.0.1:8760',changeOrigin:true}}},
  test:{environment:'jsdom',setupFiles:['./src/test/setup.ts'],maxWorkers:1}})
