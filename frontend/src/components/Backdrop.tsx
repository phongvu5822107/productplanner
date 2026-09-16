/** Nền: một vườn hoa anh đào, làm mờ mạnh, phủ vignette.
 *
 *  Ba lớp, đúng thứ tự:
 *
 *      bg__media   video hoặc ảnh, blur(16px) scale(1.06)
 *      bg__scrim   chỉ ở Sumi — phủ tối cho video sáng khỏi chỏi nền tối
 *      bg__vig     vignette, tối bốn góc để mắt dồn vào giữa
 *
 *  **Vì sao làm mờ ở ĐÂY chứ không phải trên panel.** `backdrop-filter` trên
 *  `.panel` không chạy: `.drum__rig` có `transform-style: preserve-3d` nên nó
 *  là một backdrop root, và panel sẽ lấy mẫu một vùng rỗng. Không phải chậm —
 *  là không có tác dụng nào. Làm mờ chính lớp nền cho ra đúng cảm giác kính
 *  mờ, chạy được ở mọi nơi, và tốn đúng một lần lọc trên GPU.
 */
import { useCallback, useSyncExternalStore } from 'react'
import { load, save } from '@/services/storage'
import './backdrop.css'

export type BgMode = 'video' | 'image'

const KEY = 'bgMode'
const VIDEO = 'bg/sakura.mp4'
const STILL = 'bg/sakura.webp'

const listeners = new Set<() => void>()
let mode: BgMode = load<BgMode>(KEY, 'video') === 'image' ? 'image' : 'video'

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

export function getBgMode(): BgMode {
  return mode
}

/** Đọc lại `mode` từ storage sau khi `store.tsx` seed setting từ API (đường
 *  dev, không có `window.__ppSettings`) — `mode` ở trên chỉ được tính MỘT
 *  LẦN lúc module nạp, lúc đó `mem` còn rỗng. Chỉ dùng cho đường dev sau khi
 *  seed từ API; bản chạy thật không cần, vì `__ppSettings` đã có trước khi
 *  module này chạy lần đầu. KHÔNG gọi `save` — đây là đọc lại, không phải
 *  người dùng đổi ý. */
export function reloadBgMode(): void {
  mode = load<BgMode>(KEY, 'video') === 'image' ? 'image' : 'video'
  for (const fn of listeners) fn()
}

export function setBgMode(next: BgMode): void {
  mode = next
  save(KEY, next, { flush: true })
  for (const fn of listeners) fn()
}

export function useBgMode(): [BgMode, (m: BgMode) => void] {
  const value = useSyncExternalStore(subscribe, getBgMode, getBgMode)
  return [value, useCallback((m: BgMode) => setBgMode(m), [])]
}

export function Backdrop() {
  const [wanted] = useBgMode()

  // Reduce motion THẮNG công tắc. Một vòng lặp 4 giây chạy vô hạn đúng là thứ
  // thiết lập đó muốn tắt; để lựa chọn của người dùng đè lên nó là hiểu sai
  // bản chất của thiết lập trợ năng.
  const reduced = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  const showVideo = wanted === 'video' && !reduced

  return (
    <div className="bg" aria-hidden="true">
      {showVideo ? (
        <video
          className="bg__media" src={VIDEO} poster={STILL}
          autoPlay muted loop playsInline preload="auto"
          // `muted` là thuộc tính React đặt qua property chứ không qua HTML,
          // và Chrome chặn autoplay nếu HTML không mang nó. `ref` là đường
          // duy nhất chắc chắn cả hai đều có.
          ref={(el) => { if (el) el.setAttribute('muted', '') }}
        />
      ) : (
        <img className="bg__media" src={STILL} alt="" />
      )}
      <div className="bg__scrim" />
      <div className="bg__vig" />
    </div>
  )
}
