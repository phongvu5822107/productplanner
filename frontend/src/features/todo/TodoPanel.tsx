/** Khung Việc: danh sách việc cần theo dõi, thay TodoList.txt.
 *
 *  Card trống luôn nằm đầu danh sách — không có nút "Thêm việc" riêng. Danh
 *  sách nạp lại sau mỗi lần ghi (việc mới có thể rơi ra ngoài bộ lọc đang đặt;
 *  toast "Đã lưu" là xác nhận).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { FilterShell } from '@/components/FilterBar'
import { Empty } from '@/components/List'
import type {
  Task, TaskGroup, TaskSku, TaskStatus, TodoFilters, TodoList, TodoOrder, TodoStatusFilter,
} from '@/services/types'
import { TEN_NHOM, XUNG_DOT } from './nhan'
import { NHIP, TaskCard } from './TaskCard'
import { TaskForm, type TaskFormValues } from './TaskForm'
import { TaskSheet } from './TaskSheet'
import './todo.css'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

const DEBOUNCE = 250

const TRANG_THAI: { key: TodoStatusFilter; label: string }[] = [
  { key: 'open', label: 'Chưa xong' }, { key: 'doing', label: 'Đang làm' },
  { key: 'todo', label: 'Chưa bắt đầu' }, { key: 'done', label: 'Xong' },
  { key: 'all', label: 'Tất cả' },
]
const SAP: { key: TodoOrder; label: string }[] = [
  { key: 'default', label: 'Sắp: Mặc định' }, { key: 'due', label: 'Sắp: Hạn chót' },
  { key: 'created', label: 'Sắp: Mới tạo' }, { key: 'touched', label: 'Sắp: Mới đụng' },
]
const NHOM_LOC: { key: string; label: string }[] = [
  { key: '', label: 'Nhắc: mọi nhóm' }, { key: 'need', label: 'Nhắc: cần xử lý' },
  { key: 'overdue', label: 'Nhắc: quá hạn' }, { key: 'due', label: 'Nhắc: đến hạn' },
  { key: 'soon', label: 'Nhắc: sắp hạn' }, { key: 'stale', label: 'Nhắc: lâu không đụng' },
]
const MAC_DINH: TodoFilters = { status: 'open', order: 'default' }

/** Lệnh "mở Việc ..." từ nơi khác. `n` tăng mỗi lần bấm, để bấm lại cùng một chỗ
 *  vẫn là một lệnh mới.
 *
 *  - `group` (ô Tổng quan): đặt lại bộ lọc, chỉ giữ nhóm Nhắc này.
 *  - `skus` (card SKU → "Thêm việc cho mã này"): card trống gắn sẵn các mã, focus ô
 *    tên. KHÔNG đụng bộ lọc — card trống luôn nằm đầu danh sách dù lọc gì. */
export interface TodoPreset {
  group?: 'need' | 'overdue' | 'due' | 'soon' | 'stale' | 'other'
  skus?: TaskSku[]
  n: number
}

/** Làm tươi theo đồng hồ: app nằm ở khay qua nửa đêm thì nhãn "Nhắc hôm nay" phải tự đổi. */
const LAM_TUOI_MS = 60 * 60 * 1000

export function TodoPanel({ preset, onPresetDone, onOpenSku, escLocked = false, active = false }: {
  preset?: TodoPreset
  /** Gọi sau khi đã áp `preset`, để App xoá nó (giống StockPanel). */
  onPresetDone?: (n: number) => void
  /** Bấm chip mã (trong form hoặc card nhật ký) → App mở card SKU. */
  onOpenSku: (sku: number) => void
  /** Card SKU đang mở đè lên: card nhật ký nhường phím Esc. */
  escLocked?: boolean
  /** Khung Việc đang là mặt trước của trống: vừa chuyển sang `true` thì nạp lại. */
  active?: boolean
}) {
  const { pushToast, dataVersion, setTodoSummary } = useApp()
  const [data, setData] = useState<TodoList | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<TodoFilters>(MAC_DINH)
  const [text, setText] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [openId, setOpenId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  // Card trống: đổi `blankKey` để dựng lại form rỗng; `focusKey` đưa focus về ô tên.
  const [blankKey, setBlankKey] = useState(0)
  const [focusKey, setFocusKey] = useState(0)
  // Mã gắn sẵn cho card trống kế tiếp (chỉ một lần: lưu xong là về rỗng).
  const [skusMoi, setSkusMoi] = useState<TaskSku[]>()
  const timer = useRef<number | null>(null)
  const bd = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0)
  const lamTuoi = useCallback(() => setTick((n) => n + 1), [])

  // Chỉ response của lời gọi MỚI NHẤT được ghi (gõ nhanh / đổi lọc liên tiếp).
  const seq = useRef(0)
  const load = useCallback(async () => {
    const my = ++seq.current
    try {
      const r = await api.todoList(filters)
      if (my !== seq.current) return
      setData(r)
      setError(null)
      setTodoSummary(r.summary)   // nút Việc ở thanh đáy và ô Tổng quan đọc số này
      // Lần đầu mở sau khi nhập TodoList.txt: server trả kết quả đúng một lần. App chạy
      // không có console, nên đây là chỗ duy nhất người dùng thấy nó.
      const n = r.import_note
      if (n) {
        pushToast({
          text: `Đã nhập ${n.imported} việc từ TodoList.txt${n.skipped ? ` (bỏ ${n.skipped} dòng sai mẫu)` : ''}`,
          tone: n.skipped ? 'warn' : 'info',
        })
      }
    } catch (e: unknown) {
      if (my !== seq.current) return
      setError(e instanceof ApiError ? e.message : String(e))
    }
  }, [filters, setTodoSummary, pushToast])

  useEffect(() => { void load() }, [load, dataVersion, tick])

  // Làm tươi: khi khung được mở, khi cửa sổ lấy lại focus, và mỗi 60 phút.
  const truoc = useRef(active)
  useEffect(() => {
    if (active && !truoc.current) lamTuoi()
    truoc.current = active
  }, [active, lamTuoi])
  useEffect(() => {
    window.addEventListener('focus', lamTuoi)
    const id = window.setInterval(lamTuoi, LAM_TUOI_MS)
    return () => { window.removeEventListener('focus', lamTuoi); window.clearInterval(id) }
  }, [lamTuoi])

  // Lệnh có `group` THAY toàn bộ lọc, kể cả từ khoá đang gõ dở. Lệnh có `skus` chỉ dựng
  // lại card trống (đưa danh sách về đầu để thấy nó) và không đụng gì khác.
  useEffect(() => {
    if (!preset) return
    if (preset.skus) {
      setSkusMoi(preset.skus)
      setBlankKey((k) => k + 1)
      setFocusKey((k) => k + 1)
      if (bd.current) bd.current.scrollTop = 0
    }
    if (!preset.skus || preset.group) {
      if (timer.current) window.clearTimeout(timer.current)
      setText('')
      setEditingId(null)
      setFilters(preset.group ? { ...MAC_DINH, group: preset.group } : MAC_DINH)
    }
    onPresetDone?.(preset.n)
  }, [preset, onPresetDone])

  // Debounce ô lọc chữ: gõ từng chữ không bắn từng request.
  const onText = (v: string) => {
    setText(v)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const q = v.trim()
      setFilters((f) => {
        const { q: _q, ...rest } = f
        return q ? { ...rest, q } : rest
      })
    }, DEBOUNCE)
  }
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  // Giá trị rỗng nghĩa là BỎ khoá lọc đó, không phải lọc theo chuỗi rỗng.
  const patch = (p: Partial<TodoFilters>) => setFilters((f) => {
    const next = { ...f, ...p }
    if (!next.priority) delete next.priority
    if (!next.group) delete next.group
    return next
  })

  const loi = (e: unknown) => e instanceof ApiError ? e.message : String(e)

  async function save(values: TaskFormValues, task?: Task) {
    setSaving(true)
    try {
      await api.todoSave(task ? { id: task.id, updated_at: task.updated_at, ...values } : values)
      pushToast({ text: 'Đã lưu', tone: 'ok' })
      if (task) setEditingId(null)
      else { setBlankKey((k) => k + 1); setFocusKey((k) => k + 1); setSkusMoi(undefined) }
      await load()
    } catch (e: unknown) {
      pushToast({ text: loi(e), tone: 'err' })
      if (task && e instanceof ApiError && e.message === XUNG_DOT) {
        // Nạp bản mới nhất vào card, giữ chế độ sửa với giá trị mới.
        try {
          const { task: moi } = await api.todoGet(task.id)
          setData((d) => d && { ...d, items: d.items.map((t) => (t.id === moi.id ? moi : t)) })
        } catch (e2: unknown) {
          pushToast({ text: loi(e2), tone: 'err' })
          setEditingId(null)
          await load()
        }
      }
    } finally {
      setSaving(false)
    }
  }

  /** Đổi trạng thái từ ba nút trên card: chỉ gửi {id, updated_at, status}.
   *
   *  Xong: chờ hiệu ứng trên card chạy hết (NHIP.xong tính từ lúc bấm) rồi mới nạp lại —
   *  card rời danh sách đúng lúc nó trượt ra — và báo toast có Hoàn tác. */
  async function doiTrangThai(task: Task, status: TaskStatus): Promise<boolean> {
    const t0 = Date.now()
    let moi: Task
    try {
      moi = (await api.todoSave({ id: task.id, updated_at: task.updated_at, status })).task
    } catch (e: unknown) {
      pushToast({ text: loi(e), tone: 'err' })
      // Bản trên card đã cũ: nạp lại để lần bấm sau gửi đúng updated_at.
      if (e instanceof ApiError && e.message === XUNG_DOT) await load()
      return false
    }
    if (status === 'done') {
      const con = NHIP.xong - (Date.now() - t0)
      if (con > 0) await new Promise((r) => window.setTimeout(r, con))
      const truoc = task.status
      pushToast({
        text: `Hoàn thành: ${task.title}`, tone: 'ok',
        action: { label: 'Hoàn tác', run: () => void hoanTac(moi, truoc) },
      })
    }
    await load()
    return true
  }

  /** Trả việc vừa Xong về trạng thái cũ. Dùng updated_at của lần lưu Xong — bản cũ sẽ
   *  bị coi là xung đột. */
  async function hoanTac(t: Task, ve: TaskStatus) {
    try {
      await api.todoSave({ id: t.id, updated_at: t.updated_at, status: ve })
      pushToast({ text: 'Đã hoàn tác', tone: 'info' })
    } catch (e: unknown) {
      pushToast({ text: loi(e), tone: 'err' })
    }
    await load()
  }

  async function remove(task: Task) {
    try {
      await api.todoDelete(task.id)
      pushToast({ text: 'Đã xoá', tone: 'ok' })
      if (editingId === task.id) setEditingId(null)
    } catch (e: unknown) {
      pushToast({ text: loi(e), tone: 'err' })
    }
    await load()
  }

  const summary = data?.summary
  const items = data?.items ?? []
  const boLoc = [filters.status !== 'open', filters.priority, filters.group].filter(Boolean).length
  const chiTiet = !data && error   // chưa nạp được lần nào: không dám cho thêm việc
  const timKiem = !!filters.q || filters.status !== 'open' || !!filters.priority || !!filters.group

  return (
    <Panel>
      <div className="panel__hd">
        <div className="panel__top">
          <IconKhung id="todo" />
          <h2 className="panel__t">Việc</h2>
          <span className="panel__n" data-vfx="so">{summary?.open ?? 0}</span>
          <span className="panel__sub" data-vfx="so">{summary ? `${summary.need} cần xử lý` : ''}</span>
          <input className="todo__q" type="search" value={text}
                 onChange={(e) => onText(e.target.value)}
                 placeholder="Lọc việc…" aria-label="Lọc việc" />
        </div>
        <FilterShell count={boLoc} cols={4}>
          <select className="fsel" aria-label="Lọc trạng thái việc" value={filters.status}
                  onChange={(e) => patch({ status: e.target.value as TodoStatusFilter })}>
            {TRANG_THAI.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
          <select className="fsel" aria-label="Lọc ưu tiên việc" value={filters.priority ?? ''}
                  onChange={(e) => patch({ priority: (e.target.value || undefined) as TodoFilters['priority'] })}>
            <option value="">Ưu tiên: mọi mức</option>
            <option value="high">Ưu tiên: cao</option>
            <option value="normal">Ưu tiên: bình thường</option>
            <option value="low">Ưu tiên: thấp</option>
          </select>
          <select className="fsel" aria-label="Lọc nhóm nhắc" value={filters.group ?? ''}
                  onChange={(e) => patch({ group: (e.target.value || undefined) as TodoFilters['group'] })}>
            {NHOM_LOC.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
          <select className="fsel" aria-label="Sắp xếp việc" value={filters.order}
                  onChange={(e) => patch({ order: e.target.value as TodoOrder })}>
            {SAP.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
        </FilterShell>
      </div>

      <div className="panel__bd" ref={bd}>
        {!data && !error && <Spinner />}
        {chiTiet && <ErrorState message={error!} onRetry={() => void load()} />}
        {!chiTiet && (
          <div className="todo__list">
            <div className="todo__card is-new">
              <TaskForm key={blankKey} label="Việc mới" focusKey={focusKey} initialSkus={skusMoi}
                        onSave={(v) => void save(v)} onOpenSku={onOpenSku} saving={saving} />
            </div>
            {error && <ErrorState message={error} onRetry={() => void load()} />}
            {data && items.length === 0 && (
              <Empty>{timKiem ? 'Không có việc nào khớp bộ lọc.' : 'Chưa có việc nào.'}</Empty>
            )}
            {items.map((t, i) => (
              <div key={t.id} className="todo__item">
                {filters.order === 'default' && (i === 0 || items[i - 1].group !== t.group) && (
                  <h3 className="todo__grp">{TEN_NHOM[t.group as TaskGroup]}</h3>
                )}
                <TaskCard task={t} editing={editingId === t.id} saving={saving}
                          onEdit={() => setEditingId(t.id)}
                          onCancel={() => setEditingId(null)}
                          onSave={(v) => void save(v, t)}
                          onDelete={() => void remove(t)}
                          onOpen={() => setOpenId(t.id)} onOpenSku={onOpenSku}
                          onStatus={(s) => doiTrangThai(t, s)} />
              </div>
            ))}
          </div>
        )}
      </div>
      {openId !== null && (
        <TaskSheet taskId={openId} onClose={() => setOpenId(null)} onOpenSku={onOpenSku}
                   onChanged={() => void load()} escLocked={escLocked} />
      )}
    </Panel>
  )
}
