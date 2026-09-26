import { useEffect, useRef } from 'react'

let dem = 0

// Số lần CHÍNH ta gọi history.back() mà popstate chưa về. popstate tới từ
// những lần đó không phải người dùng bấm Back — bỏ qua, kẻo đóng oan một tấm
// vừa mở lại ngay sau (mở-đóng-mở nhanh, hoặc effect chạy đôi của StrictMode).
// Listener cấp module đăng ký trước mọi listener của hook nên chạy trước.
let tuLui = 0
let boQua = false
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    boQua = tuLui > 0
    if (boQua) tuLui--
  })
}

/** Nút Back của điện thoại đóng tấm đang mở thay vì rời trang.
 *
 *  Khi `open` (và `enabled`): đẩy một mục history mang dấu riêng. Back →
 *  `popstate` với state KHÔNG còn là dấu đó → gọi `onClose`. Đóng bằng nút →
 *  tự `history.back()` để lùi đúng mục đã đẩy, history không phình dần.
 *  Nhiều tấm chồng nhau: mỗi Back chỉ đóng tấm trên cùng, vì tấm dưới thấy
 *  state trở về chính dấu của nó. */
/** Chỉ cho test: history.back() bị giả thì popstate không bao giờ về. */
export function resetBackClose() { tuLui = 0; boQua = false }

export function useBackClose(open: boolean, onClose: () => void, enabled = true) {
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open || !enabled) return
    const mark = ++dem
    let popped = false
    history.pushState({ ...(history.state ?? {}), ppSheet: mark }, '')
    function onPop(e: PopStateEvent) {
      if (boQua || (e.state as { ppSheet?: number } | null)?.ppSheet === mark) return
      popped = true
      close.current()
    }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (!popped && (history.state as { ppSheet?: number } | null)?.ppSheet === mark) {
        tuLui++
        history.back()
      }
    }
  }, [open, enabled])
}
