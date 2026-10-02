/** 10 lần bốc BOM gần nhất. */
import { Pill } from '@/components/Bits'
import type { BomRun } from '@/services/types'

const ngay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}`

function lau(r: BomRun) {
  if (!r.finished_at) return null
  const s = Math.round((Date.parse(r.finished_at) - Date.parse(r.created_at)) / 1000)
  if (!Number.isFinite(s) || s < 0) return null
  return s < 60 ? `${s} giây` : `${Math.round(s / 60)} phút`
}

function ketQua(r: BomRun) {
  if (r.diem !== null) return `Điểm ${r.diem}`
  if (r.n_dong !== null) return `${r.n_chac ?? 0}/${r.n_dong} chắc`
  return null
}

export function BomHistory({ items, onOpen }: { items: BomRun[]; onOpen: (file: string) => void }) {
  return (
    <section className="bom__box" aria-label="Lịch sử BOM">
      {items.length === 0 && <p className="bom__dim">Chưa có lần bốc BOM nào.</p>}
      <ul className="bom__his">
        {items.map((r) => (
          <li key={r.id} className="bom__hr">
            <span className="bom__dim mono">{ngay(r.created_at)}</span>
            <span className="bom__in-name" title={r.input_name ?? ''}>{r.input_name ?? '—'}</span>
            {r.cham_toan_bo ? <Pill tone="muted">toàn bộ</Pill> : null}
            {r.status === 'failed' && <Pill tone="err">Lỗi</Pill>}
            {r.status === 'cancelled' && <Pill tone="muted">Huỷ</Pill>}
            {r.status === 'running' && <Pill tone="warn">Đang chạy</Pill>}
            {r.status === 'done' && ketQua(r) && <span>{ketQua(r)}</span>}
            {lau(r) && <span className="bom__dim">{lau(r)}</span>}
            {r.status === 'done' && r.out_file && (
              <button type="button" className="btn bom__open" onClick={() => onOpen(r.out_file!)}>Mở file</button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
