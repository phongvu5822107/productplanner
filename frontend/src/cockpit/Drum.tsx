import {docTrangThai,capNhatTrangThai} from '@/services/trangThai'
/** Trống xoay N mặt.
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
 *
 *  ## Vị trí là thứ tự trong mảng
 *
 *  Drum KHÔNG biết trước có bao nhiêu mặt. Vị trí của một mặt là chỉ số của
 *  nó trong `faces`, biên xoay là `0 … faces.length - 1`. Thêm một mặt là
 *  thêm một phần tử vào mảng, không sửa gì trong file này.
 *
 *  Mặt định danh bằng `id` chữ chứ không phải chỉ số, vì `at` là trạng thái
 *  sống: nếu nó là số 3 mà danh sách mặt đổi thì số 3 âm thầm trỏ sang mặt
 *  khác và không có gì báo. Một id thì hoặc tìm thấy, hoặc không.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNarrow } from '@/services/useNarrow'
import { SizeDial } from './SizeDial'
import { ChonKhung } from './ChonKhung'
import { LopChuyenDong } from './LopChuyenDong'
import { LAN_DAU, MUC_LAN, MUC_LAN_MAC_DINH, buocLan, type MucLan, type TrangThaiLan } from './lanChuot'
import { DESIGNS, trongLuongIcon, type DesignId } from '@/design/designs'
import { IconNut, type IconDef } from '@/design/icons'
import './drum.css'

export type FaceId = string

export interface Face {
  id: FaceId
  /** Nhãn cho thanh điều hướng và cho screen reader */
  label: string
  /** Số đếm hiện cạnh nhãn; bỏ qua nếu không có */
  count?: number
  tone?: 'warn' | 'err'
  /** Icon trên nút thanh chọn và dòng chọn khung (màn hẹp) */
  icon?: IconDef
  node: ReactNode
}

/** Mặt cách từng này nấc trở lên thì mờ hẳn. */
export const FAR_DIST = 3

/** Luật mờ chỉ bật từ dãy này trở lên.
 *
 *  Khoảng cách lớn nhất trong dãy n mặt là n-1. Dãy bốn mặt có khoảng cách
 *  lớn nhất đúng bằng FAR_DIST, nên không ngưỡng cố định nào vừa ẩn được mặt
 *  xa vừa giữ được mặt cuối — con số 3 được chọn hồi trống có sáu mặt và
 *  không ai ghi lại điều đó. Dãy ngắn thì mặt xa nhất vẫn nằm trong khung
 *  nhìn: ẩn nó là mất thông tin, không phải giảm nhiễu. */
export const FADE_FROM = 5

interface Props {
  faces: Face[]
  at: FaceId
  onSpin: (id: FaceId) => void
  /** Thiết kế đang dùng — nét icon và lớp chuyển động mặt trước. Nhận qua prop (không
   *  qua context) để Drum vẫn dựng được một mình, ngoài AppProvider. */
  design?: DesignId
  /** Mức tốc độ lăn chuột đổi mặt (Cài đặt) */
  wheelSpeed?: MucLan
  /** Có thì Cài đặt hiện mục Thiết kế; trả false nếu không tải được */
  onDesign?: (id: DesignId) => Promise<boolean>
  /** Có thì Cài đặt hiện thanh tốc độ lăn (máy tính) */
  onWheelSpeed?: (m: MucLan, o?: { flush?: boolean }) => void
}

export function Drum({
  faces, at, onSpin, design = 'coban', wheelSpeed = MUC_LAN_MAC_DINH, onDesign, onWheelSpeed,
}: Props) {
  const tk = DESIGNS[design]
  const rig = useRef<HTMLDivElement>(null)

  // Trong lúc kéo thanh trượt, `transition: transform .6s` trên .face làm
  // panel bò theo chuột chậm nửa giây. Tắt riêng khoảng thời gian đó; chuyển
  // động lúc xoay trống giữ nguyên.
  const [sizing, setSizing] = useState(false)

  // Xoay bằng lăn chuột dùng thời gian xoay của mức đang chọn (nhanh hơn .6s); bấm nút,
  // bấm mặt bên, phím ←/→ trả về .6s. Cộng dồn và mốc nghỉ của lăn nằm trong ref: chúng
  // không vẽ gì, và listener được gắn lại mỗi lần render.
  const [quick, setQuick] = useState(false)
  const lan = useRef<TrangThaiLan>(LAN_DAU)

  // Bung mặt trước ra full-bleed. Đây là một CHẾ ĐỘ, không phải trạng thái của
  // riêng một mặt: đổi khung thì trống vẫn xoay như thường rồi mặt mới bung
  // ra ở đúng chỗ mặt cũ vừa rời đi.
  const [blown, setBlown] = useState(()=>docTrangThai()?.bung??false)
  useEffect(()=>{capNhatTrangThai({bung:blown})},[blown])

  // Màn hẹp (điện thoại): luôn phẳng. KHÔNG ghi vào `blown` — kéo cửa sổ hẹp
  // rồi nới lại thì trạng thái bung/thu của máy tính còn nguyên như trước.
  const narrow = useNarrow()
  const flat = blown || narrow

  // `at` không khớp mặt nào thì về mặt đầu. Xảy ra thật khi danh sách mặt đổi
  // lúc chạy; render rỗng thì người dùng thấy một trống trắng và không có
  // đường nào thoát ra.
  const found = faces.findIndex((f) => f.id === at)
  const cur = found >= 0 ? found : 0
  const fades = faces.length >= FADE_FROM

  const goTo = useCallback((i: number) => {
    const j = Math.max(0, Math.min(faces.length - 1, i))
    const f = faces[j]
    if (f) onSpin(f.id)
  }, [faces, onSpin])

  // Phím mũi tên xoay trống. Bỏ qua khi con trỏ đang ở trong một ô nhập,
  // nếu không sẽ không di chuyển được con trỏ trong ô tìm kiếm.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ||
                 el.tagName === 'SELECT' || el.isContentEditable)) return
      if (e.key === 'ArrowLeft') { e.preventDefault(); setQuick(false); goTo(cur - 1) }
      if (e.key === 'ArrowRight') { e.preventDefault(); setQuick(false); goTo(cur + 1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cur, goTo])

  // Lăn chuột đổi mặt (spec "Lăn chuột đổi tab"). Nghe trên window vì thanh chọn, hai mặt
  // bên, khoảng nền và thanh trên cùng đều nhận lăn. Bỏ qua — để trình duyệt cuộn như
  // thường — khi: màn hẹp; có lớp nổi aria-modal (card SKU, tấm lọc, tấm cảnh báo, hộp
  // xuất…: mọi lớp nổi của app đều mang aria-modal="true"); con trỏ trong Cài đặt; con trỏ
  // trong mặt trước (danh sách của panel đang mở phải cuộn được); giữ Ctrl/⌘ (phóng to —
  // chụm hai ngón trên touchpad cũng phát wheel có ctrlKey). Tới mặt đầu/cuối thì đứng,
  // không vòng lại.
  useEffect(() => {
    if (narrow) return
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey) return
      if (document.querySelector('[aria-modal="true"]')) return
      const el = e.target instanceof Element ? e.target : null
      if (el?.closest('.dial')) return
      if (el && rig.current?.querySelector('.face.is-front')?.contains(el)) return
      e.preventDefault()
      const r = buocLan(lan.current, e, wheelSpeed, performance.now())
      lan.current = r.s
      if (r.buoc === 0) return
      const j = cur + r.buoc
      if (j < 0 || j >= faces.length) return
      setQuick(true)
      goTo(j)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [narrow, cur, faces.length, goTo, wheelSpeed])

  // Bấm vào một mặt bên thì xoay nó ra trước. Bỏ qua khi cú bấm rơi vào một
  // phần tử tương tác bên trong: người dùng bấm một dòng trong danh sách là
  // muốn mở dòng đó, không phải muốn xoay trống.
  const onFaceClick = useCallback((i: number, e: React.MouseEvent) => {
    if (i === cur) return
    if ((e.target as HTMLElement).closest('button, a, input, select, [role="button"]')) return
    setQuick(false)
    goTo(i)
  }, [cur, goTo])

  // Nút trong thanh điều hướng mang ba nghĩa, phân biệt bằng khung đang mở:
  // khung khác thì xoay tới, khung đang mở thì bung ra, đang bung thì thu về.
  // Màn hẹp thì đã phẳng sẵn, không có gì để bung/thu: bấm khung đang mở
  // không làm gì.
  const onNav = useCallback((i: number) => {
    setQuick(false)
    if (i !== cur) { goTo(i); return }
    if (!narrow) setBlown((v) => !v)
  }, [cur, goTo, narrow])

  return (
    <div className={`drum ${narrow ? 'is-narrow' : ''}`}>
      <div
        className="drum__stage"
        ref={rig}
        style={{ ['--spin' as string]: `calc(${cur} * var(--ANG))` }}
      >
        <div
          className={`drum__rig ${sizing ? 'is-sizing' : ''} ${flat ? 'is-blown' : ''}`}
          data-quick={quick ? '1' : '0'}
          style={{ ['--wheel-t' as string]: `${MUC_LAN[wheelSpeed].xoay}s` }}
        >
          {faces.map((f, i) => {
            const dist = Math.abs(i - cur)
            return (
              <div
                key={f.id}
                className={`face ${dist === 0 ? 'is-front' : ''}`}
                style={{
                  ['--slot' as string]: i,
                  // Mặt ở xa lùi xuống dưới để nó không ăn mất cú bấm của mặt gần
                  zIndex: 10 - dist,
                }}
                data-near={dist === 1 ? '1' : '0'}
                data-far={fades && dist >= FAR_DIST ? '1' : '0'}
                data-slot={i}
                // Vai trò skeleton của hiệu ứng chuyển app: mặt trước là vùng giữa, hai mặt kề (khi trống
                // không bung) là vùng trái/phải. Mặt không ở trước là vùng tĩnh (số không chạy) và không góp khối
                // trong cho skeleton.
                data-vfx-khoi={dist === 0 ? '2' : dist === 1 && !flat ? (i < cur ? '1' : '3') : undefined}
                data-vfx-tinh={dist !== 0 ? '' : undefined}
                data-vfx-khoi-bo={dist !== 0 ? '' : undefined}
                // Lúc bung, các mặt kia bị mặt trước che kín. `inert` gỡ chúng
                // khỏi cả chuột lẫn trình đọc màn hình cùng một lúc — dùng
                // `pointer-events` không thôi thì Tab vẫn lọt vào một panel
                // không ai nhìn thấy.
                inert={flat && dist !== 0}
                onClick={(e) => onFaceClick(i, e)}
              >
                {f.node}
                {/* Chuyển động chỉ ở mặt trước và chỉ khi trống 3D: màn hẹp phẳng, không vẽ. */}
                {dist === 0 && !narrow && <LopChuyenDong kieu={tk.chuyenDong} />}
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
        <nav className="drum__nav" aria-label="Chuyển khung" data-vfx-khoi="4">
          {/* Màn hẹp: một nút chọn khung thay cho dãy tab (không đủ chỗ cho sáu nhãn). */}
          {narrow ? <ChonKhung faces={faces} cur={cur} onChon={goTo} design={design} /> : faces.map((f, i) => (
            <button
              key={f.id}
              type="button"
              className={`dnav ${i === cur ? 'is-on' : ''} ${
                i === cur && blown && !narrow ? 'is-blown' : ''}`}
              onClick={() => onNav(i)}
              aria-current={i === cur ? 'true' : undefined}
              aria-expanded={i === cur && !narrow ? blown : undefined}
            >
              <IconNut icon={f.icon} size={15} w={trongLuongIcon(tk.icon, i === cur)} />
              {f.label}
              {f.count !== undefined && (
                <b className={f.tone ? `dnav__n--${f.tone}` : undefined} data-vfx="so">{f.count}</b>
              )}
            </button>
          ))}
        </nav>
        <SizeDial onSizing={setSizing} flat={narrow} design={design} wheelSpeed={wheelSpeed}
                  onDesign={onDesign} onWheelSpeed={onWheelSpeed} />
      </div>
    </div>
  )
}
