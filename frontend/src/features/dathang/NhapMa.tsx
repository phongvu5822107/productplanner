/** Bảng nhập Model · SL của khung Đặt hàng — thay cho ô dán nguyên khối.
 *
 *  Mặc định một dòng hai ô trống. Dán nhiều dòng vào một ô thì điền xuống từ
 *  dòng đó (dán 2 cột có tab vào ô Model là điền cả SL), bảng tự thêm dòng và
 *  luôn chừa đúng một dòng trống ở cuối để gõ / dán tiếp. Dán một giá trị đơn
 *  thì để trình duyệt dán bình thường vào ô.
 *
 *  Gửi lên server vẫn là chữ: mỗi dòng có nội dung thành "model\tsl" — server
 *  đọc như một bảng 2 cột copy từ Excel (app/dat_hang/tinh.py: tach_dong). */
import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

export interface DongNhap { ma: string; sl: string }
type Cot = 'ma' | 'sl'

const trong = (d: DongNhap) => !d.ma.trim() && !d.sl.trim()

/** Chừa đúng một dòng trống ở cuối (bỏ các dòng trống thừa ở đuôi). */
export function chuaDongCuoi(rows: DongNhap[]): DongNhap[] {
  let n = rows.length
  while (n > 0 && trong(rows[n - 1])) n -= 1
  return [...rows.slice(0, n), { ma: '', sl: '' }]
}

/** Bỏ mọi dòng trống ở giữa (số dòng trên bảng = "Dòng n" server báo), chừa một dòng cuối. */
export function donDong(rows: DongNhap[]): DongNhap[] {
  return chuaDongCuoi(rows.filter((d) => !trong(d)))
}

/** Chữ gửi server: một dòng "model\tsl" cho mỗi dòng có nội dung. */
export function thanhChu(rows: DongNhap[]): string {
  return rows.filter((d) => !trong(d)).map((d) => `${d.ma.trim()}\t${d.sl.trim()}`).join('\n')
}

/** SL hợp lệ như server đọc: chữ số (phẩy/chấm ngăn), lớn hơn 0. */
export function slHopLe(s: string): boolean {
  const t = s.trim()
  return /^\d[\d.,]*$/.test(t) && /[1-9]/.test(t)
}

/** Dán `chu` (nhiều dòng) vào ô `cot` của dòng `i`. null = để trình duyệt tự dán. */
export function danVao(rows: DongNhap[], i: number, cot: Cot, chu: string): DongNhap[] | null {
  const dong = chu.replace(/\r\n?/g, '\n').split('\n')
  if (dong.length > 1 && dong[dong.length - 1] === '') dong.pop()
  if (dong.length <= 1 && !chu.includes('\t')) return null
  const ra = rows.map((d) => ({ ...d }))
  dong.forEach((tho, k) => {
    const o = tho.split('\t').map((x) => x.trim())
    const d = ra[i + k] ?? (ra[i + k] = { ma: '', sl: '' })
    if (cot === 'ma') {
      d.ma = o[0]
      if (o.length > 1) d.sl = o[o.length - 1]
    } else {
      d.sl = o[o.length - 1]
    }
  })
  for (let j = 0; j < ra.length; j += 1) ra[j] ??= { ma: '', sl: '' }
  return chuaDongCuoi(ra)
}

export function NhapMa({ rows, onChange }: { rows: DongNhap[]; onChange: (rows: DongNhap[]) => void }) {
  const hop = useRef<HTMLDivElement>(null)
  const n = rows.filter((d) => !trong(d)).length

  const sua = (i: number, cot: Cot, v: string) =>
    onChange(chuaDongCuoi(rows.map((d, j) => (j === i ? { ...d, [cot]: v } : d))))

  const dan = (e: ClipboardEvent<HTMLInputElement>, i: number, cot: Cot) => {
    const moi = danVao(rows, i, cot, e.clipboardData.getData('text/plain'))
    if (!moi) return
    e.preventDefault()
    onChange(moi)
  }

  const di = (e: KeyboardEvent<HTMLInputElement>, i: number, cot: Cot) => {
    const buoc = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!buoc) return
    const o = hop.current?.querySelector<HTMLInputElement>(`input[data-dong="${i + buoc}"][data-cot="${cot}"]`)
    if (!o) return
    e.preventDefault()
    o.focus()
    o.select()
  }

  return (
    <div className="dh__nhap">
      <div className="dh__bang" role="group" aria-label="Danh sách mã + SL" ref={hop}>
        <div className="dh__bh" aria-hidden="true">
          <span className="n">#</span><span>Model</span><span>SL</span><span />
        </div>
        {rows.map((d, i) => {
          const cuoi = i === rows.length - 1
          const sai = d.sl.trim() !== '' && !slHopLe(d.sl)
          return (
            <div key={i} className="dh__bd2">
              <span className="n mono dh__nho">{cuoi ? '' : i + 1}</span>
              <input className="dh__o" aria-label={`Model dòng ${i + 1}`} value={d.ma} data-dong={i} data-cot="ma"
                     placeholder={i === 0 && cuoi ? 'Dán cột Model từ Excel' : undefined}
                     onChange={(e) => sua(i, 'ma', e.target.value)} onPaste={(e) => dan(e, i, 'ma')}
                     onKeyDown={(e) => di(e, i, 'ma')} />
              <input className={`dh__o dh__o--sl mono${sai ? ' is-bad' : ''}`} aria-label={`SL dòng ${i + 1}`}
                     aria-invalid={sai || undefined} inputMode="decimal" value={d.sl} data-dong={i} data-cot="sl"
                     placeholder={i === 0 && cuoi ? 'SL' : undefined}
                     onChange={(e) => sua(i, 'sl', e.target.value)} onPaste={(e) => dan(e, i, 'sl')}
                     onKeyDown={(e) => di(e, i, 'sl')} />
              {cuoi ? <span /> : (
                <button type="button" className="dh__x" aria-label={`Xoá dòng ${i + 1}`}
                        onClick={() => onChange(chuaDongCuoi(rows.filter((_, j) => j !== i)))}>×</button>
              )}
            </div>
          )
        })}
      </div>
      <div className="dh__row">
        <span className="dh__nho">{n > 0 ? `${n} dòng` : 'Dán cột Model rồi cột SL, hoặc dán cả 2 cột vào ô Model'}</span>
        {n > 0 && (
          <button type="button" className="btn dh__btn" onClick={() => onChange([{ ma: '', sl: '' }])}>Xoá hết</button>
        )}
      </div>
    </div>
  )
}
