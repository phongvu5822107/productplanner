import { useEffect, useRef } from 'react'

/** Nút Back của điện thoại đóng tấm đang mở thay vì rời trang.
 *
 *  Mỗi tấm mở đẩy MỘT mục history mang dấu `ppSheet` (số tăng dần theo thứ
 *  tự mở). Sổ đăng ký cấp module giữ các tấm đang mở và "mục hiện tại" theo
 *  hiểu biết của ta, vì `history.state` không đáng tin giữa chừng: back()/go()
 *  là bất đồng bộ.
 *
 *  - Back/Forward của người dùng (popstate): mục mới mang dấu m → đóng mọi
 *    tấm có dấu > m. Forward về mục của một tấm đã đóng không đóng oan tấm
 *    bên dưới (dấu của nó nhỏ hơn).
 *  - Đóng bằng nút / tháo component: lùi qua mọi mục trên cùng không còn tấm
 *    nào mở. Nhiều tấm đóng trong cùng một lần commit → gom thành MỘT
 *    `history.go(-n)`, bất kể thứ tự cleanup.
 *  - Mở lại ngay sau khi đóng, trước khi lần lùi kịp chạy (StrictMode chạy
 *    effect đôi, hoặc bấm nhanh): dùng lại mục sắp bị lùi bằng replaceState
 *    thay vì đẩy mục mới — không có mục mồ côi, không đóng oan.
 *  - popstate do chính ta gây ra thì bỏ qua. */

const moSan = new Map<number, () => void>()   // dấu → hàm đóng, các tấm đang mở
const duoiCua = new Map<number, number>()      // dấu → dấu của mục ngay dưới nó
let dem = 0
let hienTai = 0          // dấu của mục history hiện tại (0 = không phải của tấm nào)
let choLui = 0           // số mục đang chờ lùi trong microtask
let daHen = false
let tuLui = 0            // số lần go() của ta mà popstate chưa về

function dauCua(state: unknown): number {
  return (state as { ppSheet?: number } | null)?.ppSheet ?? 0
}

function lui() {
  daHen = false
  if (choLui <= 0) return
  const n = choLui
  choLui = 0
  tuLui++
  history.go(-n)
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', (e) => {
    hienTai = dauCua(e.state)
    if (tuLui > 0) { tuLui--; return }
    const dong = [...moSan.entries()].filter(([m]) => m > hienTai).sort((a, b) => b[0] - a[0])
    for (const [m, dong1] of dong) { moSan.delete(m); dong1() }
  })
}

/** Chỉ cho test: history.go() bị giả thì popstate không bao giờ về. */
export function resetBackClose() {
  moSan.clear(); duoiCua.clear(); hienTai = 0; choLui = 0; daHen = false; tuLui = 0
}

export function useBackClose(open: boolean, onClose: () => void, enabled = true) {
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open || !enabled) return
    const mark = ++dem
    duoiCua.set(mark, hienTai)
    moSan.set(mark, () => close.current())
    const state = { ...(history.state ?? {}), ppSheet: mark }
    if (choLui > 0) { choLui--; history.replaceState(state, '') }
    else history.pushState(state, '')
    hienTai = mark
    return () => {
      // Đã đóng bằng Back (popstate gỡ khỏi sổ rồi) → không lùi thêm.
      if (!moSan.delete(mark)) return
      // Lùi qua mọi mục trên cùng không còn tấm nào mở. Không phụ thuộc thứ
      // tự cleanup: tấm dưới đóng trước tấm trên trong cùng commit thì lần
      // cleanup của tấm trên sẽ lùi luôn cả mục của tấm dưới.
      while (hienTai !== 0 && !moSan.has(hienTai) && duoiCua.has(hienTai)) {
        const d = duoiCua.get(hienTai)!
        duoiCua.delete(hienTai)
        hienTai = d
        choLui++
      }
      if (choLui > 0 && !daHen) { daHen = true; queueMicrotask(lui) }
    }
  }, [open, enabled])
}
