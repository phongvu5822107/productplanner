export type Kind = 'text' | 'num' | 'int'

export interface ColumnMeta {
  key: string
  label: string
  full_label: string
  kind: Kind
}

export interface GroupMeta { title: string; keys: string[] }

export interface Meta {
  columns: ColumnMeta[]
  groups: GroupMeta[]
  numeric_kinds: string[]
  source_path: string
  fts: boolean
}

export type SourcePickResult = { path: string | null; ok?: boolean; error?: string }

export type RunStatus = 'OK' | 'SKIPPED' | 'NEEDS_REVIEW' | 'FAILED' | 'RUNNING'

export interface Run {
  run_id: number
  started_at: string
  finished_at: string | null
  trigger: string
  source_path?: string | null
  status: RunStatus
  rows_read: number
  rows_new: number
  rows_changed: number
  rows_gone: number
  rows_returned: number
  cells_changed: number
  stock_changed: number
  note?: string | null
  error?: string | null
}

export interface Status {
  /** Số SKU đang có trong Excel. SKU đã rời không tính. */
  total: number
  last_run: Run | null
  needs_review: number
}

export type ProductValue = string | number | null

export interface Product {
  sku_id: number
  model: string
  model_norm: string
  is_present: number
  extra: Record<string, ProductValue>
  [key: string]: unknown
}

export interface SearchResult {
  total: number
  limit: number
  offset: number
  order: string
  direction: SortDir
  items: Product[]
}

export type SortDir = 'asc' | 'desc'

export interface LookupHit {
  /** Nguyên văn người dùng gõ, để họ dò lại được dòng nào trong danh sách */
  input: string
  product: Product
}

export interface LookupResult {
  asked: number
  /** MỌI mã theo đúng thứ tự đã dán; `product` là null khi không tìm thấy.
   *  Đây là thứ tự của bảng xem trước VÀ của file xuất. */
  rows: {
    input: string
    product: Product | null
    /** Chỉ khi gửi kèm `sl` (khung Review): tổng SL đọc được của mọi dòng cùng mã,
     *  số dòng đã gộp, và có dòng SL không đọc được (dòng đó không cộng). */
    sl?: number
    gop?: number
    sl_loi?: boolean
  }[]
  items: LookupHit[]
  missing: string[]
  duplicates: string[]
  overflow: number
}

export interface Facet { value: string; count: number }
export interface Facets { brand: Facet[]; category: Facet[]; series: Facet[]; sale_status: Facet[] }

export interface SearchFilters {
  brand?: string
  category?: string
  series?: string
  /** Giá trị cột Trạng thái của Excel, khớp nguyên văn. */
  status?: string
  missing?: string
  has?: string
  /** 'has' = chỉ SKU có ô Tổng tồn kho (kể cả 0; trống khác 0). Luôn hiện
   *  chip bỏ được — không lọc ẩn. */
  stock?: 'has'
}

/** Một dòng biểu đồ Trạng thái. status null = "Chưa có trạng thái". */
export interface StatusSlice { status: string | null; total: number; stock_value: number }

export type ChangeKind = 'MODEL_ADDED' | 'MODEL_REMOVED' | 'VALUE' | 'PARAM'

export interface Change {
  id?: number
  run_id?: number
  sku_id?: number
  model?: string | null
  model_norm: string | null
  brand?: string | null
  series?: string | null
  change_type: ChangeKind | string
  column_key: string | null
  column_label: string | null
  old_value: string | null
  new_value: string | null
  changed_at?: string
  started_at?: string
}

export interface Warning {
  id: number
  kind: string
  model: string | null
  excel_row: number | null
  detail: string | null
}

export interface SchemaRow {
  id: number
  position: number | null
  header_text: string | null
  mapped_to: string | null
  status: string
}

export interface RunDetail {
  run: Run
  changes: Change[]
  warnings: Warning[]
  schema: SchemaRow[]
}

/** Số SKU đang có của một hãng, kèm tiền vốn tồn kho. */
export interface BrandCount {
  brand: string
  total: number
  /** Giá NK (VND) × Tổng SL tồn, cộng trên mọi SKU đang có của hãng. */
  stock_value: number
}

export interface MissingByBrand {
  brand: string
  total: number
  missing: number
}

export interface MissingPrice {
  count: number
  by_brand: MissingByBrand[]
}

export interface MissingItem {
  sku_id: number
  model: string
  product_name: string | null
  brand: string | null
  series: string | null
}

export interface MissingPage {
  total: number
  limit: number
  offset: number
  items: MissingItem[]
}

export interface StockItem {
  sku_id: number
  brand: string | null
  model: string
  product_name: string | null
  stock_mb: number | null
  stock_mn: number | null
  stock_total: number | null
}

export type StockOrder = 'total' | 'mb' | 'mn' | 'model' | 'brand'

export interface StockList {
  total: number
  limit: number
  offset: number
  order: StockOrder
  direction: SortDir
  items: StockItem[]
}

/** Một lần đổi tồn kho của một SKU: đủ ba cặp, NULL = ô trống. */
export interface StockChange {
  id: number
  run_id: number
  started_at: string
  old_mb: number | null; new_mb: number | null
  old_mn: number | null; new_mn: number | null
  old_total: number | null; new_total: number | null
  changed_at: string
}

export interface DupItem {
  id: number
  model: string | null
  excel_row: number | null
  detail: string | null
}

export interface Duplicates {
  count: number
  run_id: number | null
  started_at: string | null
  items: DupItem[]
}

export interface Overview {
  /** total = SKU đang có. SKU đã rời Excel không được tính vào. */
  totals: { total: number }
  brands: BrandCount[]
  latest_run: Run | null
  recent_changes: Change[]
  missing_price: MissingPrice
  duplicates: { count: number; run_id: number | null }
  stock: { skus: number; total_mb: number; total_mn: number; value_total: number }
  /** SKU có ô Tổng tồn kho (kể cả 0) theo Trạng thái, mọi trạng thái kể cả
   *  NGỦ — giao diện tự ẩn. Sắp theo giá trị tồn giảm dần. */
  statuses: StatusSlice[]
  /** Số liệu khung Việc; null khi todo.db không mở được (Tổng quan vẫn chạy). */
  todo: TodoSummary | null
}

export interface CloneResult {
  run: {
    status: RunStatus
    run_id?: number
    note?: string | null
    error?: string | null
    [k: string]: unknown
  }
}

export interface ExportResult {
  file: string
  rows: number
  /** Số dòng "không tìm thấy" trong file. 0 nghĩa là mọi mã đều khớp. */
  missing: number
}

export type Theme = 'dark' | 'light'

/** Setting giao diện lưu phía server, khoá `ui.*`. Giá trị do storage.ts hiểu. */
export type UiSettings = Record<string, unknown>

/** Công tắc "Truy cập từ xa". on = Tailscale đang chạy VÀ đang chia sẻ cổng
 *  của tool; url chỉ có khi on. problem = vì sao đang tắt, nếu biết. */
export interface TailscaleState { on: boolean; url: string | null; problem?: string | null }

// --- Khung Việc (todo) -----------------------------------------------------

export type TaskStatus = 'todo' | 'doing' | 'done'
export type TaskPriority = 'high' | 'normal' | 'low'
/** Nhóm nhắc, theo thứ tự hiện: quá hạn → đến hạn → sắp hạn → lâu không đụng → còn lại → xong. */
export type TaskGroup = 'overdue' | 'due' | 'soon' | 'stale' | 'other' | 'done'

/** Mã sản phẩm gắn vào việc. `missing`: mã không còn trong DB (model = null);
 *  `present = false`: mã đã rời Excel nhưng còn trong DB. */
export interface TaskSku {
  sku_id: number
  model: string | null
  present: boolean
  missing: boolean
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  remind_date: string | null
  created_at: string
  /** Phiên bản để chống ghi đè: gửi lại nguyên văn khi sửa việc. */
  updated_at: string
  touched_at: string
  done_at: string | null
  group: TaskGroup
  /** overdue: số ngày trễ · soon: số ngày còn lại · stale: số ngày chưa đụng ·
   *  due: 0 khi hạn hôm nay, hoặc số ngày kể từ ngày nhắc khi reason = 'remind'. */
  days: number | null
  /** Chỉ ở nhóm due: hạn hôm nay, hay do ngày nhắc lại. */
  reason: 'due' | 'remind' | null
  /** Ngày nhắc nằm sau hạn chót (cho phép, card hiện chữ mờ). */
  remind_after_due: boolean
  last_log: { text: string; created_at: string } | null
  log_count: number
  skus: TaskSku[]
}

export interface TaskLog {
  id: number
  task_id: number
  text: string
  created_at: string
  edited_at: string | null
}

export interface TodoSummary {
  overdue: number
  due: number
  soon: number
  stale: number
  /** Cần xử lý = quá hạn + đến hạn. */
  need: number
  /** Số việc chưa xong. */
  open: number
}

export type TodoStatusFilter = 'open' | 'todo' | 'doing' | 'done' | 'all'
export type TodoOrder = 'default' | 'due' | 'created' | 'touched'

export interface TodoFilters {
  status: TodoStatusFilter
  priority?: TaskPriority
  /** `need` = quá hạn + đến hạn. */
  group?: 'need' | TaskGroup
  q?: string
  order: TodoOrder
}

export interface TodoList {
  items: Task[]
  total: number
  /** Tổng toàn bộ việc chưa xong — không chạy theo bộ lọc. */
  summary: TodoSummary
  /** Kết quả nhập TodoList.txt lần đầu — server trả đúng một lần, sau đó null. */
  import_note?: { imported: number; skipped: number } | null
}

/** Việc gửi lên: không `id` là tạo mới; có `id` thì kèm `updated_at`. Khoá vắng = giữ
 *  nguyên, `null` = xoá giá trị. */
export interface TaskInput {
  id?: number
  updated_at?: string
  title?: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string | null
  remind_date?: string | null
  sku_ids?: number[]
}

// --- Khung BOM (chỉ trên máy tính) -------------------------------------------

export type BomModel = 'haiku' | 'sonnet' | 'opus'
export type BomEffort = 'low' | 'medium' | 'high' | 'xhigh' | 'max'

export interface BomCheck {
  trang_thai: 'san_sang' | 'chua_cai' | 'ban_cu' | 'chua_dang_nhap'
  phien_ban: string | null
  chi_tiet: string
}

export interface BomStartInput {
  ten_file?: string
  du_lieu_b64?: string
  chu?: string
  cham_toan_bo: boolean
  model: BomModel
  effort: BomEffort
  /** false: chỉ chạy script, không gọi Claude (không bốc được ảnh/PDF). */
  dung_claude: boolean
}

/** `claude_status`: da_cham · bo_qua · khong_co_claude · "loi: <câu>". */
export interface BomKetQua {
  out_file: string
  n_dong: number
  n_chac: number
  n_gui: number
  n_sua: number
  n_them: number
  diem: number | null
  nhan_xet: string
  claude_status: string
}

export type BomBuoc = 'ranh' | 'doc' | 'khop' | 'cham' | 'ghi' | 'xong' | 'loi' | 'huy'

export interface BomStatus {
  run_id: number | null
  buoc: BomBuoc
  chi_tiet: string
  giay: number
  ket_qua: BomKetQua | null
  loi: string | null
}

export type BomLessonKind = 'ghi_nho' | 'dong_nghia' | 'mac_dinh' | 'giai_ma'
export type BomLessonStatus = 'cho_duyet' | 'da_duyet' | 'da_bo' | 'tat'

export interface BomLesson {
  id: number
  kind: BomLessonKind
  khoa: string
  gia_tri: unknown
  status: BomLessonStatus
  nguon: 'co_san' | 'claude' | 'tay'
  so_lan: number
  ly_do: string | null
  bang_chung: { run_id: number; stt: number }[]
  thay_cho: number | null
  created_at: string
  decided_at: string | null
  /** Bài ghi_nho: model của mã được nhớ. */
  ten_ma?: string | null
  /** "Sửa bài cũ": giá trị của bài đang thay. */
  cu?: { gia_tri: unknown; ten_ma: string | null }
}

export interface BomRun {
  id: number
  created_at: string
  finished_at: string | null
  kind: 'excel' | 'csv' | 'text' | 'image' | 'pdf'
  input_name: string | null
  status: 'running' | 'done' | 'failed' | 'cancelled'
  cham_toan_bo: number
  model: string | null
  effort: string | null
  claude_status: string | null
  n_dong: number | null
  n_chac: number | null
  n_gui: number | null
  n_sua: number | null
  n_them: number | null
  diem: number | null
  nhan_xet: string | null
  out_file: string | null
  cost_usd: number | null
  error: string | null
}

/** Một mã Tengen tìm được (ô "Tìm mã Tengen" của form thêm bài học). */
export interface BomCode {
  sku_id: number
  model: string
  ten: string | null
  loai: string | null
  thong_so: Record<string, string>
  ton_mb: number | null
  ton_mn: number | null
  gia_list: number | null
}

/** Kết quả nạp Excel đã sửa: số bài ghi nhớ chờ duyệt vừa tạo + dòng không học được. */
export interface BomLearn { run_id: number; n_de_xuat: number; loi: string[] }

// --- Khung Đặt hàng (review đặt hàng theo sale plan) -------------------------

/** Đèn của một dòng: đủ hàng để bán theo plan / thiếu / mã chưa có trong Master. */
export type DhDen = 'du' | 'thieu' | 'moi'

export interface DhGoiY { sku_id: number; model: string }

/** Một dòng review = một mã sau khi gộp dòng trùng. `khoa`: "sku:<id>" hoặc
 *  "moi:<mã chuẩn hoá>" — khoá gửi lại khi Xuất. `ban`: bán theo `thang_ban`. */
export interface DhDong {
  khoa: string
  stt: number
  ma_nhap: string
  stt_nhap: number[]
  plan: number
  gop: number
  roi_master: boolean
  goi_y: DhGoiY[]
  sku_id: number | null
  model: string | null
  hang: string | null
  ton: number
  dang_ve: number
  giu: number
  kha_dung: number
  ban: (number | null)[]
  bq3: number
  den: DhDen
  plan_cao: boolean
  sl_dat: number
}

export interface DhReview {
  thang_ban: number[]
  thang_plan: number
  co_dang_ve: boolean
  co_giu: boolean
  dem: { du: number; thieu: number; moi: number; gop: number }
  dong: DhDong[]
  loi_nhap: string[]
  cap_nhat_luc: string | null
  /** sku_id → lần xuất gần nhất có mã đó trong phiếu. */
  dat_lan_truoc: Record<string, { sl: number; ngay: string }>
}

/** `chon`: STT dòng nhập → sku_id gợi ý người dùng chọn. */
export interface DhReviewInput { text: string; thang_plan?: number; chon?: Record<number, number> }

/** Chỉnh sửa của người dùng trên một dòng; server chỉ nhận ba khoá này. */
export interface DhSua { tick?: boolean; sl_dat?: number; ly_do?: string | null }

export interface DhXuatInput extends DhReviewInput {
  thang_plan: number
  sua: Record<string, DhSua>
  nguoi_de_nghi: string
}

export interface DhFiles { trinh_chieu: string | null; trinh_ky: string | null; check_erp: string | null }

export interface DhXuat { files: DhFiles; lan_id: number }

export interface DhLan {
  id: number
  xuat_luc: string
  ngay_phieu: string
  thang_plan: number
  nguoi_de_nghi: string | null
  so_dong: number
  so_du: number
  so_thieu: number
  so_moi: number
  files: DhFiles
}

// --- Khung P&L (tính lời lãi một báo giá) -------------------------------------

/** Một dòng nhập: ba ô chữ như người dùng gõ / dán. */
export interface PlDongVao { ma: string; sl: string; gia: string }

/** tinh = vào mọi tổng; các trạng thái khác: ô tiền null, có `ghi_chu`. */
export type PlTrangThai = 'tinh' | 'loi' | 'khong_master' | 'chua_von' | 'chua_gia'

export interface PlDong {
  stt: number
  ma: string
  model: string | null
  hang: string | null
  sl: number | null
  gia: number | null
  thanh_tien: number | null
  gia_von: number | null
  thanh_tien_von: number | null
  trang_thai: PlTrangThai
  ghi_chu: string | null
  /** Giá đang báo thấp hơn giá vốn. */
  lo: boolean
}

/** Profit = ban − von, CHƯA VAT; pct = profit / ban (0 khi ban = 0). */
export interface PlTong {
  ban: number
  von: number
  vat_ban: number
  vat_von: number
  ban_gom_vat: number
  von_gom_vat: number
  profit: number
  pct: number
}

export interface PlKetQua {
  dong: PlDong[]
  tong: PlTong
  chua_tinh: number
  vat: number
  cap_nhat_luc?: string | null
}
