import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { seedSettings } from '@/services/storage'
import { NARROW_QUERY } from '@/services/useNarrow'
import { resetBackClose } from '@/services/useBackClose'
import { narrowNow, offNarrow, onNarrow, setNarrow } from './narrow'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  setNarrow(false)
  resetBackClose()
  seedSettings({})
  document.documentElement.removeAttribute('data-theme')
  // SizeDial ghi --W/--H/--P/--ANG/--panel-op thành inline style trên <html>.
  // Không dọn thì bài sau đọc phải giá trị bài trước để lại và đổ nhầm chỗ.
  document.documentElement.removeAttribute('style')
  vi.restoreAllMocks()
})

// Mỗi bài bắt đầu như bản chạy thật: server đã nhúng setting (rỗng) vào trang.
beforeEach(() => seedSettings({}))

// jsdom thiếu hai thứ này; không vá thì component ném ngay lúc mount và ta sẽ
// đi sửa một lỗi không tồn tại ngoài đời.
// matchMedia giả: mọi truy vấn là false, trừ truy vấn "màn hẹp" khi test bật
// setNarrow(true) — xem test/narrow.ts.
window.matchMedia = ((q: string) => ({
  get matches() { return q === NARROW_QUERY && narrowNow() },
  media: q, onchange: null,
  addListener(f: () => void) { onNarrow(f) }, removeListener(f: () => void) { offNarrow(f) },
  addEventListener(_: string, f: () => void) { onNarrow(f) },
  removeEventListener(_: string, f: () => void) { offNarrow(f) },
  dispatchEvent() { return false },
})) as unknown as typeof window.matchMedia
Element.prototype.scrollIntoView = vi.fn()
class SessionStorage implements Storage {
  private data=new Map<string,string>()
  get length(){return this.data.size}
  clear(){this.data.clear()}
  getItem(key:string){return this.data.get(key)??null}
  setItem(key:string,value:string){this.data.set(key,String(value))}
  removeItem(key:string){this.data.delete(key)}
  key(index:number){return [...this.data.keys()][index]??null}
}
Object.defineProperty(globalThis,'sessionStorage',{value:new SessionStorage(),configurable:true})
