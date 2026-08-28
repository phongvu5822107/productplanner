import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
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
