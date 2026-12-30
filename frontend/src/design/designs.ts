/** Danh mục thiết kế giao diện.
 *
 *  Chỉ giữ thứ KHÔNG phải màu: tên, nhóm, file CSS, ảnh nền, loại hoạ tiết, loại chuyển
 *  động, khung kim loại, kiểu icon. Màu và thông số chuyển động nằm trong
 *  `public/designs/<id>.css` (định nghĩa lại token của `tokens.css`). Cơ bản không có
 *  file: màu của nó là khối `:root[data-design="coban"]` ngay trong `tokens.css`, luôn có
 *  sẵn, nên file thiết kế lỗi thì app rơi về Cơ bản.
 *  Spec: docs/superpowers/specs/2026-11-21-thiet-ke-giao-dien-design.md
 */
import { load } from '@/services/storage'

export type DesignId = 'kinh' | 'hoanghon' | 'dongthau' | 'anhtrang' | 'tinhvan' | 'lamtinh' | 'coban'
export type HoaTiet = 'canh-hoa' | 'canh-roi' | 'banh-rang' | 'thien-van' | 'thien-ha' | 'lam-tinh'
export type ChuyenDong = 'canh-hoa-troi' | 'sao-troi' | 'vet-sang' | 'co-khi'
export type KieuIcon = 'dac-khi-chon' | 'regular' | 'duotone'

export interface Design {
  id: DesignId
  ten: string
  nhom: 'Sakura' | 'Steampunk' | 'Thiên hà' | null
  /** Đường dẫn tương đối của file thiết kế; null = Cơ bản (không có file). */
  css: string | null
  /** Ảnh nền, tương đối với trang. */
  nen: string | null
  hoaTiet: HoaTiet | null
  /** Chuyển động chỉ chạy ở mặt trước của trống, không có ở điện thoại. */
  chuyenDong: ChuyenDong | null
  khungKimLoai: boolean
  icon: KieuIcon
}

const SAKURA = 'bg/sakura.webp'
const STEAMPUNK = 'bg/steampunk.webp'
const THIEN_HA = 'bg/thienha.webp'

export const DESIGNS: Record<DesignId, Design> = {
  kinh: { id: 'kinh', ten: 'Kính hoa', nhom: 'Sakura', css: 'designs/kinh.css', nen: SAKURA,
          hoaTiet: 'canh-hoa', chuyenDong: 'canh-hoa-troi', khungKimLoai: false, icon: 'dac-khi-chon' },
  hoanghon: { id: 'hoanghon', ten: 'Hoàng hôn', nhom: 'Sakura', css: 'designs/hoanghon.css', nen: SAKURA,
              hoaTiet: 'canh-roi', chuyenDong: 'vet-sang', khungKimLoai: false, icon: 'regular' },
  dongthau: { id: 'dongthau', ten: 'Vàng kim', nhom: 'Steampunk', css: 'designs/dongthau.css', nen: STEAMPUNK,
              hoaTiet: 'banh-rang', chuyenDong: 'co-khi', khungKimLoai: true, icon: 'duotone' },
  anhtrang: { id: 'anhtrang', ten: 'Ánh trăng', nhom: 'Steampunk', css: 'designs/anhtrang.css', nen: STEAMPUNK,
              hoaTiet: 'thien-van', chuyenDong: 'vet-sang', khungKimLoai: true, icon: 'regular' },
  tinhvan: { id: 'tinhvan', ten: 'Tinh vân', nhom: 'Thiên hà', css: 'designs/tinhvan.css', nen: THIEN_HA,
             hoaTiet: 'thien-ha', chuyenDong: 'vet-sang', khungKimLoai: false, icon: 'duotone' },
  lamtinh: { id: 'lamtinh', ten: 'Lam tinh', nhom: 'Thiên hà', css: 'designs/lamtinh.css', nen: THIEN_HA,
             hoaTiet: 'lam-tinh', chuyenDong: 'sao-troi', khungKimLoai: false, icon: 'dac-khi-chon' },
  coban: { id: 'coban', ten: 'Cơ bản', nhom: null, css: null, nen: null,
           hoaTiet: null, chuyenDong: null, khungKimLoai: false, icon: 'regular' },
}

/** Thứ tự trong ô chọn: ba cặp theo nhóm, rồi Cơ bản. Server chỉ nhận id có trong `ui.design` của ui_settings.rs. */
export const DESIGN_IDS: DesignId[] = ['kinh', 'hoanghon', 'dongthau', 'anhtrang', 'tinhvan', 'lamtinh', 'coban']

export const THIET_KE_MAC_DINH: DesignId = 'kinh'

/** Các nhóm trong mục Thiết kế của Cài đặt; nhóm rỗng là Cơ bản đứng riêng. */
export const NHOM_CAI_DAT: { nhom: string; ids: DesignId[] }[] = [
  { nhom: 'Sakura', ids: ['kinh', 'hoanghon'] },
  { nhom: 'Steampunk', ids: ['dongthau', 'anhtrang'] },
  { nhom: 'Thiên hà', ids: ['tinhvan', 'lamtinh'] },
  { nhom: '', ids: ['coban'] },
]

export function laThietKe(v: unknown): v is DesignId {
  return typeof v === 'string' && (DESIGN_IDS as string[]).includes(v)
}

/** Thiết kế đã lưu; chuỗi lạ (bản cũ, gõ tay) thì dùng mặc định. */
export function docThietKe(): DesignId {
  const v = load<unknown>('design', THIET_KE_MAC_DINH)
  return laThietKe(v) ? v : THIET_KE_MAC_DINH
}

/** Kiểu nét Phosphor cho một icon: `dac-khi-chon` tô đặc nút đang chọn và tiêu đề panel. */
export function trongLuongIcon(k: KieuIcon, dangChon: boolean): 'regular' | 'fill' | 'duotone' {
  if (k === 'dac-khi-chon') return dangChon ? 'fill' : 'regular'
  return k
}
