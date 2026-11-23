/** Client cho API JSON của server (backend Rust).
 *
 *  Mọi endpoint đều là POST tới /api/<tên>. Lỗi được chuẩn hoá thành một loại
 *  Error duy nhất: giao diện chỉ cần bắt `ApiError`, không phải phân biệt giữa
 *  lỗi mạng, HTTP 500 và JSON hỏng — ba thứ đó với người dùng là một.
 */
import type {
  CloneResult, Duplicates, ExportResult, Facets, Meta, MissingPage, Overview, Product, SourcePickResult,
  LookupResult, RunDetail, Run, SearchFilters, SearchResult, SortDir, Status, Change, UiSettings,
  StockList, StockOrder, StockChange, TailscaleState,
  Task, TaskInput, TaskLog, TodoFilters, TodoList, TodoSummary,
  BomCheck, BomCode, BomLearn, BomLesson, BomLessonKind, BomLessonStatus, BomRun, BomStartInput,
  BomStatus,
  DhLan, DhReview, DhReviewInput, DhXuat, DhXuatInput, PlDongVao, PlKetQua,
} from './types'

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function post<T>(name: string, payload: unknown = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`api/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload ?? {}),
    })
  } catch {
    throw new ApiError('Không kết nối được tới tool. Cửa sổ chạy tool còn mở không?')
  }

  const text = await res.text()
  let data: unknown
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    throw new ApiError(`Máy chủ trả về dữ liệu không đọc được (HTTP ${res.status})`, res.status)
  }

  const err = (data as { error?: string } | null)?.error
  if (err && !(name === 'source_pick' && res.ok && (data as SourcePickResult).ok === false)) {
    throw new ApiError(err, res.status)
  }
  if (!res.ok) throw new ApiError(`Lỗi HTTP ${res.status}`, res.status)
  return data as T
}

export const api = {
  meta: () => post<Meta>('meta'),
  status: () => post<Status>('status'),
  facets: () => post<Facets>('facets'),
  overview: () => post<Overview>('overview'),
  missingPrice: (limit = 40, offset = 0) =>
    post<MissingPage>('missing_price', { limit, offset }),
  duplicates: () => post<Duplicates>('duplicates'),
  stock: (p: { q?: string; order?: StockOrder; direction?: SortDir
            filters?: SearchFilters; limit?: number; offset?: number }) =>
    post<StockList>('stock', p),

  search: (p: {
    query?: string
    filters?: SearchFilters
    limit?: number
    offset?: number
    order?: string
    direction?: SortDir
  }) => post<SearchResult>('search', p),

  /** `sl` (khung Review): SL của từng dòng, cùng thứ tự với `models`; không có thì tra như cũ. */
  lookupMany: (models: string[], sl?: string[]) =>
    post<LookupResult>('lookup_many', sl ? { models, sl } : { models }),

  product: (sku_id: number) =>
    post<{ product: Product; history: Change[]; stock_history: StockChange[] }>('product', { sku_id }),

  // Không truyền limit là lấy TẤT CẢ. Xem chú thích trong app/history.py.
  runs: () => post<{ items: Run[] }>('runs'),
  runDetail: (run_id: number) => post<RunDetail>('run_detail', { run_id }),
  cloneNow: (force = false) => post<CloneResult>('clone_now', { force }),
  sourcePick: () => post<SourcePickResult>('source_pick'),

  exportFile: (p: {
    sku_ids?: number[]
    query?: string
    filters?: SearchFilters
    order?: string
    direction?: SortDir
    models?: string[]
    cols?: string[]
  }) => post<ExportResult>('export', p),

  openExport: (file: string) => post<{ ok: true }>('open_export', { file }),
  setSource: (source_path: string) =>
    post<{ source_path: string }>('set_source', { source_path }),
  uiSettings: () => post<{ values: UiSettings }>('ui_settings'),
  uiSettingsSet: (values: UiSettings) =>
    post<{ values: UiSettings }>('ui_settings_set', { values }),

  // Chỉ dùng được trên máy chạy tool: xem từ xa thì server trả 403.
  tailscaleStatus: () => post<TailscaleState>('tailscale_status'),
  tailscaleOn: () => post<TailscaleState>('tailscale_on'),
  tailscaleOff: () => post<TailscaleState>('tailscale_off'),

  // Khung Việc. Lưu việc kèm `updated_at` đã đọc: lệch thì server từ chối (400,
  // "Việc vừa được sửa ở nơi khác") thay vì ghi đè im lặng.
  todoList: (f: TodoFilters) => post<TodoList>('todo_list', f),
  todoGet: (id: number) => post<{ task: Task; logs: TaskLog[] }>('todo_get', { id }),
  todoSave: (task: TaskInput) => post<{ task: Task }>('todo_save', { task }),
  todoDelete: (id: number) => post<{ ok: true }>('todo_delete', { id }),
  todoLogAdd: (taskId: number, text: string) =>
    post<{ log: TaskLog; task: Task }>('todo_log_add', { task_id: taskId, text }),
  todoLogEdit: (id: number, text: string) =>
    post<{ log: TaskLog; task: Task }>('todo_log_edit', { id, text }),
  todoLogDelete: (id: number) => post<{ task: Task }>('todo_log_delete', { id }),
  todoForSku: (skuId: number) => post<{ items: Task[] }>('todo_for_sku', { sku_id: skuId }),
  todoSummary: () => post<TodoSummary>('todo_summary'),

  // Khung BOM — chỉ trên máy chạy tool (server trả 403 khi xem từ xa).
  bomCheck: () => post<BomCheck>('bom_check'),
  bomClaudeLogin: () => post<{ ok: true }>('bom_claude_login'),
  bomStart: (p: BomStartInput) => post<{ run_id: number }>('bom_start', p),
  bomStatus: () => post<BomStatus>('bom_status'),
  bomCancel: () => post<{ ok: boolean }>('bom_cancel'),
  bomLessons: (status?: BomLessonStatus) =>
    post<{ items: BomLesson[] }>('bom_lessons', status ? { status } : {}),
  bomLessonDecide: (id: number, duyet: boolean) => post<BomLesson>('bom_lesson_decide', { id, duyet }),
  bomLessonToggle: (id: number, bat: boolean) => post<BomLesson>('bom_lesson_toggle', { id, bat }),
  bomHistory: () => post<{ items: BomRun[] }>('bom_history'),
  bomOpen: (file: string, kieu: 'file' | 'thu_muc' = 'file') =>
    post<{ ok: true }>('bom_open', { file, kieu }),
  bomHistoryDelete: (id: number | 'tat_ca') =>
    post<{ ok: true; xoa: number }>('bom_history_delete', id === 'tat_ca' ? { tat_ca: true } : { id }),
  bomLessonDelete: (id: number) => post<{ ok: true }>('bom_lesson_delete', { id }),
  bomLessonAdd: (kind: BomLessonKind, khoa: string, gia_tri: unknown) =>
    post<BomLesson>('bom_lesson_add', { kind, khoa, gia_tri }),
  bomLearn: (ten_file: string, du_lieu_b64: string) => post<BomLearn>('bom_learn', { ten_file, du_lieu_b64 }),
  bomCodes: (q: string) => post<{ items: BomCode[] }>('bom_codes', { q }),

  // Khung Đặt hàng — chỉ tại máy (server trả 403 khi đi qua Tailscale).
  datHangReview: (p: DhReviewInput) => post<DhReview>('dat_hang_review', p),
  datHangXuat: (p: DhXuatInput) => post<DhXuat>('dat_hang_xuat', p),
  datHangLichSu: () => post<{ items: DhLan[] }>('dat_hang_lich_su'),
  datHangMo: (file: string, kieu: 'file' | 'thu_muc' = 'file') =>
    post<{ ok: true }>('dat_hang_mo', { file, kieu }),
  datHangXoaLan: (id: number | 'tat_ca') =>
    post<{ ok: true; xoa: number }>('dat_hang_xoa_lan', id === 'tat_ca' ? { tat_ca: true } : { id }),

  // Khung P&L — chỉ tại máy (server trả 403 khi đi qua Tailscale).
  plTinh: (dong: PlDongVao[]) => post<PlKetQua>('pl_tinh', { dong }),
  plXuat: (dong: PlDongVao[]) => post<{ file: string }>('pl_xuat', { dong }),
  plMo: (file: string, kieu: 'file' | 'thu_muc' = 'file') =>
    post<{ ok: true }>('pl_mo', { file, kieu }),
}
