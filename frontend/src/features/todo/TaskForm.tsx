/** Form việc: dùng chung cho card trống (thêm) và chế độ sửa trong card.
 *
 *  Một bố cục cho cả hai, để người dùng không phải học hai kiểu nhập. Khác
 *  nhau đúng ở nút: card trống chỉ có Lưu; sửa có Lưu · Huỷ (Esc = Huỷ).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Task, TaskPriority, TaskSku, TaskStatus } from '@/services/types'
import { TEN_TRANG_THAI, TEN_UU_TIEN } from './nhan'
import { SkuPicker } from './SkuPicker'

export interface TaskFormValues {
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  remind_date: string | null
  /** Danh sách mã gắn — luôn gửi đủ (thay toàn bộ). */
  sku_ids: number[]
}

export function TaskForm({ initial, initialSkus, label, onSave, onCancel, onOpenSku, saving = false, focusKey = 0 }: {
  initial?: Task
  /** Mã gắn sẵn cho việc mới (card SKU → "Thêm việc cho mã này"). */
  initialSkus?: TaskSku[]
  /** Tên của form cho trình đọc màn hình (và cho test): "Việc mới" / "Đang sửa việc". */
  label: string
  onSave: (v: TaskFormValues) => void
  /** Có thì form hiện nút Huỷ và nghe phím Esc. */
  onCancel?: () => void
  /** Bấm chip mã → mở card SKU. */
  onOpenSku?: (skuId: number) => void
  saving?: boolean
  /** Đổi giá trị này (khác 0) thì focus nhảy vào ô tên. */
  focusKey?: number
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? 'normal')
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? 'todo')
  const [due, setDue] = useState(initial?.due_date ?? '')
  const [remind, setRemind] = useState(initial?.remind_date ?? '')
  const [desc, setDesc] = useState(initial?.description ?? '')
  const [skus, setSkus] = useState<TaskSku[]>(initial?.skus ?? initialSkus ?? [])
  const titleRef = useRef<HTMLInputElement>(null)

  // preventScroll: lệnh từ khung khác (card SKU → "Thêm việc cho mã này") focus lúc mặt
  // Việc còn đang xoay vào — để trình duyệt tự cuộn tới ô nhập là kéo lệch cả trống.
  useEffect(() => { if (focusKey) titleRef.current?.focus({ preventScroll: true }) }, [focusKey])

  const ok = title.trim() !== '' && !saving

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!ok) return
    onSave({
      title: title.trim(),
      description: desc.trim() || null,
      status, priority,
      due_date: due || null,
      remind_date: remind || null,
      sku_ids: skus.map((x) => x.sku_id),
    })
  }

  return (
    <form className="todo__form" aria-label={label} onSubmit={submit}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && onCancel) { e.stopPropagation(); onCancel() }
          }}>
      <input ref={titleRef} className="todo__in todo__in--title" type="text" value={title}
             onChange={(e) => setTitle(e.target.value)}
             placeholder="Việc cần làm…" aria-label="Tên việc" autoComplete="off" />
      <div className="todo__grid">
        <label className="todo__fld">
          <span>Ưu tiên</span>
          <select className="todo__in" value={priority} aria-label="Ưu tiên"
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            {(['high', 'normal', 'low'] as const).map((p) =>
              <option key={p} value={p}>{TEN_UU_TIEN[p]}</option>)}
          </select>
        </label>
        <label className="todo__fld">
          <span>Trạng thái</span>
          <select className="todo__in" value={status} aria-label="Trạng thái"
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            {(['todo', 'doing', 'done'] as const).map((s) =>
              <option key={s} value={s}>{TEN_TRANG_THAI[s]}</option>)}
          </select>
        </label>
        <label className="todo__fld">
          <span>Hạn chót</span>
          <input className="todo__in" type="date" value={due} aria-label="Hạn chót"
                 onChange={(e) => setDue(e.target.value)} />
        </label>
        <label className="todo__fld">
          <span>Ngày nhắc lại</span>
          <input className="todo__in" type="date" value={remind} aria-label="Ngày nhắc lại"
                 onChange={(e) => setRemind(e.target.value)} />
        </label>
      </div>
      <textarea className="todo__in todo__in--desc" rows={2} value={desc} aria-label="Mô tả"
                onChange={(e) => setDesc(e.target.value)} placeholder="Mô tả (không bắt buộc)" />
      <SkuPicker value={skus} onChange={setSkus} onOpenSku={onOpenSku} />
      <div className="todo__act">
        {onCancel && (
          <button type="button" className="todo__btn" onClick={onCancel}>Huỷ</button>
        )}
        <button type="submit" className="todo__btn todo__btn--pri" disabled={!ok}>Lưu</button>
      </div>
    </form>
  )
}
