/** Kiểu dùng chung của hiệu ứng chuyển app (spec 2026-12-18-chuyen-app-vfx-design.md). */

export type AppId = 'planner' | 'flowdeck' | 'autozalo'

/** Một khối skeleton: x, y, w, h theo % cửa sổ; r bo góc px (999 = tròn); o độ mờ 0 hoặc 1. */
export interface Khoi { x: number; y: number; w: number; h: number; r: number; trong: boolean; o: number }

/** Màu của một app: nền cửa sổ khi nội dung đã tan, khối ngoài, khối trong. */
export interface Mau { nen: string; khoi: string; khoiTrong: string }

/** Skeleton một app lưu lại để app khác biến dạng tới. */
export interface BanLuu { khoi: Khoi[]; mau: Mau }

/** Bản ghi nối app cũ để lại trước khi chuyển trang. t0 là Date.now() lúc chọn app. */
export interface BanGhiNoi { tu: AppId; den: AppId; t0: number; khoi: Khoi[]; mau: Mau }

/** Trạng thái script trước khi tải để lại cho bundle, ở window.__ppVfx. */
export interface TrangThaiCho { app: AppId; t0: number; nguon: 'noi' | 'khoi-dong' }

/** Các khoá cửa sổ module đọc/ghi; ép kiểu cục bộ, không `declare global` (Product Planner có khai báo riêng). */
export type CuaSoVfx = Window & { __ppVfx?: TrangThaiCho; __ppSettings?: Record<string, unknown> }
