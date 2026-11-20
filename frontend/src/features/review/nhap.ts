/** Bảng nhập của khung Review: Model · SL · Giá đang báo — dùng chung cho ba nút.
 *
 *  Review gửi mã + SL để tra; P&L gửi cả ba cột; Đặt hàng gửi "mã\tSL" mỗi dòng. Ô trống để
 *  server điền mặc định (SL 1, Giá = Giá List), nên ở đây chỉ cắt khoảng trắng, không đoán. */
import { donDongBang, slHopLe, type CotNhap, type DongBang } from '@/components/BangNhap'
import type { PlDongVao } from '@/services/types'

/** Giá copy từ ô định dạng tiền: bỏ ký hiệu tiền như server (pl.rs: doc_gia). */
export const giaHopLe = (s: string) => slHopLe(s.replace(/₫|vnđ|vnd|đ/gi, ''))

// Tên ô riêng ("Model báo giá dòng n"): giữ đúng tên cũ của bảng P&L.
export const COTS: CotNhap[] = [
  { key: 'ma', nhan: 'Model', aria: 'Model báo giá', goiY: 'Dán từ Excel: Model · SL · Giá' },
  { key: 'sl', nhan: 'SL', aria: 'SL báo giá', so: true, goiY: 'SL' },
  { key: 'gia', nhan: 'Giá báo', so: true, goiY: 'Giá đang báo', hopLe: giaHopLe },
]

const o = (d: DongBang, k: string) => (d[k] ?? '').trim()

/** Các dòng gửi P&L: bỏ dòng trống, giữ thứ tự. */
export const thanhDong = (rows: DongBang[]): PlDongVao[] => rows
  .map((d) => ({ ma: o(d, 'ma'), sl: o(d, 'sl'), gia: o(d, 'gia') }))
  .filter((d) => d.ma || d.sl || d.gia)

/** Chữ gửi Đặt hàng: mỗi dòng có Model hoặc SL thành "mã\tSL" (dòng chỉ có SL để server
 *  báo "thiếu mã"; dòng chỉ có Giá không liên quan tới Đặt hàng). */
export const chuDatHang = (rows: DongBang[]): string => rows
  .filter((d) => o(d, 'ma') || o(d, 'sl'))
  .map((d) => `${o(d, 'ma')}\t${o(d, 'sl')}`)
  .join('\n')

/** Cặp gửi tra mã: các dòng có Model, giữ thứ tự; SL để nguyên chữ cho server đọc. */
export function choTra(rows: DongBang[]): { models: string[]; sl: string[] } {
  const co = rows.filter((d) => o(d, 'ma'))
  return { models: co.map((d) => o(d, 'ma')), sl: co.map((d) => o(d, 'sl')) }
}

/** Có ít nhất một dòng có Model — ba nút khoá khi chưa có. */
export const coMa = (rows: DongBang[]) => rows.some((d) => o(d, 'ma') !== '')

/** Lưu vào trạng thái phiên: mỗi dòng có nội dung thành "ma\tsl\tgia". */
export const luuNhap = (rows: DongBang[]): string => rows
  .filter((d) => d.ma || d.sl || d.gia)
  .map((d) => [d.ma ?? '', d.sl ?? '', d.gia ?? ''].join('\t'))
  .join('\n')

/** Đọc lại bảng đã lưu: bỏ dòng trống, chừa một dòng trống cuối. */
export const docNhap = (text: string): DongBang[] => donDongBang(
  text.split('\n').map((line) => {
    const [ma = '', sl = '', gia = ''] = line.split('\t')
    return { ma, sl, gia }
  }),
  COTS,
)
