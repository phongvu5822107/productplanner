/** Định dạng số và thời gian.
 *
 *  Số theo đúng quy ước của Master Data: PHẨY ngăn hàng nghìn, CHẤM cho phần
 *  lẻ — 1,598 · 3,163,000 · 88.2. (Bản trước theo vi-VN nên ngược với Excel.) */
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const nf2 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

export function num(v: unknown): string {
  if (v === null || v === undefined || v === '') return ''
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n)) return String(v)
  return Number.isInteger(n) ? nf0.format(n) : nf2.format(n)
}

export function count(v: number | null | undefined): string {
  return nf0.format(v ?? 0)
}

export function pct(part: number, whole: number): string {
  if (!whole) return '0%'
  return `${Math.round((part / whole) * 100)}%`
}

/** Timestamp ISO của SQLite (không có timezone) → giờ địa phương dễ đọc. */
export function when(iso: string | null | undefined, withSeconds = false): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const p = (n: number) => String(n).padStart(2, '0')
  const hms = withSeconds
    ? `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
    : `${p(d.getHours())}:${p(d.getMinutes())}`
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${hms}`
}

export function ago(iso: string | null | undefined): string {
  if (!iso) return 'chưa clone lần nào'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const s = Math.round((Date.now() - d.getTime()) / 1000)
  if (s < 90) return 'vừa xong'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} phút trước`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} giờ trước`
  return `${Math.round(h / 24)} ngày trước`
}

export function cellText(value: unknown, kind: string): string {
  if (value === null || value === undefined || value === '') return ''
  if (kind === 'num' || kind === 'int') return num(value)
  return String(value)
}

/** Tiền đồng rút gọn cho ô bento.
 *
 *  Ô bento rộng chừng 150px; 12.038.894.786 tràn ra ngoài và không ai đọc
 *  mười một chữ số để so hai hãng. Số đầy đủ luôn nằm trong `title` của ô.
 *
 *  null/undefined trả '—' chứ không phải '0': hãng không có tồn kho khác hẳn
 *  hãng có tồn trị giá không đồng. Cùng phân biệt mà panel Tồn kho giữ giữa
 *  ô trống và số 0.
 */
export function money(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—'
  const n = Number(v)
  if (!Number.isFinite(n)) return '—'
  if (Math.abs(n) >= 1e9) return `${nf2.format(n / 1e9)} tỷ`
  if (Math.abs(n) >= 1e6) return `${nf2.format(n / 1e6)} tr`
  return nf0.format(n)
}
