/** Một việc trong danh sách: xem, sửa tại chỗ, xoá có xác nhận ngay trong card. */
import { useState } from 'react'
import { PencilSimple, Trash } from '@phosphor-icons/react'
import type { Task } from '@/services/types'
import { ddmm, nhanNhac, TEN_TRANG_THAI } from './nhan'
import { TaskForm, type TaskFormValues } from './TaskForm'

export function TaskCard({ task, editing, saving, onEdit, onCancel, onSave, onDelete, onOpen, onOpenSku }: {
  task: Task
  editing: boolean
  saving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (v: TaskFormValues) => void
  onDelete: () => void
  /** Bấm thân card (ngoài hai nút ở góc) → mở card nhật ký. */
  onOpen: () => void
  /** Bấm chip mã trong form sửa → mở card SKU. */
  onOpenSku: (skuId: number) => void
}) {
  const [confirming, setConfirming] = useState(false)

  if (editing) {
    return (
      <article className="todo__card is-edit">
        {/* `key` theo updated_at: server báo bản mới thì form nạp lại giá trị mới. */}
        <TaskForm key={task.updated_at} initial={task} label="Đang sửa việc" focusKey={1}
                  onSave={onSave} onCancel={onCancel} onOpenSku={onOpenSku} saving={saving} />
      </article>
    )
  }

  const nhan = nhanNhac(task)
  return (
    <article className={`todo__card todo__card--${task.group}`}>
      <div className="todo__body" role="button" tabIndex={0} onClick={onOpen}
           onKeyDown={(e) => {
             if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
               e.preventDefault(); onOpen()
             }
           }}>
        <div className="todo__row">
          {task.priority !== 'normal' && (
            <span className={`todo__pri todo__pri--${task.priority}`}>
              <i aria-hidden="true" />
              <span className="sr-only">{task.priority === 'high' ? 'Ưu tiên cao' : 'Ưu tiên thấp'}</span>
            </span>
          )}
          <span className="todo__t">{task.title}</span>
        </div>
        <div className="todo__row todo__meta">
          <span className={`todo__chip todo__chip--st-${task.status}`}>{TEN_TRANG_THAI[task.status]}</span>
          {nhan && <span className={`todo__chip todo__chip--${task.group}`}>{nhan}</span>}
          {task.remind_date && task.group !== 'due' && task.group !== 'overdue' && (
            <span className="todo__dim">Nhắc {ddmm(task.remind_date)}</span>
          )}
          {task.remind_after_due && <span className="todo__dim">Nhắc sau hạn chót</span>}
          {task.skus.length > 0 && <span className="todo__chip">{task.skus.length} mã</span>}
        </div>
        {task.last_log && (
          <p className="todo__log">{ddmm(task.last_log.created_at)} · {task.last_log.text}</p>
        )}
      </div>

      {confirming ? (
        <div className="todo__confirm" role="group" aria-label="Xác nhận xoá"
             onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setConfirming(false) } }}>
          <span>Xoá hẳn việc này và {task.log_count} dòng nhật ký?</span>
          <button type="button" className="todo__btn todo__btn--danger"
                  onClick={() => { setConfirming(false); onDelete() }}>Xoá</button>
          <button type="button" className="todo__btn" onClick={() => setConfirming(false)}>Huỷ</button>
        </div>
      ) : (
        <div className="todo__act">
          <button type="button" className="todo__ib" aria-label="Sửa việc" onClick={onEdit}>
            <PencilSimple size={15} aria-hidden="true" />
          </button>
          <button type="button" className="todo__ib" aria-label="Xoá việc"
                  onClick={() => setConfirming(true)}>
            <Trash size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </article>
  )
}
