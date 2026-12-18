/** Bảng nhập nhiều cột dùng chung — khung Đặt hàng (Model · SL) và khung P&L
 *  (Model · SL · Giá đang báo).
 *
 *  Mặc định một dòng trống. Dán nhiều dòng vào một ô thì điền xuống từ dòng
 *  đó, bảng tự thêm dòng và luôn chừa đúng một dòng trống ở cuối để gõ / dán
 *  tiếp. Dán một giá trị đơn thì để trình duyệt dán bình thường vào ô.
 *
 *  Dán nhiều cột (có tab) ghép theo `ghep` của từng bảng:
 *  - 'dau-cuoi' (Đặt hàng): dán vào cột đầu thì ô đầu → cột đầu, ô cuối → cột
 *    cuối; dán vào cột khác thì ô cuối → cột đó.
 *  - 'trai-phai' (P&L): ô thứ k → cột (cột được dán + k), ô thừa bỏ. */
import { useRef, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react'
import './bangnhap.css'

export interface CotNhap {
  key: string
  nhan: string
  /** Tên ô cho screen reader (`${aria} dòng n`); mặc định `nhan`. Đặt riêng khi
   *  hai bảng cùng nằm trên trống có cột trùng tên (Model, SL). */
  aria?: string
  /** Căn phải, chữ mono, tô đỏ khi không phải số dương. */
  so?: boolean
  /** Chữ mờ trong ô khi bảng còn trống. */
  goiY?: string
  /** Kiểm ô số; mặc định `slHopLe`. */
  hopLe?: (s: string) => boolean
}

export type DongBang = Record<string, string>
export type Ghep = 'trai-phai' | 'dau-cuoi'

/** SL hợp lệ như server đọc: chữ số (phẩy/chấm ngăn), lớn hơn 0. */
export function slHopLe(s: string): boolean {
  const t = s.trim()
  return /^\d[\d.,]*$/.test(t) && /[1-9]/.test(t)
}

export function dongTrongBang(cots: CotNhap[]): DongBang {
  return Object.fromEntries(cots.map((c) => [c.key, '']))
}

const trong = (d: DongBang) => Object.values(d).every((v) => !v.trim())

/** Chừa đúng một dòng trống ở cuối (bỏ các dòng trống thừa ở đuôi). */
export function chuaDongCuoiBang(rows: DongBang[], cots: CotNhap[]): DongBang[] {
  let n = rows.length
  while (n > 0 && trong(rows[n - 1])) n -= 1
  return [...rows.slice(0, n), dongTrongBang(cots)]
}

/** Bỏ mọi dòng trống ở giữa, chừa một dòng cuối. */
export function donDongBang(rows: DongBang[], cots: CotNhap[]): DongBang[] {
  return chuaDongCuoiBang(rows.filter((d) => !trong(d)), cots)
}

/** Dán `chu` (nhiều dòng / nhiều cột) vào ô `key` của dòng `i`. null = để trình duyệt tự dán. */
export function danVaoBang(rows: DongBang[], i: number, key: string, chu: string,
                           cots: CotNhap[], ghep: Ghep): DongBang[] | null {
  const dong = chu.replace(/\r\n?/g, '\n').split('\n')
  if (dong.length > 1 && dong[dong.length - 1] === '') dong.pop()
  if (dong.length <= 1 && !chu.includes('\t')) return null
  const vt = cots.findIndex((c) => c.key === key)
  const dau = cots[0].key
  const cuoi = cots[cots.length - 1].key
  const ra = rows.map((d) => ({ ...d }))
  dong.forEach((tho, k) => {
    const o = tho.split('\t').map((x) => x.trim())
    const d = ra[i + k] ?? (ra[i + k] = dongTrongBang(cots))
    if (ghep === 'trai-phai') {
      o.forEach((v, j) => { if (vt + j < cots.length) d[cots[vt + j].key] = v })
    } else if (key === dau) {
      d[dau] = o[0]
      if (o.length > 1) d[cuoi] = o[o.length - 1]
    } else {
      d[key] = o[o.length - 1]
    }
  })
  for (let j = 0; j < ra.length; j += 1) ra[j] ??= dongTrongBang(cots)
  return chuaDongCuoiBang(ra, cots)
}

export interface BangNhapProps {
  cots: CotNhap[]
  rows: DongBang[]
  onChange: (rows: DongBang[]) => void
  nhanBang: string
  ghep: Ghep
  /** Chữ dưới bảng khi chưa có dòng nào. */
  huongDan?: string
  /** Gọi thêm khi bấm Xoá hết (sau khi bảng về một dòng trống). */
  onXoaHet?: () => void
  /** Đặt bên phải hàng "N dòng · Xoá hết" (vd. các nút chạy của khung). */
  benPhai?: ReactNode
}

export function BangNhap({ cots, rows, onChange, nhanBang, ghep, huongDan, onXoaHet, benPhai }: BangNhapProps) {
  const hop = useRef<HTMLDivElement>(null)
  const n = rows.filter((d) => !trong(d)).length
  // Độ rộng cột lấy từ biến CSS (--bn-stt, --bn-<key>, --bn-x), mặc định như cũ: khung nào cần
  // (điện thoại) thì thu cột số lại trong CSS của mình.
  const luoi = { gridTemplateColumns: `var(--bn-stt, 34px) ${cots.map((c) => (c.so ? `var(--bn-${c.key}, 120px)` : 'minmax(0, 1fr)')).join(' ')} var(--bn-x, 30px)` }

  const sua = (i: number, key: string, v: string) =>
    onChange(chuaDongCuoiBang(rows.map((d, j) => (j === i ? { ...d, [key]: v } : d)), cots))

  const dan = (e: ClipboardEvent<HTMLInputElement>, i: number, key: string) => {
    const moi = danVaoBang(rows, i, key, e.clipboardData.getData('text/plain'), cots, ghep)
    if (!moi) return
    e.preventDefault()
    onChange(moi)
  }

  const di = (e: KeyboardEvent<HTMLInputElement>, i: number, key: string) => {
    const buoc = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!buoc) return
    const o = hop.current?.querySelector<HTMLInputElement>(`input[data-dong="${i + buoc}"][data-cot="${key}"]`)
    if (!o) return
    e.preventDefault()
    o.focus()
    o.select()
  }

  return (
    <div className="bn">
      {/* data-vfx-tinh: bảng nhập là chỗ người dùng đang gõ; hiệu ứng chuyển app không chạy số ở đây. */}
      <div className="bn__bang" role="group" aria-label={nhanBang} ref={hop} data-vfx-tinh="">
        <div className="bn__bh" style={luoi} aria-hidden="true">
          <span className="n">#</span>
          {cots.map((c) => <span key={c.key} className={c.so ? 'so' : undefined}>{c.nhan}</span>)}
          <span />
        </div>
        {rows.map((d, i) => {
          const cuoi = i === rows.length - 1
          return (
            <div key={i} className="bn__dong" style={luoi}>
              <span className="n mono bn__nho">{cuoi ? '' : i + 1}</span>
              {cots.map((c) => {
                const v = d[c.key] ?? ''
                const sai = !!c.so && v.trim() !== '' && !(c.hopLe ?? slHopLe)(v)
                return (
                  <input key={c.key} className={`bn__o${c.so ? ' bn__o--so mono' : ''}${sai ? ' is-bad' : ''}`}
                         aria-label={`${c.aria ?? c.nhan} dòng ${i + 1}`} aria-invalid={sai || undefined}
                         inputMode={c.so ? 'decimal' : undefined} value={v} data-dong={i} data-cot={c.key}
                         placeholder={i === 0 && cuoi ? c.goiY : undefined}
                         onChange={(e) => sua(i, c.key, e.target.value)} onPaste={(e) => dan(e, i, c.key)}
                         onKeyDown={(e) => di(e, i, c.key)} />
                )
              })}
              {cuoi ? <span /> : (
                <button type="button" className="bn__x" aria-label={`Xoá dòng ${i + 1}`}
                        onClick={() => onChange(chuaDongCuoiBang(rows.filter((_, j) => j !== i), cots))}>×</button>
              )}
            </div>
          )
        })}
      </div>
      <div className="bn__row">
        <span className="bn__nho">{n > 0 ? `${n} dòng` : huongDan}</span>
        {n > 0 && (
          <button type="button" className="btn bn__btn"
                  onClick={() => { onChange([dongTrongBang(cots)]); onXoaHet?.() }}>Xoá hết</button>
        )}
        {benPhai && <div className="bn__phai">{benPhai}</div>}
      </div>
    </div>
  )
}
