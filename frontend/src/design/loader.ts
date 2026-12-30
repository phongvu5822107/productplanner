/** Nạp và kích hoạt file thiết kế.
 *
 *  Hai bước tách rời để không bao giờ nháy màn hình:
 *    1. `taiThietKe` chèn `<link>` và CHỜ nó tải xong; thiết kế đang dùng vẫn nguyên.
 *    2. `kichHoatThietKe` (gọi trong useLayoutEffect của store, trước khi vẽ) đặt
 *       `data-design` trên <html> rồi mới gỡ link của thiết kế khác.
 *  Mọi luật trong file thiết kế kẹp dưới `:root[data-design="<id>"]`, nên lúc hai link
 *  cùng nằm trong trang chỉ file khớp `data-design` có tác dụng.
 */
import { load } from '@/services/storage'
import type { Theme } from '@/services/types'
import { DESIGNS, docThietKe, type DesignId } from './designs'

const ATTR = 'data-design-css'
const cho = new Map<DesignId, Promise<boolean>>()
const hong = new Set<DesignId>()

const linkCua = (id: DesignId) =>
  document.head.querySelector<HTMLLinkElement>(`link[${ATTR}="${id}"]`)

/** Tải file của thiết kế. `true` khi đã sẵn sàng (Cơ bản luôn sẵn sàng). */
export function taiThietKe(id: DesignId, hetGio = 1500): Promise<boolean> {
  const css = DESIGNS[id].css
  if (!css) return Promise.resolve(true)
  const co = linkCua(id)
  if (co?.dataset.loaded === '1') return Promise.resolve(true)
  const dang = cho.get(id)
  if (dang) return dang

  const l = document.createElement('link')
  l.rel = 'stylesheet'
  l.setAttribute(ATTR, id)
  l.setAttribute('href', css)
  const p = new Promise<boolean>((resolve) => {
    let xong = false
    const ket = (ok: boolean, danhDauHong: boolean) => {
      if (xong) return
      xong = true
      window.clearTimeout(timer)
      cho.delete(id)
      if (ok) {
        l.dataset.loaded = '1'
        hong.delete(id)
      } else {
        l.remove()
        // Link bị gỡ vì người dùng đã chọn thiết kế khác: không phải file hỏng.
        if (danhDauHong) hong.add(id)
      }
      resolve(ok)
    }
    const timer = window.setTimeout(() => ket(false, l.isConnected), hetGio)
    l.addEventListener('load', () => ket(l.isConnected, false))
    l.addEventListener('error', () => ket(false, l.isConnected))
  })
  cho.set(id, p)
  document.head.appendChild(l)
  return p
}

/** Gọi trong main.tsx, trước khi chờ file thiết kế: nền sáng/tối đúng ngay từ khung hình đầu. Đặt sau lần vẽ đầu thì nền
 *  đen mở ra bằng một nháy trắng. Cơ bản không có file để chờ nên đặt luôn; thiết kế có file thì `kichHoatThietKe` đặt. */
export function datNenSom(): void {
  const r = document.documentElement
  const theme = load<Theme>('theme', 'light')
  r.dataset.theme = theme
  r.style.colorScheme = theme
  if (docThietKe() === 'coban') r.dataset.design = 'coban'
}

/** Đặt thiết kế lên <html>, gỡ link của mọi thiết kế khác. */
export function kichHoatThietKe(id: DesignId): void {
  document.documentElement.dataset.design = id
  document.head.querySelectorAll<HTMLLinkElement>(`link[${ATTR}]`).forEach((l) => {
    if (l.getAttribute(ATTR) !== id) l.remove()
  })
}

/** File của thiết kế này đã lỗi (hoặc quá giờ) ở lần tải gần nhất. */
export function daHong(id: DesignId): boolean {
  return hong.has(id)
}

/** Thiết kế dùng lúc mở app: đã lưu, trừ khi file của nó vừa hỏng thì về Cơ bản. */
export function thietKeKhoiDong(): DesignId {
  const id = docThietKe()
  return daHong(id) ? 'coban' : id
}

/** Chỉ cho test: xoá trạng thái module và mọi link thiết kế. */
export function datLaiLoader(): void {
  cho.clear()
  hong.clear()
  document.head.querySelectorAll(`link[${ATTR}]`).forEach((l) => l.remove())
  delete document.documentElement.dataset.design
}
