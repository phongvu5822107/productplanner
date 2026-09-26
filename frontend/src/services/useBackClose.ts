import { useEffect, useRef } from 'react'

let dem = 0

/** Nút Back của điện thoại đóng tấm đang mở thay vì rời trang.
 *
 *  Khi `open` (và `enabled`): đẩy một mục history mang dấu riêng. Back →
 *  `popstate` với state KHÔNG còn là dấu đó → gọi `onClose`. Đóng bằng nút →
 *  tự `history.back()` để lùi đúng mục đã đẩy, history không phình dần.
 *  Nhiều tấm chồng nhau: mỗi Back chỉ đóng tấm trên cùng, vì tấm dưới thấy
 *  state trở về chính dấu của nó. */
export function useBackClose(open: boolean, onClose: () => void, enabled = true) {
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open || !enabled) return
    const mark = ++dem
    let popped = false
    history.pushState({ ...(history.state ?? {}), ppSheet: mark }, '')
    function onPop(e: PopStateEvent) {
      if ((e.state as { ppSheet?: number } | null)?.ppSheet === mark) return
      popped = true
      close.current()
    }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (!popped && (history.state as { ppSheet?: number } | null)?.ppSheet === mark) history.back()
    }
  }, [open, enabled])
}
