/** Card nhật ký của một việc: nổi giữa màn (máy tính) / tấm trượt từ dưới lên
 *  (điện thoại), như card SKU.
 *
 *  Đây là nơi ghi tiến độ — mỗi lần một dòng có ngày giờ, dòng cũ sửa/xoá được
 *  tại chỗ. Việc đang "nhắc hôm nay" mà vừa ghi một dòng thì hiện luôn nút dời
 *  nhắc, để người dùng khỏi phải mở form sửa chỉ để đổi một ngày.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PencilSimple, Trash, X } from '@phosphor-icons/react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import type { Task, TaskLog } from '@/services/types'
import { useBackClose } from '@/services/useBackClose'
import { useNarrow } from '@/services/useNarrow'
import '@/features/search/card.css'
import { ddmm, KHONG_THAY, nhanNhac, TEN_TRANG_THAI, TEN_UU_TIEN, XUNG_DOT } from './nhan'
import { SkuChip } from './SkuPicker'

const pad = (n: number) => String(n).padStart(2, '0')

/** Ngày `YYYY-MM-DD` của hôm nay + n ngày, theo giờ máy đang mở giao diện. */
function homNayCong(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const gio = (iso: string) => `${ddmm(iso)} ${iso.slice(11, 16)}`
const loi = (e: unknown) => (e instanceof ApiError ? e.message : String(e))
const daXoa = (e: unknown) => e instanceof ApiError && e.message === KHONG_THAY

export function TaskSheet({ taskId, onClose, onOpenSku, onChanged, escLocked = false, above = false }: {
  taskId: number
  onClose: () => void
  onOpenSku: (skuId: number) => void
  /** Có thay đổi (nhật ký, nhắc lại) → danh sách phía sau nạp lại. */
  onChanged: () => void
  /** Card SKU đang mở đè lên: nhường phím Esc cho nó. */
  escLocked?: boolean
  /** Mở từ TRONG card SKU: nổi lên trên card đó (mặc định nằm dưới, để card SKU mở từ chip luôn ở trên). */
  above?: boolean
}) {
  const { pushToast } = useApp()
  const narrow = useNarrow()
  const [task, setTask] = useState<Task | null>(null)
  const [logs, setLogs] = useState<TaskLog[]>([])
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [editText, setEditText] = useState('')
  const [delId, setDelId] = useState<number | null>(null)
  const [askRemind, setAskRemind] = useState(false)
  const [pickDate, setPickDate] = useState(false)
  // Ngày đang chọn trong ô "Chọn ngày" — chỉ lưu khi bấm Đặt. Chromium (WebView2) bắn
  // change với "0002-10-08" khi người dùng còn đang gõ dở năm; lưu ngay theo change là
  // lưu đúng cái ngày sai đó.
  const [ngayMoi, setNgayMoi] = useState('')
  const inRef = useRef<HTMLInputElement>(null)
  const seq = useRef(0)

  // Việc không còn (xoá ở thiết bị khác): đóng card, nạp lại danh sách, báo.
  const mat = useCallback(() => {
    pushToast({ text: 'Việc này đã bị xoá', tone: 'warn' })
    onChanged()
    onClose()
  }, [pushToast, onChanged, onClose])

  const load = useCallback(async () => {
    const my = ++seq.current
    try {
      const r = await api.todoGet(taskId)
      if (my !== seq.current) return
      setTask(r.task); setLogs(r.logs); setError(null)
    } catch (e: unknown) {
      if (my !== seq.current) return
      if (daXoa(e)) mat(); else setError(loi(e))
    }
  }, [taskId, mat])

  useEffect(() => {
    setTask(null); setLogs([]); setError(null)
    setEditId(null); setDelId(null); setAskRemind(false); setPickDate(false)
    void load()
    return () => { seq.current++ }
  }, [taskId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (task) inRef.current?.focus() }, [task === null])   // eslint-disable-line react-hooks/exhaustive-deps

  // Esc: bỏ sửa dòng → bỏ xác nhận xoá → đóng card. Bắt ở `document` (capture)
  // như các card khác, nên phải tự biết mình đang ở lớp nào; đứng im khi card
  // SKU mở đè lên (stopPropagation không chặn được listener cùng node).
  const lop = useRef({ editId, delId })
  lop.current = { editId, delId }
  useEffect(() => {
    if (escLocked) return
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      if (lop.current.editId !== null) setEditId(null)
      else if (lop.current.delId !== null) setDelId(null)
      else onClose()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose, escLocked])

  useBackClose(true, onClose, narrow)

  const onScrim = (e: React.MouseEvent) => { if (e.target === e.currentTarget) onClose() }

  async function ghi() {
    const t = text.trim()
    if (!t || !task || busy) return
    setBusy(true)
    const hoiNhac = task.group === 'due' && task.reason === 'remind'
    try {
      const r = await api.todoLogAdd(task.id, t)
      setLogs((l) => [r.log, ...l]); setTask(r.task)
      setText(''); setAskRemind(hoiNhac); setPickDate(false)
      onChanged()
    } catch (e: unknown) {
      if (daXoa(e)) mat(); else pushToast({ text: loi(e), tone: 'err' })
    } finally {
      setBusy(false)
      inRef.current?.focus()
    }
  }

  async function luuSua(log: TaskLog) {
    const t = editText.trim()
    if (!t) return
    try {
      const r = await api.todoLogEdit(log.id, t)
      setLogs((l) => l.map((x) => (x.id === log.id ? r.log : x)))
      setTask(r.task); setEditId(null)
      onChanged()
    } catch (e: unknown) {
      if (daXoa(e)) mat(); else pushToast({ text: loi(e), tone: 'err' })
    }
  }

  async function xoaDong(log: TaskLog) {
    try {
      const r = await api.todoLogDelete(log.id)
      setLogs((l) => l.filter((x) => x.id !== log.id))
      setTask(r.task); setDelId(null)
      onChanged()
    } catch (e: unknown) {
      setDelId(null)
      if (daXoa(e)) mat(); else pushToast({ text: loi(e), tone: 'err' })
    }
  }

  async function datNhac(ngay: string | null) {
    if (!task || busy) return
    setBusy(true)
    try {
      const r = await api.todoSave({ id: task.id, updated_at: task.updated_at, remind_date: ngay })
      setTask(r.task); setAskRemind(false); setPickDate(false)
      pushToast({ text: ngay ? `Đã dời nhắc đến ${ddmm(ngay)}` : 'Đã bỏ nhắc', tone: 'ok' })
      onChanged()
    } catch (e: unknown) {
      if (daXoa(e)) { mat(); return }
      pushToast({ text: loi(e), tone: 'err' })
      if (e instanceof ApiError && e.message === XUNG_DOT) {
        // Nạp bản mới nhất; nút nhắc lại vẫn còn để bấm lại với updated_at mới.
        try {
          const r = await api.todoGet(task.id)
          setTask(r.task); setLogs(r.logs)
        } catch (e2: unknown) { if (daXoa(e2)) mat() }
      }
    } finally { setBusy(false) }
  }

  const nhan = task ? nhanNhac(task) : null
  return createPortal(
    <div className={`scrim is-on tsheet__scrim ${above ? 'tsheet__scrim--above' : ''}`} onClick={onScrim} role="presentation">
      <div className="card tsheet" role="dialog" aria-modal="true" aria-label={task?.title ?? 'Việc'}>
        <button type="button" className="card__x" onClick={onClose} aria-label="Đóng">
          <X size={13} weight="bold" />
        </button>

        {!task && !error && <div className="card__hd"><Spinner /></div>}
        {!task && error && (
          <div className="card__hd"><ErrorState message={error} onRetry={() => void load()} /></div>
        )}

        {task && (
          <>
            <div className="card__hd tsheet__hd">
              <div className="todo__row todo__meta">
                <span className={`todo__chip todo__chip--st-${task.status}`}>{TEN_TRANG_THAI[task.status]}</span>
                {nhan && <span className={`todo__chip todo__chip--${task.group}`}>{nhan}</span>}
                {task.priority !== 'normal' && (
                  <span className="todo__chip">Ưu tiên {TEN_UU_TIEN[task.priority].toLowerCase()}</span>
                )}
                {task.due_date && <span className="todo__dim">Hạn {ddmm(task.due_date)}</span>}
                {task.remind_date && <span className="todo__dim">Nhắc {ddmm(task.remind_date)}</span>}
              </div>
              <h2 className="tsheet__t">{task.title}</h2>
              {task.description && <p className="tsheet__desc">{task.description}</p>}
              {task.skus.length > 0 && (
                <div className="todo__chips">
                  {task.skus.map((s) => <SkuChip key={s.sku_id} sku={s} onOpen={onOpenSku} />)}
                </div>
              )}
            </div>

            <div className="tsheet__bd">
              <form className="tsheet__add" onSubmit={(e) => { e.preventDefault(); void ghi() }}>
                <input ref={inRef} className="todo__in" type="text" value={text} autoComplete="off"
                       onChange={(e) => setText(e.target.value)}
                       aria-label="Ghi tiến độ" placeholder="Ghi tiến độ…" />
                <button type="submit" className="todo__btn todo__btn--pri"
                        disabled={!text.trim() || busy}>Ghi</button>
              </form>

              {askRemind && (
                <div className="tsheet__remind" role="group" aria-label="Nhắc lại">
                  <span>Nhắc lại:</span>
                  <button type="button" className="todo__btn" disabled={busy}
                          onClick={() => void datNhac(homNayCong(3))}>+3 ngày</button>
                  <button type="button" className="todo__btn" disabled={busy}
                          onClick={() => void datNhac(homNayCong(7))}>+7 ngày</button>
                  <button type="button" className="todo__btn" disabled={busy}
                          onClick={() => { setPickDate((v) => !v); setNgayMoi('') }}>Chọn ngày</button>
                  <button type="button" className="todo__btn" disabled={busy}
                          onClick={() => void datNhac(null)}>Bỏ nhắc</button>
                  {pickDate && (
                    <>
                      <input className="todo__in" type="date" aria-label="Ngày nhắc mới" value={ngayMoi}
                             onChange={(e) => setNgayMoi(e.target.value)} />
                      <button type="button" className="todo__btn todo__btn--pri"
                              disabled={busy || !ngayMoi} onClick={() => void datNhac(ngayMoi)}>Đặt</button>
                    </>
                  )}
                </div>
              )}

              {logs.length === 0
                ? <p className="lst__empty">Chưa có dòng tiến độ nào.</p>
                : (
                  <ol className="tsheet__logs">
                    {logs.map((l) => (
                      <li key={l.id} className="tsheet__log">
                        <span className="tsheet__when">
                          {gio(l.created_at)}
                          {l.edited_at && <em> · đã sửa {ddmm(l.edited_at)}</em>}
                        </span>
                        {editId === l.id ? (
                          <input className="todo__in" type="text" value={editText} autoFocus
                                 aria-label="Sửa dòng nhật ký"
                                 onChange={(e) => setEditText(e.target.value)}
                                 onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void luuSua(l) } }} />
                        ) : (
                          <span className="tsheet__txt">{l.text}</span>
                        )}
                        {delId === l.id ? (
                          <span className="todo__confirm" role="group" aria-label="Xác nhận xoá dòng">
                            <span>Xoá dòng này?</span>
                            <button type="button" className="todo__btn todo__btn--danger"
                                    onClick={() => void xoaDong(l)}>Xoá</button>
                            <button type="button" className="todo__btn"
                                    onClick={() => setDelId(null)}>Huỷ</button>
                          </span>
                        ) : (
                          <span className="todo__act">
                            <button type="button" className="todo__ib" aria-label="Sửa dòng"
                                    onClick={() => { setEditId(l.id); setEditText(l.text); setDelId(null) }}>
                              <PencilSimple size={14} aria-hidden="true" />
                            </button>
                            <button type="button" className="todo__ib" aria-label="Xoá dòng"
                                    onClick={() => { setDelId(l.id); setEditId(null) }}>
                              <Trash size={14} aria-hidden="true" />
                            </button>
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
