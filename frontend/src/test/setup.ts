import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { setBgMode } from '@/components/Backdrop'

afterEach(() => {
  cleanup()
  // Chế độ nền là state cấp module, không phải state của component — nó sống
  // qua `cleanup()` và rò sang bài kế tiếp. Đây là cái giá của một store dùng
  // chung giữa Backdrop và SizeDial, và chỗ trả giá là ở đây.
  setBgMode('video')
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  // SizeDial ghi --W/--H/--P/--ANG/--panel-op thành inline style trên <html>.
  // Không dọn thì bài sau đọc phải giá trị bài trước để lại và đổ nhầm chỗ.
  document.documentElement.removeAttribute('style')
  vi.restoreAllMocks()
})

// jsdom thiếu hai thứ này; không vá thì component ném ngay lúc mount và ta sẽ
// đi sửa một lỗi không tồn tại ngoài đời.
if (!window.matchMedia) {
  window.matchMedia = ((q: string) => ({
    matches: false, media: q, onchange: null,
    addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {},
    dispatchEvent() { return false },
  })) as unknown as typeof window.matchMedia
}
Element.prototype.scrollIntoView = vi.fn()
