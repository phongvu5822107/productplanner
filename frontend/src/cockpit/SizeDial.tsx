/** Cài đặt giao diện: thiết kế, tốc độ lăn chuột, hình học trống xoay, độ trong và làm mờ.
 *
 *  Thiết kế và tốc độ lăn là state của AppProvider (Drum chuyển xuống qua prop); phần
 *  còn lại vẫn do component này giữ như trước.
 *
 *  Bốn thanh trượt ghi thẳng vào biến CSS trên thẻ <html>. Inline style thắng
 *  mọi khai báo trong stylesheet, kể cả trong media query — nên người đã tự
 *  chọn kích thước sẽ không bị ba breakpoint trong tokens.css viết đè. Người
 *  chưa chạm thanh trượt không có inline style nào và tokens.css chạy y như cũ.
 *
 *  Mỗi thanh trượt lấy min/max từ ba giá trị còn lại, nên không kéo tới cấu
 *  hình hỏng được. Toàn bộ số học nằm trong `geometry.ts`.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Sliders, X } from '@phosphor-icons/react'
import { flushSettings, load, save } from '@/services/storage'
import { DESIGNS, NHOM_CAI_DAT, THIET_KE_MAC_DINH, type DesignId } from '@/design/designs'
import { MUC_LAN, MUC_LAN_MAC_DINH, laMucLan, type MucLan } from './lanChuot'
import {
  angRange, defaults, fit, hRange, pRange, wRange, type Geo,
} from './geometry'
import './sizedial.css'

const KEY = 'drum'

/** Độ đục nền panel, phần trăm. Khoá riêng, KHÔNG trộn vào `drum`.
 *
 *  Nó không nằm trong bất đẳng thức nào của `geometry.ts` — giống thanh Cao,
 *  chỉ bị chặn bởi ngưỡng đọc được. Nhét nó vào `Geo` sẽ kéo `fit()` và 27
 *  bài test hình học vào một thứ chẳng liên quan gì tới hình học, và làm hỏng
 *  cấu hình `drum` mà người dùng đã lưu từ bản trước.
 */
const OP_KEY = 'panelOp'

/** Kéo hết cỡ là 0: nền VÀ viền panel biến mất, chỉ còn chữ trên nền hoa.
 *
 *  Đây là thanh DUY NHẤT trong bảng không có sàn an toàn. Bốn thanh hình học
 *  tự chặn ở chỗ panel sắp đè nhau vì ở đó không còn cấu hình nào dùng được;
 *  còn "nền mờ tới đâu thì vẫn đọc được" là chuyện của mắt người kéo, không
 *  phải của một bất đẳng thức. Chặn ở 35% chỉ là áp đặt gu thẩm mỹ.
 */
const OP_MIN = 0

/** Bán kính làm mờ nền, px. Không đoán được bằng lời — phải nhìn mới biết.
 *
 *  Con số đúng phụ thuộc vào ảnh nền cụ thể, cỡ màn hình, và người dùng đang
 *  kéo panel trong tới đâu. Chọn cứng một giá trị là ép cả ba thứ đó theo một
 *  phỏng đoán; đây là chỗ thanh trượt rẻ hơn tranh luận.
 */
const BLUR_KEY = 'bgBlur'
const BLUR_DEFAULT = 0

function viewport() {
  return { w: window.innerWidth, h: window.innerHeight }
}

/** Đọc giá trị đang có hiệu lực, kể cả khi nó đến từ media query của
 *  tokens.css chứ không phải từ inline style. */
function currentFromCss(): Geo {
  const cs = getComputedStyle(document.documentElement)
  const num = (name: string) => parseFloat(cs.getPropertyValue(name)) || 0
  return { W: num('--W'), H: num('--H'), P: num('--P'), ANG: num('--ANG') }
}

function applyCss(g: Geo): void {
  const el = document.documentElement.style
  el.setProperty('--W', `${g.W}px`)
  el.setProperty('--H', `${g.H}px`)
  el.setProperty('--P', `${g.P}px`)
  el.setProperty('--ANG', `${g.ANG}deg`)
}

function clearCss(): void {
  const el = document.documentElement.style
  for (const n of ['--W', '--H', '--P', '--ANG']) el.removeProperty(n)
}

/** `flat`: màn hẹp, trống đã phẳng — bốn thanh hình học 3D và thanh tốc độ lăn vô nghĩa
 *  nên ẩn, chỉ giữ Thiết kế, Trong suốt, Làm mờ. Hình học và tốc độ lăn đã lưu vẫn còn
 *  và nút Mặc định KHÔNG đụng tới chúng: đó là cấu hình của máy tính, setting lưu phía
 *  server dùng chung mọi thiết bị.
 *
 *  `onDesign`/`onWheelSpeed` vắng (Drum dựng một mình) thì mục tương ứng không hiện. */
export function SizeDial({
  onSizing, flat = false, design = THIET_KE_MAC_DINH, wheelSpeed = MUC_LAN_MAC_DINH, onDesign, onWheelSpeed,
}: {
  onSizing: (on: boolean) => void
  flat?: boolean
  design?: DesignId
  wheelSpeed?: MucLan
  onDesign?: (id: DesignId) => Promise<boolean>
  onWheelSpeed?: (m: MucLan, o?: { flush?: boolean }) => void
}) {
  const [open, setOpen] = useState(false)
  const [geo, setGeo] = useState<Partial<Geo> | null>(() => load<Partial<Geo> | null>(KEY, null))
  const [op, setOp] = useState<number | null>(() => load<number | null>(OP_KEY, null))
  const [blur, setBlur] = useState<number | null>(() => load<number | null>(BLUR_KEY, null))
  const [vp, setVp] = useState(viewport)
  const box = useRef<HTMLDivElement>(null)

  // Áp giá trị đã lưu, kẹp về vùng hợp lệ của khung nhìn hiện tại.
  //
  // Điểm dễ làm sai: KHÔNG ghi giá trị đã kẹp trở lại setting đã lưu. Cắm laptop
  // vào màn ngoài rồi rút ra, nếu ghi đè thì cấu hình lớn mất vĩnh viễn. Giữ
  // nguyên bản lưu thì cắm lại là nó tự trở về.
  useEffect(() => {
    if (!geo) { clearCss(); return }
    applyCss(fit(geo, vp.w, vp.h))
  }, [geo, vp])

  // Trong suốt và Làm mờ đi đường riêng: không phụ thuộc khung nhìn nên không
  // cần `fit`, và `clearCss` của bốn thanh hình học không được đụng vào chúng.
  useEffect(() => {
    const el = document.documentElement.style
    if (op === null) el.removeProperty('--panel-op')
    else el.setProperty('--panel-op', String(Math.max(OP_MIN, Math.min(op, 100)) / 100))
  }, [op])

  useEffect(() => {
    const el = document.documentElement.style
    if (blur === null) el.removeProperty('--bg-blur')
    else el.setProperty('--bg-blur', `${Math.max(0, Math.min(blur, 30))}px`)
  }, [blur])

  useEffect(() => {
    let raf = 0
    function onResize() {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setVp(viewport()))
    }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); cancelAnimationFrame(raf) }
  }, [])

  // Esc đóng, bấm ra ngoài đóng. Không bẫy focus — đây là tiện ích phụ, không
  // phải hộp thoại; bẫy focus sẽ chặn người dùng quay lại ô tìm kiếm.
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setOpen(false) }
    function onDown(e: MouseEvent) {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onDown)
    }
  }, [open])

  const live: Geo = geo ? fit(geo, vp.w, vp.h) : currentFromCss()

  // Ghi sau khi kéo dừng 250ms. Kéo một lượt sinh một lần ghi, không phải hai
  // trăm lần. `save()` tự gom debounce; thả chuột gọi `flushSettings()` để
  // gửi ngay không cần chờ.
  const commit = useCallback((next: Geo) => { setGeo(next); save(KEY, next) }, [])
  const commitOp = useCallback((next: number) => { setOp(next); save(OP_KEY, next) }, [])
  const commitBlur = useCallback((next: number) => { setBlur(next); save(BLUR_KEY, next) }, [])

  const coLan = !!onWheelSpeed && !flat
  const tkMacDinh = !onDesign || design === THIET_KE_MAC_DINH
  const lanMacDinh = !coLan || wheelSpeed === MUC_LAN_MAC_DINH

  const reset = useCallback(() => {
    setOp(null); setBlur(null)
    save(OP_KEY, null); save(BLUR_KEY, null)
    if (!flat) { setGeo(null); save(KEY, null); clearCss() }
    // Chỉ gọi khi đang khác mặc định: đổi thiết kế là tải một file CSS.
    if (!tkMacDinh) void onDesign?.(THIET_KE_MAC_DINH)
    if (!lanMacDinh) onWheelSpeed?.(MUC_LAN_MAC_DINH, { flush: true })
    flushSettings()
  }, [flat, tkMacDinh, lanMacDinh, onDesign, onWheelSpeed])

  // Đổi W thì kéo P và ANG về vùng hợp lệ của W mới — `fit` lo việc đó, nên
  // chỉ cần gửi W mới vào là đủ.
  const setW = (W: number) => commit(fit({ ...live, W }, vp.w, vp.h))
  const setH = (H: number) => commit({ ...live, H })
  const setP = (P: number) => commit(fit({ ...live, P }, vp.w, vp.h))
  const setAng = (ANG: number) => commit(fit({ ...live, ANG }, vp.w, vp.h))

  const [wLo, wHi] = wRange(live.P, live.ANG, vp.w)
  const [hLo, hHi] = hRange(vp.h)
  const [pLo, pHi] = pRange(live.W, live.ANG)
  const [aLo, aHi] = angRange(live.W, live.P)

  const def = defaults(live.W)
  // Chỉ chạm mỗi thanh Trong suốt cũng là đã rời mặc định — nếu không, nút
  // Mặc định nằm im và không có cách nào lấy lại nền đục.
  const isDefault = (flat || !geo) && op === null && blur === null && tkMacDinh && lanMacDinh
  const ten = 'Cài đặt'
  const goiY = isDefault ? 'Đang dùng mặc định'
    : flat ? 'Mặc định: Kính hoa, đục, không mờ'
    : `Mặc định: Kính hoa, lăn mức ${MUC_LAN_MAC_DINH}, ${def.P}px · ${def.ANG}°`

  return (
    <div className="dial" ref={box}>
      {open && (
        <div className="dial__pop" role="group" aria-label={ten}>
          <div className="dial__hd">
            <span>{ten}</span>
            <button type="button" className="dial__x" onClick={() => setOpen(false)}
                    aria-label="Đóng">
              <X size={11} weight="bold" />
            </button>
          </div>

          {onDesign && (
            <div className="dial__tk" role="group" aria-labelledby="dial-tk">
              <p className="dial__muc" id="dial-tk">Thiết kế</p>
              {NHOM_CAI_DAT.map(({ nhom, ids }) => (
                <div className="dial__grp" key={nhom || 'le'}>
                  <span className="dial__nhom">{nhom}</span>
                  <div className="dial__seg">
                    {ids.map((id) => (
                      <button type="button" key={id} aria-pressed={design === id}
                              onClick={() => { if (id !== design) void onDesign(id) }}>
                        <span className={`swt swt--${id}`} aria-hidden="true" />
                        {DESIGNS[id].ten}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {coLan && (
            <Row id="lan" label="Lăn chuột đổi tab" unit="" wide
                 min={1} max={5} step={1} value={wheelSpeed}
                 onChange={(v) => { if (laMucLan(v)) onWheelSpeed?.(v) }}
                 hien={(v) => MUC_LAN[v as MucLan]?.ten ?? ''}
                 onSizing={() => {}} onRelease={flushSettings} />
          )}
          {(onDesign || coLan) && <div className="dial__sep" />}

          {!flat && <>
          <Row id="w" label="Rộng" unit="px"
               min={wLo} max={wHi} step={10} value={live.W} onChange={setW}
               onSizing={onSizing} onRelease={flushSettings} />
          <Row id="h" label="Cao" unit="px"
               min={hLo} max={hHi} step={10} value={live.H} onChange={setH}
               onSizing={onSizing} onRelease={flushSettings} />
          <Row id="p" label="Khoảng cách" unit="px"
               min={pLo} max={pHi} step={10} value={live.P} onChange={setP}
               onSizing={onSizing} onRelease={flushSettings} />
          <Row id="a" label="Góc" unit="°"
               min={aLo} max={aHi} step={0.5} value={live.ANG} onChange={setAng}
               onSizing={onSizing} onRelease={flushSettings} />

          {/* Vạch ngăn: bốn thanh trên ràng buộc lẫn nhau qua ba bất đẳng thức,
              thanh này thì không liên quan gì tới hình học. Xếp chung một khối
              là mời người dùng đi tìm mối liên hệ không tồn tại. */}
          <div className="dial__sep" />
          </>}
          <Row id="op" label="Trong suốt" unit="%"
               min={OP_MIN} max={100} step={5} value={op ?? 100} onChange={commitOp}
               onSizing={onSizing} onRelease={flushSettings} />

          <Row id="blur" label="Làm mờ" unit="px"
               min={0} max={30} step={2} value={blur ?? BLUR_DEFAULT}
               onChange={commitBlur} onSizing={onSizing} onRelease={flushSettings} />
          {design === 'coban' && <span className="dial__hint">Không áp dụng cho nền lưới</span>}

          <div className="dial__ft">
            <span className="dial__hint">{goiY}</span>
            <button type="button" className="dial__reset" onClick={reset} disabled={isDefault}>
              Mặc định
            </button>
          </div>
        </div>
      )}

      <button
        type="button" className={`dial__btn ${open ? 'is-on' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Cài đặt"
        title="Cài đặt"
      >
        <Sliders size={15} />
      </button>
    </div>
  )
}

interface RowProps {
  id: string
  label: string
  unit: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  onSizing: (on: boolean) => void
  onRelease: () => void
  /** Chữ hiện bên phải thay cho số + đơn vị (thanh tốc độ lăn hiện tên mức) */
  hien?: (v: number) => string
  /** Cột nhãn rộng hơn cho nhãn dài */
  wide?: boolean
}

function Row({ id, label, unit, min, max, step, value, onChange, onSizing, onRelease, hien, wide }: RowProps) {
  // Giá trị hiển thị phải kẹp trong [min, max] hiện hành: khi người dùng đổi
  // một thanh khác, khoảng của thanh này co lại và giá trị cũ có thể rơi ra
  // ngoài. Không kẹp thì thumb dính vào mép mà số lại hiện giá trị khác.
  const v = Math.max(min, Math.min(value, max))
  const shown = step < 1 ? v.toFixed(1) : Math.round(v)
  const stuck = max - min < step

  return (
    <label className={`dial__row ${wide ? 'dial__row--rong' : ''}`} htmlFor={`dial-${id}`}>
      <span className="dial__lb">{label}</span>
      <input
        id={`dial-${id}`} type="range"
        min={min} max={max} step={step} value={v} disabled={stuck}
        onPointerDown={() => onSizing(true)}
        onPointerUp={() => { onSizing(false); onRelease() }}
        onPointerCancel={() => { onSizing(false); onRelease() }}
        onKeyUp={onRelease}
        onBlur={onRelease}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="dial__px" aria-live="polite">{hien ? hien(v) : `${shown} ${unit}`}</span>
    </label>
  )
}
