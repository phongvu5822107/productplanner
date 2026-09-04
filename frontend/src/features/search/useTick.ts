/** Tick chọn dòng để xuất.
 *
 *  State của RIÊNG panel, không đẩy lên store. Cùng lý do đã ghi trong
 *  store.tsx: mỗi cú tick mà làm render lại cả app thì kéo theo cả trống 3D.
 */
import { useCallback, useEffect, useState } from 'react'

export function useTick(resetKey: string) {
  const [picked, setPicked] = useState<Set<number>>(() => new Set())

  // Đổi từ khoá, bộ lọc hay thứ tự sắp xếp là XOÁ SẠCH tick. Giữ lại tick của
  // một tập kết quả cũ là cách tạo ra một file chứa những dòng người dùng
  // không còn nhìn thấy — file trông đúng, và sai ở chỗ không ai kiểm.
  useEffect(() => { setPicked(new Set()) }, [resetKey])

  const toggle = useCallback((id: number) => {
    setPicked((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }, [])

  /** Ô "Chọn tất cả" là một công tắc: đang chọn đủ thì bỏ hết, ngược lại chọn hết. */
  const setAll = useCallback((ids: number[]) => {
    setPicked((s) => (s.size >= ids.length ? new Set() : new Set(ids)))
  }, [])

  const clear = useCallback(() => setPicked(new Set()), [])

  return { picked, toggle, setAll, clear, count: picked.size }
}
