import type {
  Duplicates, Facets, Meta, MissingPage, Overview, Product, Run, Status, StockChange, StockList,
  Task, TodoSummary,
  BomLesson, BomRun, BomStatus, DhDong, DhLan, DhReview,
} from '@/services/types'

export const meta: Meta = {
  columns: [
    { key: 'model', label: 'Model', full_label: 'Model', kind: 'text' },
    { key: 'brand', label: 'Hãng', full_label: 'Hãng', kind: 'text' },
    { key: 'category', label: 'Nhóm sản phẩm', full_label: 'Nhóm sản phẩm', kind: 'text' },
    { key: 'series', label: 'Series', full_label: 'Series', kind: 'text' },
    { key: 'product_name', label: 'Sản phẩm', full_label: 'Sản phẩm', kind: 'text' },
    { key: 'specs', label: 'Thông số', full_label: 'Thông số', kind: 'text' },
    { key: 'catalogue', label: 'Catalogue', full_label: 'Catalogue', kind: 'text' },
    { key: 'fob_usd', label: 'FOB', full_label: 'FOB', kind: 'num' },
    { key: 'list_factor', label: 'Hệ số giá list', full_label: 'Hệ số giá list', kind: 'num' },
    { key: 'cost_vnd', label: 'Giá vốn', full_label: 'Giá vốn', kind: 'num' },
    { key: 'list_price', label: 'Giá List', full_label: 'Giá List', kind: 'num' },
    { key: 'price_dealer', label: 'Đại lý', full_label: 'Đại lý', kind: 'num' },
    { key: 'stock_mb', label: 'Miền Bắc', full_label: 'Miền Bắc', kind: 'num' },
    { key: 'stock_mn', label: 'Miền Nam', full_label: 'Miền Nam', kind: 'num' },
    { key: 'stock_total', label: 'Tổng', full_label: 'Tổng', kind: 'num' },
    { key: 'sale_status', label: 'Trạng thái', full_label: 'Trạng thái', kind: 'text' },
    { key: 'pack_qty', label: 'Quy cách hộp (pcs/box)', full_label: 'Quy cách hộp (pcs/box)', kind: 'int' },
  ],
  groups: [
    { title: 'Định danh', keys: ['brand', 'category', 'series', 'product_name', 'model'] },
    { title: 'Mô tả', keys: ['specs'] },
    { title: 'Giá nhập', keys: ['fob_usd', 'list_factor', 'cost_vnd'] },
    { title: 'Giá bán', keys: ['list_price', 'price_dealer'] },
    { title: 'Tồn kho', keys: ['stock_mb', 'stock_mn', 'stock_total'] },
    { title: 'Đóng gói', keys: ['pack_qty', 'catalogue'] },
  ],
  numeric_kinds: ['int', 'num'],
  source_path: 'C:\\Excel\\Product Master Database.xlsx',
  fts: true,
}

export const run: Run = {
  run_id: 4, started_at: '2026-08-28T16:00:00', finished_at: '2026-08-28T16:00:04',
  trigger: 'scheduled', status: 'OK',
  rows_read: 1598, rows_new: 7, rows_changed: 4, rows_gone: 0, rows_returned: 0,
  cells_changed: 326, stock_changed: 12, note: null, error: null,
}

export const status: Status = { total: 1598, last_run: run, needs_review: 0 }

export const facets: Facets = {
  brand: [
    { value: 'Tengen', count: 1270 }, { value: 'Shizuma', count: 247 },
    { value: 'Megmeet', count: 76 }, { value: 'Hao Phuong', count: 5 },
  ],
  category: [{ value: 'MCCB', count: 400 }, { value: 'Biến tần', count: 120 }],
  series: [{ value: 'TGM1', count: 88 }, { value: 'MV520', count: 40 }],
  sale_status: [{ value: 'NGỦ', count: 1798 }, { value: 'TỒN CHẾT', count: 287 }],
}

export const overview: Overview = {
  totals: { total: 1598 },
  brands: [
    { brand: 'Tengen', total: 1270, stock_value: 7717055279 },
    { brand: 'Shizuma', total: 247, stock_value: 1817431244 },
    { brand: 'Megmeet', total: 76, stock_value: 2504408263 },
    // Hãng không có ô tồn nào: 0 đồng, và giao diện phải hiện '—'.
    { brand: 'Hao Phuong', total: 5, stock_value: 0 },
  ],
  latest_run: run,
  recent_changes: [],
  missing_price: {
    count: 124,
    by_brand: [
      { brand: 'Shizuma', total: 247, missing: 118 },
      { brand: 'Hao Phuong', total: 5, missing: 5 },
      { brand: 'Megmeet', total: 76, missing: 1 },
    ],
  },
  duplicates: { count: 8, run_id: 3 },
  stock: { skus: 2, total_mb: 5, total_mn: 12, value_total: 12038894786 },
  // Tổng stock_value đúng bằng stock.value_total — biểu đồ và tile phải khớp.
  statuses: [
    { status: 'DƯ', total: 143, stock_value: 5400000000 },
    { status: 'TỒN CHẾT', total: 287, stock_value: 3550000000 },
    { status: 'CHẬM', total: 103, stock_value: 2560000000 },
    { status: 'ỔN', total: 28, stock_value: 400000000 },
    { status: 'SẮP HẾT', total: 9, stock_value: 90000000 },
    { status: 'ĐẶT NGAY', total: 1, stock_value: 38894786 },
    { status: null, total: 2, stock_value: 0 },
    // Tồn 0 — vẫn đếm, giá trị 0. NGỦ bị giao diện ẩn.
    { status: 'NGỦ', total: 4, stock_value: 0 },
    { status: 'DỰ ÁN', total: 8, stock_value: 0 },
  ],
  todo: { overdue: 1, due: 1, soon: 1, stale: 1, need: 2, open: 5 },
}

export const missingPage: MissingPage = {
  total: 124, limit: 40, offset: 0,
  items: [
    { sku_id: 91, model: 'SOLARPACK1P7.5KW', product_name: 'Solar pack 7.5kW 1P', brand: 'Hao Phuong', series: 'Solar' },
    { sku_id: 92, model: 'BA9S-XG220', product_name: 'Tiếp điểm phụ xanh 220V', brand: 'Shizuma', series: 'Tiếp điểm' },
    { sku_id: 93, model: 'FH1M-05T', product_name: 'Đế Relay 5 chân', brand: 'Shizuma', series: 'Đế Relay' },
  ],
}

export const stockPage: StockList = {
  total: 3, limit: 40, offset: 0, order: 'total', direction: 'desc',
  items: [
    { sku_id: 2, brand: 'Megmeet', model: 'MV520G1-2S0.4B', product_name: 'Biến tần 220V 1 pha 0.4kW',
      stock_mb: 0, stock_mn: 9, stock_total: 9 },
    { sku_id: 1, brand: 'Megmeet', model: 'MV520G1-4T0.75B', product_name: 'Biến tần 380/480V 3 pha 0.75kW',
      stock_mb: 5, stock_mn: 2, stock_total: 7 },
    { sku_id: 3, brand: 'Tengen', model: 'TGM1NE-160L/3300 160A', product_name: 'Aptomat khối chỉnh dòng 160A 3P',
      stock_mb: null, stock_mn: 1, stock_total: null },
  ],
}

export const stockHistory: StockChange[] = [
  { id: 2, run_id: 5, started_at: '2026-09-17T08:05:00', old_mb: 5, new_mb: 6, old_mn: 2, new_mn: 2,
    old_total: 7, new_total: 8, changed_at: '2026-09-17T08:05:01' },
  { id: 1, run_id: 4, started_at: '2026-09-16T08:05:00', old_mb: null, new_mb: 5, old_mn: null, new_mn: 2,
    old_total: null, new_total: 7, changed_at: '2026-09-16T08:05:01' },
]

export const duplicates: Duplicates = {
  count: 8, run_id: 3, started_at: '2026-08-27T14:01:53',
  items: [
    { id: 1, model: 'TGU3-C40 20KA/40KA 385V 1P', excel_row: 1204, detail: 'Trùng với dòng 1198, dòng này bị bỏ qua' },
    { id: 2, model: 'TGU3-C40 20KA/40KA 385V 1P', excel_row: 1205, detail: 'Trùng với dòng 1199, dòng này bị bỏ qua' },
    { id: 3, model: 'Slink-LZ034G-VFD', excel_row: 1597, detail: 'Trùng với dòng 1596, dòng này bị bỏ qua' },
  ],
}

export function product(over: Partial<Product> = {}): Product {
  return {
    sku_id: 1, model: 'MV520G1-4T0.75B', model_norm: 'MV520G14T075B', is_present: 1,
    brand: 'Megmeet', category: 'Biến tần', series: 'MV520',
    product_name: 'Biến tần 380/480V 3 pha 0.75kW',
    specs: '380/480V, 3 pha', catalogue: null,
    fob_usd: 88.2, list_factor: 2.2, cost_vnd: 2843200, list_price: 3163000,
    price_dealer: 2214100, pack_qty: 6, stock_mb: 6, stock_mn: 2, stock_total: 8,
    extra: {}, ...over,
  } as Product
}

export const products: Product[] = [
  product(),
  product({ sku_id: 2, model: 'MV520G1-2S0.4B', model_norm: 'MV520G12S04B',
            product_name: 'Biến tần 220V 1 pha 0.4kW', list_price: null, fob_usd: null }),
  product({ sku_id: 3, model: 'TGM1NE-160L/3300 160A', model_norm: 'TGM1NE160L3300160A',
            brand: 'Tengen', series: 'TGM1', category: 'MCCB',
            product_name: 'Aptomat khối chỉnh dòng 160A 3P', list_price: 4186000 }),
]

// --- Khung Việc: "hôm nay" của fixture là 2026-10-08 -----------------------

export const todoSummary: TodoSummary = { overdue: 1, due: 1, soon: 1, stale: 1, need: 2, open: 5 }

/** Một việc mặc định (nhóm "còn lại", không ngày); ghi đè trường cần dùng. */
export function task(over: Partial<Task> = {}): Task {
  return {
    id: 1, title: 'Việc mẫu', description: null, status: 'todo', priority: 'normal',
    due_date: null, remind_date: null,
    created_at: '2026-09-20T09:00:00', updated_at: '2026-09-20T09:00:00',
    touched_at: '2026-10-07T09:00:00', done_at: null,
    group: 'other', days: null, reason: null, remind_after_due: false,
    last_log: null, log_count: 0, skus: [],
    ...over,
  }
}

/** Mỗi nhóm nhắc một việc — nhóm đã tính sẵn, như server trả về. */
export const tasks: Task[] = [
  task({ id: 1, title: 'Cập nhật tiến độ đàm phán giá MCCB 4P 1250A', priority: 'high',
         due_date: '2026-10-06', group: 'overdue', days: 2,
         last_log: { text: 'Chờ sau ngày 08/10/2026', created_at: '2026-10-01T09:00:00' }, log_count: 1 }),
  task({ id: 2, title: 'Cập nhật tiến độ cho ATS mẫu mới', remind_date: '2026-10-08',
         group: 'due', days: 0, reason: 'remind' }),
  task({ id: 3, title: 'Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME', due_date: '2026-10-11',
         group: 'soon', days: 3 }),
  task({ id: 4, title: 'Giúp Aftersale Service làm quick manual', touched_at: '2026-09-17T09:00:00',
         group: 'stale', days: 21 }),
  task({ id: 5, title: 'Tìm kiếm phương án thiết chống côn trùng cho biến tần', due_date: '2026-12-01',
         group: 'other' }),
]

// --- Khung BOM ---------------------------------------------------------------

export function bomLesson(over: Partial<BomLesson> = {}): BomLesson {
  return {
    id: 1, kind: 'ghi_nho', khoa: 'MCCB 3P 175A 30kA', gia_tri: 9006, status: 'cho_duyet',
    nguon: 'claude', so_lan: 1, ly_do: 'Khách hay ghi 175A', bang_chung: [{ run_id: 7, stt: 2 }],
    thay_cho: null, created_at: '2026-10-03 09:00:00', decided_at: null, ten_ma: 'MK1-250L 3P 200A',
    ...over,
  }
}

export const bomLessons: BomLesson[] = [
  bomLesson(),
  bomLesson({ id: 2, kind: 'mac_dinh', khoa: 'Contactor.v', gia_tri: 380, ten_ma: undefined,
              thay_cho: 11, cu: { gia_tri: 220, ten_ma: null }, ly_do: 'Tủ này dùng cuộn 380V' }),
  bomLesson({ id: 11, kind: 'mac_dinh', khoa: 'Contactor.v', gia_tri: 220, status: 'da_duyet',
              nguon: 'co_san', ten_ma: undefined, ly_do: null, bang_chung: [] }),
  bomLesson({ id: 12, kind: 'dong_nghia', khoa: 'APTOMAT KHỐI', gia_tri: 'MCCB', status: 'da_duyet',
              nguon: 'co_san', ten_ma: undefined, ly_do: null, bang_chung: [] }),
  bomLesson({ id: 13, kind: 'dong_nghia', khoa: 'CB TÉP', gia_tri: 'MCB', status: 'tat',
              nguon: 'co_san', ten_ma: undefined, ly_do: null, bang_chung: [] }),
]

export function bomRun(over: Partial<BomRun> = {}): BomRun {
  return {
    id: 7, created_at: '2026-10-03 09:00:00', finished_at: '2026-10-03 09:01:30', kind: 'excel',
    input_name: 'Báo giá A.xlsx', status: 'done', cham_toan_bo: 0, model: 'sonnet', effort: 'medium',
    claude_status: 'da_cham', n_dong: 40, n_chac: 31, n_gui: 9, n_sua: 3, n_them: 2, diem: null,
    nhan_xet: 'Ổn', out_file: 'BOM_bao-gia-a_261003.xlsx', cost_usd: 0.12, error: null,
    ...over,
  }
}

export const bomRanh: BomStatus = { run_id: null, buoc: 'ranh', chi_tiet: '', giay: 0, ket_qua: null, loi: null }

// --- Khung Đặt hàng ------------------------------------------------------------

export function dhDong(over: Partial<DhDong> = {}): DhDong {
  return {
    khoa: 'sku:1', stt: 1, ma_nhap: 'TGB1N-63 2P C63', stt_nhap: [1], plan: 20, gop: 1, roi_master: false,
    goi_y: [], sku_id: 1, model: 'TGB1N-63 2P C63', hang: 'Tengen', ton: 10, dang_ve: 5, giu: 3,
    kha_dung: 12, ban: [4, null, 2], bq3: 3, den: 'thieu', plan_cao: true, sl_dat: 8, ...over,
  }
}

/** Ba dòng: một Thiếu, một Đủ, một Mã mới có gợi ý. Chọn gợi ý (`chon` {3: 3})
 *  thì dòng 3 thành mã Master `TGR1-18 12-18`, Thiếu 20. */
export function dhReview(chon: Record<string, number> = {}, thangPlan = 11): DhReview {
  const da = Number(chon['3']) === 3
  const ba = da
    ? dhDong({ khoa: 'sku:3', stt: 3, ma_nhap: 'TGR1-18 12-18A', stt_nhap: [3], sku_id: 3,
               model: 'TGR1-18 12-18', plan: 20, ton: 0, dang_ve: 0, giu: 0, kha_dung: 0,
               ban: [null, null, null], bq3: 0, plan_cao: false, sl_dat: 20 })
    : dhDong({ khoa: 'moi:TGR1-1812-18A', stt: 3, ma_nhap: 'TGR1-18 12-18A', stt_nhap: [3], sku_id: null,
               model: null, hang: null, ton: 0, dang_ve: 0, giu: 0, kha_dung: 0, ban: [null, null, null],
               bq3: 0, den: 'moi', plan_cao: false, sl_dat: 20,
               goi_y: [{ sku_id: 3, model: 'TGR1-18 12-18' }] })
  const dong = [
    dhDong(),
    dhDong({ khoa: 'sku:2', stt: 2, ma_nhap: 'SZB0-10', stt_nhap: [2, 4], gop: 2, sku_id: 2, model: 'SZB0-10',
             plan: 1, ton: 1, dang_ve: 0, giu: 0, kha_dung: 1, ban: [0, 1, 0], bq3: 1, den: 'du',
             plan_cao: false, sl_dat: 0 }),
    ba,
  ]
  return {
    thang_ban: [9, 8, 7], thang_plan: thangPlan, co_dang_ve: true, co_giu: true,
    dem: { du: 1, thieu: da ? 2 : 1, moi: da ? 0 : 1, gop: 1 },
    dong, loi_nhap: ['Dòng 5: thiếu số lượng hợp lệ (> 0) — "chỉ chữ"'],
    cap_nhat_luc: '2026-10-20T10:00:00',
    dat_lan_truoc: { 1: { sl: 5, ngay: '2026-10-15' } },
  }
}

export function dhLan(over: Partial<DhLan> = {}): DhLan {
  return {
    id: 7, xuat_luc: '2026-10-15T16:20:00', ngay_phieu: '2026-10-15', thang_plan: 11, nguoi_de_nghi: 'Phong',
    so_dong: 35, so_du: 40, so_thieu: 35, so_moi: 3,
    files: { trinh_chieu: 'DNMH_TrinhChieu_261015.xlsx', trinh_ky: 'DNMH_TrinhKy_261015.xlsx',
             check_erp: 'check_ERP_261015.xlsx' },
    ...over,
  }
}
