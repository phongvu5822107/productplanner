/** Bảng nhập Model · SL của khung Đặt hàng — lớp bọc mỏng của BangNhap.
 *
 *  Dán 2 cột có tab vào ô Model là điền cả SL (ghép 'dau-cuoi': ô đầu là Model,
 *  ô cuối là SL). Xem components/BangNhap.tsx.
 *
 *  Gửi lên server vẫn là chữ: mỗi dòng có nội dung thành "model\tsl" — server
 *  đọc như một bảng 2 cột copy từ Excel (app/dat_hang/tinh.py: tach_dong). */
import {
  BangNhap, chuaDongCuoiBang, danVaoBang, donDongBang, slHopLe, type CotNhap, type DongBang,
} from '@/components/BangNhap'

export { slHopLe }

export type DongNhap = { ma: string; sl: string }
type Cot = 'ma' | 'sl'

const COTS: CotNhap[] = [
  { key: 'ma', nhan: 'Model', goiY: 'Dán cột Model từ Excel' },
  { key: 'sl', nhan: 'SL', so: true, goiY: 'SL' },
]

const trong = (d: DongNhap) => !d.ma.trim() && !d.sl.trim()
const veDong = (rows: DongBang[]): DongNhap[] => rows.map((d) => ({ ma: d.ma ?? '', sl: d.sl ?? '' }))

/** Chừa đúng một dòng trống ở cuối (bỏ các dòng trống thừa ở đuôi). */
export function chuaDongCuoi(rows: DongNhap[]): DongNhap[] {
  return veDong(chuaDongCuoiBang(rows, COTS))
}

/** Bỏ mọi dòng trống ở giữa (số dòng trên bảng = "Dòng n" server báo), chừa một dòng cuối. */
export function donDong(rows: DongNhap[]): DongNhap[] {
  return veDong(donDongBang(rows, COTS))
}

/** Chữ gửi server: một dòng "model\tsl" cho mỗi dòng có nội dung. */
export function thanhChu(rows: DongNhap[]): string {
  return rows.filter((d) => !trong(d)).map((d) => `${d.ma.trim()}\t${d.sl.trim()}`).join('\n')
}

/** Dán `chu` (nhiều dòng) vào ô `cot` của dòng `i`. null = để trình duyệt tự dán. */
export function danVao(rows: DongNhap[], i: number, cot: Cot, chu: string): DongNhap[] | null {
  const ra = danVaoBang(rows, i, cot, chu, COTS, 'dau-cuoi')
  return ra && veDong(ra)
}

export function NhapMa({ rows, onChange }: { rows: DongNhap[]; onChange: (rows: DongNhap[]) => void }) {
  return (
    <BangNhap cots={COTS} rows={rows} onChange={(r) => onChange(veDong(r))}
              nhanBang="Danh sách mã + SL" ghep="dau-cuoi"
              huongDan="Dán cột Model rồi cột SL, hoặc dán cả 2 cột vào ô Model" />
  )
}
