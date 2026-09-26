/** Chỉnh hình học trống xoay ngay trên giao diện.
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
import { FilmSlate, Image as ImageIcon, Sliders, X } from '@phosphor-icons/react'
import { useBgMode } from '@/components/Backdrop'
import { flushSettings, load, save } from '@/services/storage'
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

/** `flat`: màn hẹp, trống đã phẳng — bốn thanh hình học 3D vô nghĩa nên ẩn,
 *  chỉ giữ Trong suốt, Làm mờ, Nền. Hình học đã lưu vẫn được áp (vô hại khi
 *  phẳng) và nút Mặc định KHÔNG xoá nó: đó là cấu hình của máy tính, setting
 *  lưu phía server dùng chung mọi thiết bị. */
export function SizeDial({ onSizing, flat = false }: {
  onSizing: (on: boolean) => void
  flat?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [geo, setGeo] = useState<Partial<Geo> | null>(() => load<Partial<Geo> | null>(KEY, null))
  const [op, setOp] = useState<number | null>(() => load<number | null>(OP_KEY, null))
  const [bg, setBg] = useBgMode()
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

  const reset = useCallback(() => {
    setOp(null); setBlur(null)
    save(OP_KEY, null); save(BLUR_KEY, null)
    if (!flat) { setGeo(null); save(KEY, null); clearCss() }
    flushSettings()
  }, [flat])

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
  const isDefault = (flat || !geo) && op === null && blur === null
  const ten = flat ? 'Nền và độ trong' : 'Hình học khung'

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

          {/* Công tắc nền: vườn hoa chạy hay đứng yên. Không phải nút tắt —
              tắt hẳn thì panel trong suốt chẳng còn gì để nhìn xuyên qua. */}
          <div className="dial__row dial__row--sw">
            <span className="dial__lb">Nền</span>
            <button
              type="button" className="dial__sw"
              onClick={() => setBg(bg === 'video' ? 'image' : 'video')}
              aria-pressed={bg === 'video'}
              // KHÔNG dùng chữ "Chuyển sang nền …": nút đổi bản Washi/Sumi ở
              // thanh trên đã mang đúng cụm đó, và hai nhãn trùng nhau thì
              // trình đọc màn hình lẫn test đều không phân biệt được.
              aria-label={bg === 'video' ? 'Đổi nền sang ảnh tĩnh' : 'Đổi nền sang video'}
            >
              {bg === 'video'
                ? <><FilmSlate size={13} weight="fill" /> Động</>
                : <><ImageIcon size={13} weight="fill" /> Tĩnh</>}
            </button>
          </div>

          <div className="dial__ft">
            <span className="dial__hint">
              {isDefault ? 'Đang dùng mặc định' : flat ? 'Mặc định: đục, không mờ' : `Mặc định: ${def.P}px · ${def.ANG}°`}
            </span>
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
        aria-label={flat ? 'Chỉnh nền và độ trong' : 'Chỉnh hình học khung'}
        title={flat ? 'Chỉnh nền và độ trong' : 'Chỉnh hình học khung'}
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
}

function Row({ id, label, unit, min, max, step, value, onChange, onSizing, onRelease }: RowProps) {
  // Giá trị hiển thị phải kẹp trong [min, max] hiện hành: khi người dùng đổi
  // một thanh khác, khoảng của thanh này co lại và giá trị cũ có thể rơi ra
  // ngoài. Không kẹp thì thumb dính vào mép mà số lại hiện giá trị khác.
  const v = Math.max(min, Math.min(value, max))
  const shown = step < 1 ? v.toFixed(1) : Math.round(v)
  const stuck = max - min < step

  return (
    <label className="dial__row" htmlFor={`dial-${id}`}>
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
      <span className="dial__px" aria-live="polite">{shown} {unit}</span>
    </label>
  )
}
