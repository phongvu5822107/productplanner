/** Định dạng số và thời gian theo vi-VN.
 *
 *  Dấu phân cách hàng nghìn phải là dấu chấm: 1.598, không phải 1,598. */
const nf0 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })
const nf2 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })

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
