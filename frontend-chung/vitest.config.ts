/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
// Test của module dùng chung (hiệu ứng chuyển app). Ba app import mã trong chuyen-app/ qua alias @chung.
export default defineConfig({ test: { environment: 'jsdom', include: ['chuyen-app/test/**/*.test.ts'] } })
