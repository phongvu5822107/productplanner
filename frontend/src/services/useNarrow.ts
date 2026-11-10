import { useEffect, useState } from 'react'

/** Điểm ngắt DUY NHẤT của chế độ hẹp (điện thoại). CSS dùng đúng con số này
 *  trong `@media (max-width: 700px)` — test quét nguồn (rust/tests/giao_dien.rs) canh hai bên khớp nhau. */
export const NARROW_QUERY = '(max-width: 700px)'

function hep(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(NARROW_QUERY).matches
}

/** true khi bề ngang khung nhìn ≤ 700px. Theo bề ngang, không dò loại máy:
 *  cửa sổ máy tính kéo hẹp cũng chuyển sang chế độ phẳng. */
export function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(hep)
  useEffect(() => {
    const mq = window.matchMedia?.(NARROW_QUERY)
    if (!mq) return
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}
