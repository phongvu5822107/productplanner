/** Bài học của khung BOM: chờ duyệt (Duyệt · Bỏ) và đã duyệt (lọc loại, Tắt/Bật).
 *  Mọi bài Claude đề xuất đều chờ người dùng duyệt — bài chưa duyệt không đổi kết quả. */
import { useState } from 'react'
import { Pill } from '@/components/Bits'
import type { BomLesson, BomLessonKind } from '@/services/types'

export const LOAI: Record<BomLessonKind, string> = {
  ghi_nho: 'Ghi nhớ', dong_nghia: 'Đồng nghĩa', mac_dinh: 'Mặc định', giai_ma: 'Giải mã',
}

function giaTri(kind: BomLessonKind, gt: unknown, tenMa?: string | null) {
  if (kind === 'ghi_nho') return tenMa ?? `#${String(gt)}`
  if (typeof gt === 'string' || typeof gt === 'number') return String(gt)
  return JSON.stringify(gt)
}

export function noiDung(b: BomLesson) {
  const moi = giaTri(b.kind, b.gia_tri, b.ten_ma)
  return b.cu ? `${b.khoa}: ${giaTri(b.kind, b.cu.gia_tri, b.cu.ten_ma)} → ${moi}` : `${b.khoa} → ${moi}`
}

export function BomPending({ items, onDecide }: {
  items: BomLesson[]
  onDecide: (id: number, duyet: boolean) => void
}) {
  const ten = `Bài học chờ duyệt (${items.length})`
  return (
    <section className="bom__box" aria-label={ten}>
      <h3 className="bom__h">{ten}</h3>
      {items.length === 0 && <p className="bom__dim">Không có bài học nào chờ duyệt.</p>}
      {items.map((b) => (
        <article key={b.id} className="bom__les">
          <div className="bom__row">
            <Pill tone="info">{LOAI[b.kind]}</Pill>
            {b.cu && <Pill tone="warn">Sửa bài cũ</Pill>}
            {b.so_lan > 1 && <span className="bom__dim">{`×${b.so_lan}`}</span>}
          </div>
          <p className="bom__val mono">{noiDung(b)}</p>
          {b.ly_do && <p className="bom__ly">{b.ly_do}</p>}
          {b.bang_chung.length > 0 && (
            <p className="bom__dim">
              {'Bằng chứng: ' + b.bang_chung.map((x) => `dòng ${x.stt} (lần #${x.run_id})`).join(', ')}
            </p>
          )}
          <div className="bom__row bom__act">
            <button type="button" className="btn btn--go" onClick={() => onDecide(b.id, true)}>Duyệt</button>
            <button type="button" className="btn" onClick={() => onDecide(b.id, false)}>Bỏ</button>
          </div>
        </article>
      ))}
    </section>
  )
}

export function BomApproved({ items, onToggle }: {
  items: BomLesson[]
  onToggle: (id: number, bat: boolean) => void
}) {
  const [loai, setLoai] = useState<BomLessonKind | ''>('')
  const hien = loai ? items.filter((b) => b.kind === loai) : items
  return (
    <section className="bom__box" aria-label="Bài học đã duyệt">
      <label className="bom__sel">
        <span>Lọc loại</span>
        <select value={loai} onChange={(e) => setLoai(e.target.value as BomLessonKind | '')}>
          <option value="">Tất cả</option>
          {(Object.keys(LOAI) as BomLessonKind[]).map((k) => <option key={k} value={k}>{LOAI[k]}</option>)}
        </select>
      </label>
      {hien.length === 0 && <p className="bom__dim">Chưa có bài học nào.</p>}
      {hien.map((b) => {
        const bat = b.status === 'da_duyet'
        return (
          <article key={b.id} className={`bom__les ${bat ? '' : 'is-off'}`}>
            <div className="bom__row">
              <Pill tone={bat ? 'info' : 'muted'}>{LOAI[b.kind]}</Pill>
              {b.nguon === 'co_san' && <span className="bom__dim">Có sẵn</span>}
              <button type="button" className="btn bom__tog" onClick={() => onToggle(b.id, !bat)}>
                {bat ? 'Tắt' : 'Bật'}
              </button>
            </div>
            <p className="bom__val mono">{noiDung(b)}</p>
            {b.ly_do && <p className="bom__ly">{b.ly_do}</p>}
          </article>
        )
      })}
    </section>
  )
}
