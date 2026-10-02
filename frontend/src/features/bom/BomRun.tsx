/** Tiến độ (khi chạy) và kết quả / lỗi (khi xong) của một lần bốc BOM. */
import type { BomBuoc, BomKetQua, BomStatus } from '@/services/types'

export const DANG_CHAY: BomBuoc[] = ['doc', 'khop', 'cham', 'ghi']
const BUOC: [BomBuoc, string][] = [
  ['doc', 'Đọc đầu vào'], ['khop', 'Khớp mã'], ['cham', 'Claude chấm'], ['ghi', 'Ghi Excel']]

function thoiGian(giay: number) {
  const s = Math.max(0, Math.round(giay))
  return s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút ${s % 60} giây`
}

function claudeNoi(k: BomKetQua) {
  const cs = k.claude_status
  if (cs === 'da_cham') return `Claude sửa ${k.n_sua}, thêm ${k.n_them}`
  if (cs === 'bo_qua') return 'Không có dòng nào cần Claude chấm'
  if (cs === 'khong_co_claude') return 'Claude chưa sẵn sàng — chỉ có kết quả script'
  if (cs.startsWith('loi: ')) return `Claude lỗi, file chỉ có kết quả script: ${cs.slice(5)}`
  return cs
}

export function BomRun({ st, startErr, onCancel, onOpen }: {
  st: BomStatus | null
  startErr: string | null
  onCancel: () => void
  onOpen: (file: string, kieu: 'file' | 'thu_muc') => void
}) {
  if (startErr) return <p className="bom__loi" role="alert">{startErr}</p>
  if (!st || st.buoc === 'ranh') return null

  if (DANG_CHAY.includes(st.buoc)) {
    const i = BUOC.findIndex(([b]) => b === st.buoc)
    return (
      <section className="bom__run" aria-label="Tiến độ">
        <ol className="bom__steps">
          {BUOC.map(([b, ten], j) => (
            <li key={b} className={j < i ? 'is-done' : j === i ? 'is-now' : ''}
                aria-current={j === i ? 'step' : undefined}>{ten}</li>
          ))}
        </ol>
        <div className="bom__now">
          <span>{st.chi_tiet}</span>
          <span className="bom__dim mono">{thoiGian(st.giay)}</span>
          <button type="button" className="btn" onClick={onCancel}>Huỷ</button>
        </div>
      </section>
    )
  }

  if (st.buoc === 'loi') return <p className="bom__loi" role="alert">{st.loi}</p>
  if (st.buoc === 'huy') return <p className="bom__dim">Đã huỷ</p>

  const k = st.ket_qua
  if (!k) return null
  const loiClaude = k.claude_status.startsWith('loi: ')
  return (
    <section className="bom__run bom__kq" aria-label="Kết quả">
      <div className="bom__row">
        <b className="mono bom__out">{k.out_file}</b>
        <span className="bom__dim">{thoiGian(st.giay)}</span>
      </div>
      <ul className="bom__so">
        <li>{k.n_dong} dòng</li>
        <li>{`${k.n_chac}/${k.n_dong} dòng script tự chắc`}</li>
        {k.n_gui > 0 && <li>{`Gửi Claude ${k.n_gui}`}</li>}
        {k.diem !== null && <li className="bom__diem">{`Điểm ${k.diem}`}</li>}
      </ul>
      <p className={loiClaude ? 'bom__loi' : 'bom__cl'}>{claudeNoi(k)}</p>
      {k.nhan_xet && <p className="bom__nx">{k.nhan_xet}</p>}
      <div className="bom__row">
        <button type="button" className="btn btn--go" onClick={() => onOpen(k.out_file, 'file')}>Mở file</button>
        <button type="button" className="btn" onClick={() => onOpen(k.out_file, 'thu_muc')}>Mở thư mục</button>
      </div>
    </section>
  )
}
