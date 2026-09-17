/** Trống xoay sáu mặt (slot −2…3).
 *
 *  Mắt người dùng nằm ở TÂM vòng cung, không phải ở ngoài nhìn vào. Đây là
 *  điểm khác biệt duy nhất mà mọi thứ khác phụ thuộc vào:
 *
 *      translateZ(P) rotateY(θ) translateZ(-R)      với R = P
 *
 *  Đi tới vị trí mắt, xoay quanh chính mắt, rồi lùi ra R. Vì R = P nên mặt
 *  trước rơi đúng mặt phẳng màn hình: hệ số phóng bằng 1,000 và chữ vẽ 1:1,
 *  không nội suy pixel. Các mặt bên cách mắt cùng một khoảng nhưng lệch góc,
 *  nên phép chiếu phối cảnh kéo giãn cạnh ngoài của chúng lên 1,29 lần: to
 *  hơn và gần hơn, đúng như ngồi giữa một dàn ba màn hình.
 *
 *  Cách dựng SAI đã bị loại: đặt panel trên hình trụ tâm O rồi để camera cách
 *  O một đoạn. Khi đó mặt trước ở z = R còn mặt bên ở z = R·cos(ANG), nên cạnh
 *  luôn xa hơn giữa. Không sửa được bằng cách chỉnh số.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { SizeDial } from './SizeDial'
import './drum.css'

export const SLOTS = [-2, -1, 0, 1, 2, 3] as const
export type Slot = (typeof SLOTS)[number]

export interface Face {
  slot: Slot
  /** Nhãn cho thanh điều hướng và cho screen reader */
  label: string
  /** Số đếm hiện cạnh nhãn; bỏ qua nếu không có */
  count?: number
  tone?: 'warn' | 'err'
  node: ReactNode
}

interface Props {
  faces: Face[]
  at: Slot
  onSpin: (slot: Slot) => void
}

export function clampSlot(n: number): Slot {
  return Math.max(-2, Math.min(3, n)) as Slot
}

export function Drum({ faces, at, onSpin }: Props) {
  const rig = useRef<HTMLDivElement>(null)

  // Trong lúc kéo thanh trượt, `transition: transform .6s` trên .face làm
  // panel bò theo chuột chậm nửa giây. Tắt riêng khoảng thời gian đó; chuyển
  // động lúc xoay trống giữ nguyên.
  const [sizing, setSizing] = useState(false)

  // Bung mặt trước ra full-bleed. Đây là một CHẾ ĐỘ, không phải trạng thái của
  // riêng một mặt: đổi khung thì trống vẫn xoay như thường rồi mặt mới bung
  // ra ở đúng chỗ mặt cũ vừa rời đi. Nếu bung theo từng mặt thì mỗi lần gõ
  // vào ô tìm kiếm người dùng lại bị rơi về trống 3D và phải bấm thêm một cú.
  const [blown, setBlown] = useState(false)

  // Phím mũi tên xoay trống. Bỏ qua khi con trỏ đang ở trong một ô nhập,
  // nếu không sẽ không di chuyển được con trỏ trong ô tìm kiếm.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ||
                 el.tagName === 'SELECT' || el.isContentEditable)) return
      if (e.key === 'ArrowLeft') { e.preventDefault(); onSpin(clampSlot(at - 1)) }
      if (e.key === 'ArrowRight') { e.preventDefault(); onSpin(clampSlot(at + 1)) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [at, onSpin])

  // Bấm vào một mặt bên thì xoay nó ra trước. Bỏ qua khi cú bấm rơi vào một
  // phần tử tương tác bên trong: người dùng bấm một dòng trong danh sách là
  // muốn mở dòng đó, không phải muốn xoay trống.
  const onFaceClick = useCallback((slot: Slot, e: React.MouseEvent) => {
    if (slot === at) return
    if ((e.target as HTMLElement).closest('button, a, input, select, [role="button"]')) return
    onSpin(slot)
  }, [at, onSpin])

  // Nút trong thanh điều hướng mang ba nghĩa, phân biệt bằng khung đang mở:
  // khung khác thì xoay tới, khung đang mở thì bung ra, đang bung thì thu về.
  // Một nút, không thêm nút thứ hai cho một việc mà vị trí đã nói rõ.
  const onNav = useCallback((slot: Slot) => {
    if (slot !== at) { onSpin(slot); return }
    setBlown((v) => !v)
  }, [at, onSpin])

  return (
    <div className="drum">
      <div
        className="drum__stage"
        ref={rig}
        style={{ ['--spin' as string]: `calc(${at} * var(--ANG))` }}
      >
        <div className={`drum__rig ${sizing ? 'is-sizing' : ''} ${blown ? 'is-blown' : ''}`}>
          {faces.map((f) => {
            const dist = Math.abs(f.slot - at)
            return (
              <div
                key={f.slot}
                className={`face ${dist === 0 ? 'is-front' : ''}`}
                style={{
                  ['--slot' as string]: f.slot,
                  // Mặt ở xa lùi xuống dưới để nó không ăn mất cú bấm của mặt gần
                  zIndex: 10 - dist,
                }}
                data-near={dist === 1 ? '1' : '0'}
                data-far={dist >= 3 ? '1' : '0'}
                data-slot={f.slot}
                // Lúc bung, các mặt kia bị mặt trước che kín. `inert` gỡ chúng
                // khỏi cả chuột lẫn trình đọc màn hình cùng một lúc — dùng
                // `pointer-events` không thôi thì Tab vẫn lọt vào một panel
                // không ai nhìn thấy.
                inert={blown && dist !== 0}
                onClick={(e) => onFaceClick(f.slot, e)}
              >
                {f.node}
              </div>
            )
          })}
        </div>
      </div>

      {/* Hàng đáy có ba cột 1fr auto 1fr để thanh điều hướng nằm CHÍNH GIỮA
          trang dù chỉ có nút chỉnh ở bên phải. Căn giữa bằng flex với một
          phần tử lệch một bên sẽ đẩy thanh sang trái — lỗi nhỏ, thấy ngay. */}
      <div className="drum__foot">
        <span />
        <nav className="drum__nav" aria-label="Chuyển khung">
          {faces.map((f) => (
            <button
              key={f.slot}
              type="button"
              className={`dnav ${f.slot === at ? 'is-on' : ''} ${
                f.slot === at && blown ? 'is-blown' : ''}`}
              onClick={() => onNav(f.slot)}
              aria-current={f.slot === at ? 'true' : undefined}
              aria-expanded={f.slot === at ? blown : undefined}
            >
              {f.label}
              {f.count !== undefined && (
                <b className={f.tone ? `dnav__n--${f.tone}` : undefined}>{f.count}</b>
              )}
            </button>
          ))}
        </nav>
        <SizeDial onSizing={setSizing} />
      </div>
    </div>
  )
}
