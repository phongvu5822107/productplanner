/** Một việc trong danh sách — card kiểu nhiệm vụ (battle pass).
 *
 *  Viền, dải trên và huy hiệu mang màu trạng thái: xanh lá = Chưa bắt đầu, tím =
 *  Đang làm, cam = Xong. Đổi trạng thái bằng cột ba nút vuông ở mép phải (chỉ có
 *  icon; tên hiện khi rê chuột và có trong aria-label). Bấm Xong: sóng điện chạy
 *  trái → phải, đóng dấu HOÀN THÀNH, card trượt ra; Hoàn tác nằm ở toast.
 *  Sửa / xoá vẫn ở ngay trong card, xoá có xác nhận tại chỗ.
 */
import { useEffect, useRef, useState } from 'react'
import { Flag, Lightning, PencilSimple, Trash, Trophy, type Icon } from '@phosphor-icons/react'
import type { Task, TaskStatus } from '@/services/types'
import { ddmm, nhanNhac, TEN_TRANG_THAI } from './nhan'
import { TaskForm, type TaskFormValues } from './TaskForm'

/** Nhịp hiệu ứng Xong, tính từ lúc bấm (ms): card bắt đầu trượt ra ở `roi`, rời
 *  danh sách ở `xong`. Sóng điện chạy 0–0,55 s, dấu đóng xuống 0,6–1,05 s (todo.css).
 *  Export để test rút ngắn. */
export const NHIP = { roi: 1500, xong: 1950 }

const THU_TU: TaskStatus[] = ['todo', 'doing', 'done']
const ICON: Record<TaskStatus, Icon> = { todo: Flag, doing: Lightning, done: Trophy }
/** Hiệu ứng ngắn khi đổi sang Chưa bắt đầu / Đang làm. */
const NHAY_MS = 700

const giamChuyenDong = () =>
  typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Đường gấp khúc của sóng điện (viewBox 400×44, kéo giãn theo bề rộng card). */
const SONG = 'M0 22 L18 10 L30 32 L46 6 L58 36 L74 12 L86 30 L102 4 L116 38 L132 10 L146 32 '
  + 'L162 8 L176 34 L192 12 L206 30 L222 6 L236 36 L252 10 L266 32 L282 8 L296 34 L312 12 '
  + 'L326 30 L342 6 L356 36 L372 14 L386 28 L400 22'

type Fx = 'todo' | 'doing' | 'done' | 'roi'

export function TaskCard({ task, editing, saving, onEdit, onCancel, onSave, onDelete, onOpen, onOpenSku, onStatus }: {
  task: Task
  editing: boolean
  saving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (v: TaskFormValues) => void
  onDelete: () => void
  /** Bấm thân card (ngoài các nút) → mở card nhật ký. */
  onOpen: () => void
  /** Bấm chip mã trong form sửa → mở card SKU. */
  onOpenSku: (skuId: number) => void
  /** Lưu trạng thái mới. Trả `false` nếu không lưu được (card quay về trạng thái cũ).
   *  Với Xong, lời hứa chỉ xong sau khi hiệu ứng đã chạy hết và danh sách đã nạp lại. */
  onStatus: (s: TaskStatus) => Promise<boolean>
}) {
  const [confirming, setConfirming] = useState(false)
  // Trạng thái vừa bấm, hiện ngay trong lúc chờ server (null = theo `task`).
  const [cho, setCho] = useState<TaskStatus | null>(null)
  const [fx, setFx] = useState<Fx | null>(null)
  const [song, setSong] = useState(false)
  const timers = useRef<number[]>([])
  const hen = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
  const huyHen = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = [] }
  useEffect(() => huyHen, [])

  if (editing) {
    return (
      <article className="todo__card is-edit">
        {/* `key` theo updated_at: server báo bản mới thì form nạp lại giá trị mới. */}
        <TaskForm key={task.updated_at} initial={task} label="Đang sửa việc" focusKey={1}
                  onSave={onSave} onCancel={onCancel} onOpenSku={onOpenSku} saving={saving} />
      </article>
    )
  }

  const st = cho ?? task.status
  const ban = cho !== null

  async function chon(next: TaskStatus) {
    if (ban || next === task.status) return
    huyHen()
    setCho(next)
    if (next === 'done') {
      setFx('done')
      setSong(!giamChuyenDong())
      hen(NHIP.roi, () => setFx('roi'))
    } else {
      setFx(next)
      hen(NHAY_MS, () => setFx(null))
    }
    const ok = await onStatus(next)
    if (next === 'done' || !ok) { huyHen(); setFx(null); setSong(false) }
    setCho(null)
  }

  const nhan = nhanNhac(task)
  const Huy = ICON[st]
  return (
    <article className={`todo__card qc qc--${st}${fx ? ` fx-${fx}` : ''}`} data-status={st}>
      <div className="qc__row">
        <span className="qc__badge" aria-hidden="true"><Huy size={15} weight="bold" /></span>

        <div className="qc__main">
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
            <div className="qc__act">
              <button type="button" className="todo__ib" aria-label="Sửa việc" onClick={onEdit}>
                <PencilSimple size={15} aria-hidden="true" />
              </button>
              <button type="button" className="todo__ib" aria-label="Xoá việc"
                      onClick={() => setConfirming(true)}>
                <Trash size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="qc__tiles" role="group" aria-label="Trạng thái">
          {THU_TU.map((s) => {
            const I = ICON[s]
            return (
              <button key={s} type="button" disabled={ban}
                      className={`qc__tile qc__tile--${s}${st === s ? ' on' : ''}${fx === s ? ' pop' : ''}`}
                      aria-label={TEN_TRANG_THAI[s]} data-tip={TEN_TRANG_THAI[s]}
                      aria-pressed={st === s} onClick={() => void chon(s)}>
                <I size={15} weight="bold" aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </div>

      {song && (
        <div className="qc__song" aria-hidden="true">
          <svg viewBox="0 0 400 44" preserveAspectRatio="none"><path d={SONG} /></svg>
          <i />
        </div>
      )}
      {st === 'done' && (
        <span className={`qc__stamp${fx === 'done' || fx === 'roi' ? ' is-new' : ''}`}>HOÀN THÀNH</span>
      )}
    </article>
  )
}
