# Thiết kế giao diện chọn được — kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Năm thiết kế chọn được trong Cài đặt (Kính hoa, Hoàng hôn, Đồng thau, Ánh trăng, Cơ bản), icon cho 7 panel, đèn nút chọn panel, viền chuyển động, lăn chuột đổi tab có 5 mức, card hãng mở Tồn kho đã lọc.

**Architecture:** Mỗi thiết kế là một file `frontend/public/designs/<id>.css` chỉ định nghĩa lại token, tải bằng thẻ `<link>` khi chọn; `tokens.css` mang giá trị Cơ bản và mọi cơ chế CSS chạy theo token. Danh mục TypeScript `src/design/designs.ts` giữ phần không phải màu (nhóm, ảnh nền, hoạ tiết, chuyển động, kiểu icon). `AppProvider` giữ `design`/`wheelSpeed`, kích hoạt `data-design` trên `<html>` trong `useLayoutEffect`; `main.tsx` chờ file thiết kế đã lưu tải xong rồi mới render.

**Tech Stack:** React 19 + TypeScript + Vite 7, Vitest + jsdom, `@phosphor-icons/react` 2.1, Rust guard `rust/tests/giao_dien.rs`.

**Spec:** `docs/superpowers/specs/2026-11-21-thiet-ke-giao-dien-design.md` (số liệu: Phụ lục A; trang mẫu: `docs/superpowers/specs/2026-11-21-mau-giao-dien.html`).

## Global Constraints

- Làm thẳng trên `main` (bản sao trên cloud: nhánh `may-main` = `main` của máy), mỗi task một commit, cuối cùng ghi về máy bằng bundle + fast-forward; không tách nhánh.
- Màu chỉ nằm trong `tokens.css` (giá trị Cơ bản) và `frontend/public/designs/*.css`. CSS component chỉ dùng token.
- File thiết kế kẹp mọi luật dưới `:root[data-design="<id>"]`, chỉ định nghĩa lại token đã khai báo trong `tokens.css`.
- Không `opacity`/`backdrop-filter` trên `.panel`; lớp trang trí tan theo `--panel-op` bằng `opacity` trên chính nó.
- Không tải gì từ mạng; phông nhúng cục bộ trong `frontend/public/fonts/`.
- Không đổi chiều cao thanh chọn panel (`.dnav` cao 30px, `H_CHROME = 122` giữ nguyên).
- Khoá setting: `design` (một trong `kinh | hoanghon | dongthau | anhtrang | coban`, mặc định `kinh`), `wheelSpeed` (1–5, mặc định 4).
- `prefers-reduced-motion: reduce` tắt mọi animation mới.
- Chữ giao diện tiếng Việt đúng như spec ("Cài đặt", "Thiết kế", "Lăn chuột đổi tab", "Tồn kho →", "không lọc được", "Không tải được thiết kế <tên>").
- Commit kết thúc bằng hai dòng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` và `Claude-Session: https://claude.ai/code/session_01XcbiG7KKXiMzkMUXdoQ7xT`.

## Review Focus

1. Bấm hai thiết kế liên tiếp khi cái đầu chưa tải xong: thiết kế bấm sau phải thắng, cái trước tải xong muộn không được kích hoạt. → test `chon_hai_lan_lien_tiep_cai_sau_thang` (Task 1).
2. Setting `design` là chuỗi lạ hoặc file thiết kế hỏng lúc mở app: app vẽ bằng Cơ bản, không có hoạ tiết Steampunk lẫn màu Cơ bản. → test `mo_app_file_hong_ve_bang_co_ban` (Task 1).
3. Lăn chuột khi popover Cài đặt đang mở, hay khi đang có hộp thoại `aria-modal`: trống đứng yên. → test `lan_khi_co_lop_noi_khong_doi_mat` (Task 5).
4. Trong suốt 0%: khung kim loại, đinh tán, hoạ tiết biến mất cùng panel. → test `trang_tri_tan_theo_panel_op` (Task 3).
5. Bấm card hãng khi Tồn kho đang có chữ lọc và bộ lọc khác: thay sạch, số trên tiêu đề khớp danh sách. → test `card_hang_thay_sach_loc_cu` (Task 6).

---

## Cấu trúc file

| File | Việc |
|---|---|
| `frontend/src/design/designs.ts` (mới) | Danh mục 5 thiết kế, đọc setting, kiểu icon |
| `frontend/src/design/loader.ts` (mới) | Tải và kích hoạt file thiết kế |
| `frontend/src/design/context.ts` (mới) | `ThietKeCtx` (mặc định `coban`), `useThietKe()` |
| `frontend/src/design/icons.tsx` (mới) | Icon từng khung, `IconKhung` cho tiêu đề panel |
| `frontend/src/cockpit/lanChuot.ts` (mới) | 5 mức lăn, hàm thuần `buocLan` |
| `frontend/src/cockpit/LopChuyenDong.tsx`, `chuyendong.css` (mới) | Lớp chuyển động mặt trước |
| `frontend/src/components/Panel.tsx`, `KhungTrangTri.tsx`, `khung.css` (mới) | Vỏ panel, hoạ tiết, khung kim loại |
| `frontend/public/designs/{kinh,hoanghon,dongthau,anhtrang}.css` (mới) | Token từng thiết kế |
| `frontend/public/fonts/playfair-display-*.woff2`, `OFL-playfair-display.txt` (mới) | Phông tiêu đề Steampunk |
| `frontend/public/bg/steampunk.webp` (mới) | Nền Steampunk |
| `frontend/src/styles/tokens.css`, `cockpit/drum.css`, `components/backdrop.css`, `cockpit/sizedial.css` | Token mới, cơ chế đèn, tiêu đề, bóng |
| `frontend/src/app/store.tsx`, `App.tsx`, `main.tsx`, `components/Backdrop.tsx` | Trạng thái thiết kế, nạp lúc mở app, ảnh nền |
| `frontend/src/cockpit/Drum.tsx`, `ChonKhung.tsx`, `SizeDial.tsx` | Icon, đèn, lăn, Cài đặt |
| 7 panel trong `features/*/` | `<Panel>` + `IconKhung` |
| `frontend/src/features/overview/OverviewPanel.tsx`, `stock/StockPanel.tsx` | Card hãng, số đã lọc |
| `rust/tests/giao_dien.rs` | Guard ảnh nền, quét CSS thiết kế, phông |
| `README.md` | Mục "Thiết kế giao diện" |

---

### Task 1: Danh mục, nạp thiết kế, trạng thái trong store

**Files:**
- Create: `frontend/src/design/designs.ts`, `frontend/src/design/loader.ts`, `frontend/src/design/context.ts`
- Modify: `frontend/src/app/store.tsx`, `frontend/src/main.tsx`
- Test: `frontend/src/test/thiet-ke.test.tsx`

**Interfaces:**
- Produces:
  - `type DesignId = 'kinh' | 'hoanghon' | 'dongthau' | 'anhtrang' | 'coban'`
  - `type HoaTiet = 'canh-hoa' | 'canh-roi' | 'banh-rang' | 'thien-van'`, `type ChuyenDong = 'canh-hoa-troi' | 'vet-sang' | 'co-khi'`, `type KieuIcon = 'dac-khi-chon' | 'regular' | 'duotone'`
  - `interface Design { id: DesignId; ten: string; nhom: 'Sakura' | 'Steampunk' | null; css: string | null; nen: string; hoaTiet: HoaTiet | null; chuyenDong: ChuyenDong | null; khungKimLoai: boolean; icon: KieuIcon }`
  - `DESIGN_IDS: DesignId[]` (thứ tự bảng spec), `DESIGNS: Record<DesignId, Design>`, `THIET_KE_MAC_DINH: DesignId = 'kinh'`
  - `NHOM_CAI_DAT: { nhom: string; ids: DesignId[] }[]` = Sakura [kinh, hoanghon], Steampunk [dongthau, anhtrang], '' [coban]
  - `laThietKe(v: unknown): v is DesignId`, `docThietKe(): DesignId` (đọc `load('design', 'kinh')`, lạ thì `kinh`)
  - `trongLuongIcon(k: KieuIcon, dangChon: boolean): 'regular' | 'fill' | 'duotone'`
  - loader: `taiThietKe(id: DesignId, hetGio?: number): Promise<boolean>`, `kichHoatThietKe(id: DesignId): void`, `daHong(id: DesignId): boolean`, `thietKeKhoiDong(): DesignId`
  - context: `ThietKeCtx = createContext<DesignId>('coban')`, `useThietKe(): Design`
  - store `Ctx` thêm: `design: DesignId`, `setDesign(id: DesignId): Promise<boolean>`, `wheelSpeed: MucLan`, `setWheelSpeed(m: MucLan, o?: { flush?: boolean }): void` (`MucLan` từ Task 5 — trong Task 1 khai báo tạm `type MucLan = 1|2|3|4|5` ở `cockpit/lanChuot.ts` cùng `laMucLan`, `MUC_LAN_MAC_DINH = 4`; Task 5 bổ sung phần còn lại)

- [ ] **Step 1: Viết test hỏng** trong `thiet-ke.test.tsx`:
  - `danh_muc_dung_bang_spec`: `DESIGN_IDS` đúng 5 id theo thứ tự; `DESIGNS.kinh` = `{ nhom: 'Sakura', css: 'designs/kinh.css', nen: 'bg/sakura.webp', hoaTiet: 'canh-hoa', chuyenDong: 'canh-hoa-troi', khungKimLoai: false, icon: 'dac-khi-chon' }`; hoanghon `canh-roi`/`vet-sang`/`regular`; dongthau `banh-rang`/`co-khi`/khung true/`duotone`/nền `bg/steampunk.webp`; anhtrang `thien-van`/`vet-sang`/khung true/`regular`/nền steampunk; coban `css: null`, `nen: 'bg/sakura.webp'`, mọi thứ null/false, `regular`.
  - `doc_thiet_ke_mac_dinh_va_gia_tri_la`: seed `{}` → `kinh`; seed `{ 'ui.design': 'dongthau' }` → `dongthau` (khoá thật theo `NS = 'ui.'` của storage); `'xyz'` → `kinh`.
  - `tai_thiet_ke_chen_link_cho_load`: gọi `taiThietKe('kinh')`; có `link[data-design-css="kinh"][href="designs/kinh.css"]`; promise chưa xong; phát `load` → `true`, link mang `data-loaded="1"`.
  - `tai_thiet_ke_loi_hoac_het_gio`: phát `error` → `false`, link bị gỡ, `daHong('kinh')` true; với fake timer, không phát gì, tua 1500 ms → `false`.
  - `co_ban_khong_can_link`: `taiThietKe('coban')` → `true`, không có link; `kichHoatThietKe('coban')` → `data-design="coban"`, gỡ mọi link thiết kế.
  - `kich_hoat_go_link_khac`: hai link kinh/dongthau đã `load`; `kichHoatThietKe('dongthau')` → `data-design="dongthau"`, chỉ còn link dongthau.
  - `chon_hai_lan_lien_tiep_cai_sau_thang` (Review Focus 1): trong `AppProvider`, gọi `setDesign('dongthau')` rồi `setDesign('anhtrang')`; phát `load` cho anhtrang trước, dongthau sau → `design === 'anhtrang'`, `data-design="anhtrang"`, setting `design` = `anhtrang`.
  - `doi_thiet_ke_loi_bao_va_giu_nguyen`: `setDesign('hoanghon')`, phát `error` → kết quả `false`, có toast "Không tải được thiết kế Hoàng hôn", `design` và setting không đổi.
  - `mo_app_file_hong_ve_bang_co_ban` (Review Focus 2): seed `dongthau`, `taiThietKe('dongthau')` phát `error`; render `AppProvider` → `design === 'coban'`, `data-design="coban"`.
  - `wheel_speed_doc_va_luu`: seed `{}` → 4; seed `9` → 4; `setWheelSpeed(2, { flush: true })` → setting `wheelSpeed` = 2.

- [ ] **Step 2: Chạy, xác nhận hỏng**
  Run: `cd frontend && npx vitest run src/test/thiet-ke.test.tsx`
  Expected: FAIL (module `@/design/designs` chưa có).

- [ ] **Step 3: Viết `designs.ts`, `context.ts`, `loader.ts`, `lanChuot.ts` (phần khai báo `MucLan`)**
  Loader: map `id → Promise` đang chờ để không chèn hai link cho cùng id; link bị gỡ khỏi DOM trong lúc chờ thì trả `false` mà **không** đánh dấu hỏng; `thietKeKhoiDong()` = `daHong(docThietKe()) ? 'coban' : docThietKe()`.

- [ ] **Step 4: Sửa `store.tsx`**
  `design` khởi tạo bằng `thietKeKhoiDong()`; `useLayoutEffect(() => kichHoatThietKe(design), [design])`; `setDesign` đếm lượt gọi (`useRef`), chỉ lượt mới nhất được `setState` và `save('design', id, { flush: true })`; lỗi thì toast `tone: 'err'`. Đường seed muộn (`!hasInitialSettings()`): sau `seedSettings(values)` gọi `taiThietKe(docThietKe()).then(ok => ok && setDesignState(docThietKe()))` và `setWheelSpeedState(...)`. Bọc `children` bằng `<ThietKeCtx.Provider value={design}>`.

- [ ] **Step 5: Sửa `main.tsx`**: `await taiThietKe(docThietKe())` (top-level await, target es2022) trước `createRoot().render`; lỗi chỉ `console.warn`.

- [ ] **Step 6: Chạy lại** `npx vitest run src/test/thiet-ke.test.tsx` → PASS; `npx tsc -b` sạch.

- [ ] **Step 7: Commit** `git add frontend/src && git commit` — "Thiết kế: danh mục, nạp file thiết kế, trạng thái trong store".

### Task 2: Token, file thiết kế, ảnh nền, phông, guard

**Files:**
- Modify: `frontend/src/styles/tokens.css`, `frontend/src/cockpit/drum.css` (bóng/vệt sáng panel, tiêu đề), `frontend/src/components/backdrop.css` (scrim)
- Create: `frontend/public/designs/{kinh,hoanghon,dongthau,anhtrang}.css`, `frontend/public/bg/steampunk.webp`, `frontend/public/fonts/playfair-display-{latin,vietnamese}-{600,700}-normal.woff2`, `frontend/public/fonts/OFL-playfair-display.txt`
- Modify: `rust/tests/giao_dien.rs`
- Test: `frontend/src/test/thiet-ke-css.test.ts`

**Interfaces:**
- Consumes: `DESIGNS`, `DESIGN_IDS` (Task 1).
- Produces: mọi token mới của spec (bảng "Token mới") khai báo trong `tokens.css`; thêm `--lamp-hover-bg` (sáng: `color-mix(in srgb, var(--lamp-core) 55%, var(--glass))`, tối: `color-mix(in srgb, var(--lamp) 16%, var(--glass))`). Các task sau chỉ dùng token, không thêm token mới.

- [ ] **Step 1: Viết test hỏng** `thiet-ke-css.test.ts` (đọc file bằng `node:fs` như `hinh-hoc.test.ts`):
  - `moi_thiet_ke_co_file_va_ba_khoi`: với mỗi id có `css`, file tồn tại; có khối `:root[data-design="<id>"] {`, khối `:root[data-design="<id>"][data-theme="dark"] {`, khối mặt đục `:root[data-design="<id>"] :is(.card, .dial__pop, .fsheet, .isheet)`.
  - `chi_dinh_nghia_lai_token_da_khai_bao`: mọi `--ten:` trong file thiết kế đều có trong `tokens.css`.
  - `moi_luat_kep_duoi_data_design`: mọi selector (trừ `@font-face`, `@keyframes`) bắt đầu bằng `:root[data-design="<id>"]`.
  - `khong_goi_mang_va_phong_ton_tai`: không `http://`, `https://`, `@import`; mọi `url('/fonts/…')` trỏ tới file có trong `public/fonts`.
  - `tuong_phan_dat_4_5`: với Cơ bản (`tokens.css`) và 4 file, sáng và tối: `--tx`, `--tx-2`, `--tx-3`, `--sakura` trên `--panel-b` (bỏ alpha) và `--raise` ≥ 4.5; `--lamp-ink` trên `--lamp-core` ≥ 4.5. Hàm tương phản WCAG 2.1 viết trong file test, đọc `#rrggbb`, `rgb(r g b / …)`, `rgba(r, g, b, a)`.
  - `token_moi_co_gia_tri_co_ban`: `tokens.css` khai báo `--panel-glow`, `--panel-sun`, `--shadow-rgb`, `--shadow-a`, `--inset-rgb`, `--inset-a`, `--scrim`, `--nav-tx`, `--orn`, `--orn-2`, `--rim-1`…`--rim-3`, `--rim-s`, `--rim-i`, `--bezel-1`…`--bezel-4`, `--rivet-1`…`--rivet-3`, `--lamp`, `--lamp-core`, `--lamp-ink`, `--lamp-halo`, `--lamp-on: 0`, `--lamp-i`, `--lamp-boost`, `--lamp-hover-bg`, `--title-font`, `--title-size: 12.5px`, `--title-weight: 500`, và `--sw-<id>-a/-b/-line` cho 5 id.

- [ ] **Step 2: Chạy, xác nhận hỏng** `npx vitest run src/test/thiet-ke-css.test.ts` → FAIL.

- [ ] **Step 3: `tokens.css`**: thêm token mới với giá trị Cơ bản đúng bảng spec. `--lamp-halo: 0 0 1px rgb(255 255 255 / calc(.95 * var(--lamp-on))), 0 0 6px rgb(255 255 255 / calc(.7 * var(--lamp-on)))`. Ô màu xem trước (sáng / tối): kinh `#fff6fa #f8dbe8 #e3a3bd` / `#2e1525 #190c18 #7a3a5c`; hoanghon `#fff2e8 #f9dbe5 #e7a497` / `#321a26 #161022 #7a4a48`; dongthau `#f6f0e4 #e4d8bf #b8862e` / `#221e1a #141210 #c9962f`; anhtrang `#f1f3f6 #dde3ea #7d8a9c` / `#1a1d23 #0f1114 #8fa3bd`; coban `#f4f1f8 #ebe6f2 #cdc5d9` / `#181327 #100d1b #3f3550`.

- [ ] **Step 4: `drum.css`/`backdrop.css`**: nền `.panel` = `var(--panel-sun), var(--panel-glow), linear-gradient(168deg, var(--panel-a), var(--panel-b))`; bóng và vệt sáng dùng `--shadow-rgb/-a`, `--inset-rgb/-a` (giữ nguyên số đo 18/46 sáng, 22/64 tối); `.panel__t` dùng `--title-font/-size/-weight`; `.bg__scrim { background: var(--scrim) }` thay luật tối viết cứng.

- [ ] **Step 5: Bốn file thiết kế** sinh từ Phụ lục A (bảng token + bảng thông số) của spec, cộng `--line-3`, `--ink-1/2/3` (= `--panel-b` đục, `--raise-2`, `--raise`) và khối mặt đục. `dongthau.css`, `anhtrang.css` thêm `@font-face` Playfair Display 600/700 (vietnamese có `unicode-range` như `fonts.css`, latin không) và `--title-font: 'Playfair Display', Georgia, 'Times New Roman', serif`. Luật bật cơ chế: `kinh`, `dongthau` có `:root[data-design="<id>"] :is(.dnav, .chon__nut) { animation: pp-tho 4.6s ease-in-out infinite; }`; `dongthau` có `:root[data-design="dongthau"] .drum:not(.is-narrow) .face.is-front .orn .spin { animation-play-state: running; }`.

- [ ] **Step 6: Tài nguyên**: chép `steampunk.webp` (1600×900, WebP chất lượng 82, chuyển từ `Steampunk.png` của chủ dự án) vào `frontend/public/bg/`; lấy woff2 Playfair từ `npm pack @fontsource/playfair-display` (không thêm vào `package.json`), chép 4 file và `LICENSE` thành `OFL-playfair-display.txt`.

- [ ] **Step 7: Guard Rust** trong `giao_dien.rs`: `TRAN` thêm `("steampunk.webp", 300_000)`; `test_ma_nguon_khong_goi_ra_ngoai` quét thêm `frontend/public/designs/*.css`; test mới `test_file_thiet_ke_kep_duoi_data_design` (mỗi file trong `public/designs` chỉ có selector bắt đầu `:root[data-design="<tên file>"]`); test mới `test_phong_thiet_ke_cuc_bo_va_ton_tai` (mọi `url('/fonts/…')` trong file thiết kế tồn tại, có `OFL-playfair-display.txt`).

- [ ] **Step 8: Chạy** `npx vitest run src/test/thiet-ke-css.test.ts` → PASS; `cd ../rust && cargo test -q --test giao_dien` → PASS (guard ảnh nền cần `git add` trước).

- [ ] **Step 9: Commit** — "Thiết kế: token Cơ bản mới, bốn file thiết kế, nền Steampunk, phông Playfair".

### Task 3: Vỏ panel, hoạ tiết, khung kim loại

**Files:**
- Create: `frontend/src/components/Panel.tsx`, `frontend/src/components/KhungTrangTri.tsx`, `frontend/src/components/khung.css`
- Modify: `features/overview/OverviewPanel.tsx`, `features/search/ResultsPanel.tsx`, `features/history/HistoryPanel.tsx`, `features/stock/StockPanel.tsx`, `features/todo/TodoPanel.tsx`, `features/bom/BomPanel.tsx`, `features/review/ReviewPanel.tsx`, `app/App.tsx` (định nghĩa SVG dùng chung)
- Test: `frontend/src/test/thiet-ke-ui.test.tsx`

**Interfaces:**
- Consumes: `useThietKe()` (Task 1), token Task 2.
- Produces: `Panel({ className?, label?, children }: { className?: string; label?: string; children: ReactNode }): JSX.Element` vẽ `<section className="panel …" aria-label>` + `<KhungTrangTri/>` + children; `DinhNghiaSvg(): JSX.Element` (một `<svg width=0 height=0 aria-hidden>` có `#pp-canh` là đường cánh hoa của trang mẫu và `#pp-dong` là `linearGradient` với `stop-color: var(--bezel-3)`, `var(--bezel-2)`, `var(--bezel-1)`), render một lần trong `App`.

- [ ] **Step 1: Viết test hỏng** `thiet-ke-ui.test.tsx`:
  - `bay_panel_dung_vo_panel`: boot App (setting `design: 'kinh'`); 7 `.panel` trong `.face`, mỗi cái có đúng một `.orn--canh-hoa`.
  - `hoa_tiet_theo_thiet_ke`: hoanghon → `.orn--canh-roi`; dongthau → `.orn--banh-rang` có 3 nhóm `.spin` và `.bezel` + `.rivets`; anhtrang → `.orn--thien-van`, có `.bezel`; coban → không có `.orn`, `.bezel`.
  - `trang_tri_tan_theo_panel_op` (Review Focus 4): `khung.css` có `opacity: var(--panel-op)` cho `.orn`, `.bezel`, `.rivets`; không có `opacity` nào trong khối `.panel {`.
  - `trang_tri_khong_bat_chuot`: `.orn`, `.bezel`, `.rivets` có `aria-hidden="true"`; `khung.css` có `pointer-events: none` cho chúng.

- [ ] **Step 2: Chạy, xác nhận hỏng.**

- [ ] **Step 3: `KhungTrangTri.tsx` + `khung.css`**: port SVG từ trang mẫu (`ORN`, `gearPath(14,21,17,5)`, `gearPath(9,13.5,10.5,3.6)`, `gearPath(6,8.5,6.4,2.2)`, `starPath(15)`; cánh hoa dùng `<use href="#pp-canh">`, bánh răng `fill: url(#pp-dong)`), lớp `orn orn--<hoaTiet>`; khung kim loại `.bezel` (vành 2.5px, dải 135° như spec) và `.rivets` (4 đinh tán, tâm cách mép 9px). Hoạ tiết z-index 0, `.bezel`/`.rivets` z-index 2; `.panel__hd`, `.panel__bd` z-index 1. Nhóm quay: `.spin` với `transform-box: fill-box; transform-origin: center`; `.face.is-front .orn .spin { animation: pp-quay calc(var(--rim-s) * var(--k, 1)) linear infinite; animation-play-state: paused }`, `.ccw` đảo chiều; `@media (prefers-reduced-motion: reduce)` tắt.

- [ ] **Step 4: Đổi 7 panel** sang `<Panel>` (giữ `className` phụ và `aria-label` đang có), render `<DinhNghiaSvg/>` trong `App`.

- [ ] **Step 5: Chạy** `npx vitest run src/test/thiet-ke-ui.test.tsx` và toàn bộ `npx vitest run` → PASS (test cũ dùng `.closest('.panel')` không đổi).

- [ ] **Step 6: Commit** — "Thiết kế: vỏ Panel, hoạ tiết và khung kim loại theo thiết kế".

### Task 4: Icon, đèn nút chọn panel, lớp chuyển động mặt trước

**Files:**
- Create: `frontend/src/design/icons.tsx`, `frontend/src/cockpit/LopChuyenDong.tsx`, `frontend/src/cockpit/chuyendong.css`
- Modify: `cockpit/Drum.tsx`, `cockpit/ChonKhung.tsx`, `cockpit/drum.css`, `app/App.tsx`, 7 panel (icon tiêu đề)
- Test: `frontend/src/test/thiet-ke-ui.test.tsx`

**Interfaces:**
- Consumes: `DESIGNS`, `trongLuongIcon`, `useThietKe` (Task 1).
- Produces:
  - `ICON_KHUNG: Record<'overview'|'results'|'history'|'stock'|'todo'|'bom'|'review', { Icon: Icon; ten: string }>` (`ten` = tên Phosphor: `SquaresFour`, `ListMagnifyingGlass`, `ClockCounterClockwise`, `Warehouse`, `ListChecks`, `TreeStructure`, `ClipboardText`)
  - `IconKhung({ id }: { id: keyof typeof ICON_KHUNG }): JSX.Element` → `<span className="panel__ic" data-icon={ten}><Icon size={16} weight={w} data-weight={w} aria-hidden /></span>`, `w = trongLuongIcon(kieu, true)`
  - `Face` thêm `icon?: { Icon: Icon; ten: string }`
  - `Drum` props thêm `design?: DesignId` (mặc định `'coban'`)
  - `LopChuyenDong({ kieu }: { kieu: ChuyenDong | null }): JSX.Element | null`

- [ ] **Step 1: Viết test hỏng** (cùng file `thiet-ke-ui.test.tsx`):
  - `icon_tren_nut_danh_sach_va_tieu_de`: boot (kinh); 7 nút thanh chọn có `svg[data-icon]` đúng tên theo thứ tự khung; nút đang chọn `data-weight="fill"`, nút khác `regular`; 7 tiêu đề panel có `.panel__ic[data-icon]` đúng tên, `fill`; dongthau → mọi icon `duotone`; coban → `regular`; svg icon `aria-hidden`; tên truy cập nút và `aria-current` như cũ.
  - `icon_trong_chon_khung`: `setNarrow(true)`, mở danh sách → mỗi mục có icon đúng tên.
  - `lop_chuyen_dong_chi_o_mat_truoc`: kinh → `.face.is-front` có `.cd-canh` với 4 `i`, các mặt khác không có; xoay sang mặt khác thì lớp đi theo; hoanghon → `.cd-quang` và `.cd--vet`; dongthau → không có `.cd*`; coban → không; màn hẹp → không.
  - `den_chay_theo_token`: `drum.css` khối `.dnav {` chứa `var(--lamp-on)` và `var(--lamp-i)`; không có mã màu (`#`, `rgb(`) trong các khối `.dnav`; `chuyendong.css` có `@media (prefers-reduced-motion: reduce)` tắt animation.

- [ ] **Step 2: Chạy, xác nhận hỏng.**

- [ ] **Step 3: Icon**: `icons.tsx`; `App` gắn `icon: ICON_KHUNG[id]` cho từng `Face` và truyền `design`; `Drum` vẽ icon 15px trước nhãn (`weight = trongLuongIcon(DESIGNS[design].icon, i === cur)`), `ChonKhung` nhận thêm prop `design` và vẽ icon 16px ở nút và từng mục; 7 panel thêm `<IconKhung id=…/>` trước `<h2 className="panel__t">`.

- [ ] **Step 4: Đèn** trong `drum.css` (chỉ dùng token):
  ```css
  .dnav { --lv: 0; --L: calc(var(--lv) * var(--lamp-i) * var(--breath) * var(--lamp-on));
    color: var(--nav-tx);
    border-color: color-mix(in srgb, var(--lamp) calc(var(--lv) * var(--lamp-on) * 80%), var(--line));
    box-shadow: 0 0 calc(24px * var(--L) * var(--lamp-boost)) calc(2px * var(--L)) color-mix(in srgb, var(--lamp) calc(var(--L) * 80%), transparent),
                0 0 calc(56px * var(--L) * var(--lamp-boost)) calc(6px * var(--L)) color-mix(in srgb, var(--lamp) calc(var(--L) * 38%), transparent); }
  .dnav:not(.is-on):hover { --lv: .62; color: color-mix(in srgb, var(--tx) calc(var(--lamp-on) * 100%), var(--tx-2));
    border-color: color-mix(in srgb, var(--lamp) calc(var(--lamp-on) * 50%), var(--line-2));
    background: color-mix(in srgb, var(--lamp-hover-bg) calc(var(--lamp-on) * 100%), var(--glass)); }
  .dnav.is-on { --lv: 1; color: color-mix(in srgb, var(--lamp-ink) calc(var(--lamp-on) * 100%), var(--sakura));
    border-color: color-mix(in srgb, var(--lamp) calc(var(--lamp-on) * 80%), var(--sakura));
    background: radial-gradient(130% 170% at 50% 120%, color-mix(in srgb, var(--lamp) calc(var(--lamp-on) * 85%), transparent) 0%, transparent 72%),
                color-mix(in srgb, var(--lamp-core) calc(var(--lamp-on) * 90%), var(--sakura-dim));
    text-shadow: var(--lamp-halo); font-weight: calc(400 + 200 * var(--lamp-on)); }
  ```
  `@property --breath { syntax: '<number>'; inherits: true; initial-value: 1; }`, `@keyframes pp-tho { 0%,100% { --breath: 1 } 50% { --breath: .55 } }`. `.chon__nut` (màn hẹp) dùng đúng các luật của `.dnav.is-on` với `--lv: 1`, giữ màu Cơ bản hiện nay khi `--lamp-on: 0`. Giảm chuyển động: `.dnav, .chon__nut { animation: none !important }`.

- [ ] **Step 5: Lớp chuyển động** `LopChuyenDong` + `chuyendong.css` (port `.rim`, `.rimg`, `.petals` của trang mẫu; tên lớp `cd`, `cd--vien`, `cd--vet`, `cd-quang`, `cd-canh`); cánh hoa dùng `offset-path: inset(0 round var(--r-lg))`, `animation: pp-canh calc(var(--rim-s) * 1.5) linear infinite`, lệch pha `calc(var(--rim-s) * -.375 * n)`; vệt sáng dùng `@property --a`. `Drum` vẽ `<LopChuyenDong kieu={DESIGNS[design].chuyenDong}/>` trong `.face` có `i === cur` khi `!narrow`.

- [ ] **Step 6: Chạy** test file và toàn bộ vitest → PASS; `npx tsc -b` sạch.

- [ ] **Step 7: Commit** — "Thiết kế: icon bảy khung, đèn nút chọn panel, chuyển động mặt trước".

### Task 5: Lăn chuột đổi tab và popover Cài đặt

**Files:**
- Modify: `frontend/src/cockpit/lanChuot.ts`, `cockpit/Drum.tsx`, `cockpit/SizeDial.tsx`, `cockpit/sizedial.css`, `cockpit/drum.css`, `app/App.tsx`
- Modify (đổi nhãn): `frontend/src/test/app.test.tsx` ("Chỉnh hình học khung"/"Chỉnh nền và độ trong" → "Cài đặt"; nhóm "Nền và độ trong" → "Cài đặt"), `rust/tests/giao_dien.rs` nếu có guard đọc nhãn cũ
- Test: `frontend/src/test/lan-chuot.test.tsx`

**Interfaces:**
- Consumes: `MucLan`, `laMucLan`, `MUC_LAN_MAC_DINH` (Task 1), `NHOM_CAI_DAT`, `DESIGNS` (Task 1), `setDesign`, `setWheelSpeed` (Task 1).
- Produces:
  - `MUC_LAN: Record<MucLan, { ten: string; nguong: number; nghi: number; xoay: number }>` = 1 Chậm 100/600/.6, 2 Vừa 80/380/.5, 3 Nhanh 60/220/.4, 4 Rất nhanh 45/120/.32, 5 Tức thì 30/40/.26
  - `interface TrangThaiLan { don: number; khoaDen: number }`, `LAN_DAU: TrangThaiLan = { don: 0, khoaDen: 0 }`
  - `buocLan(s: TrangThaiLan, e: { deltaX: number; deltaY: number; deltaMode: number }, muc: MucLan, bayGio: number): { s: TrangThaiLan; buoc: -1 | 0 | 1 }`
  - `Drum` props thêm `wheelSpeed?: MucLan` (mặc định 4), `onDesign?: (id: DesignId) => Promise<boolean>`, `onWheelSpeed?: (m: MucLan, o?: { flush?: boolean }) => void`; `SizeDial` nhận lại bốn prop đó cộng `design`.

- [ ] **Step 1: Viết test hỏng** `lan-chuot.test.tsx`:
  - `buoc_lan_du_nguong_moi_muc`: với mỗi mức, `deltaY = nguong` → `buoc: 1`; `nguong - 1` → `0` và `don` giữ phần dư; `deltaY = -nguong` → `-1`.
  - `buoc_lan_khoa_trong_luc_nghi`: sau một bước ở `bayGio = 1000`, sự kiện ở `1000 + nghi - 1` → `buoc: 0`, `don: 0`; ở `1000 + nghi` → đếm lại.
  - `buoc_lan_doi_deltamode_va_truc_ngang`: `deltaMode 1, deltaY 2` = 80px; `deltaMode 2` nhân 400; `|deltaX| > |deltaY|` dùng `deltaX`.
  - `lan_tren_thanh_chon_doi_mat`: render `Drum` (4 mặt, `wheelSpeed 4`), `fireEvent.wheel(nav, { deltaY: 100 })` → `onSpin('f1')`; mặt bên → đổi; trong mặt trước → không; mặt đầu lăn lùi, mặt cuối lăn tới → không gọi `onSpin`.
  - `lan_khi_co_lop_noi_khong_doi_mat` (Review Focus 3): có phần tử `[aria-modal="true"]` trong trang → không đổi; popover Cài đặt đang mở và lăn trong nó → không đổi; `setNarrow(true)` → không đổi.
  - `xoay_bang_lan_dung_thoi_gian_cua_muc`: sau lăn, `.drum__rig` có `data-quick="1"` và `--wheel-t: 0.32s` (mức 4); bấm nút trên thanh chọn → `data-quick="0"`.
  - `cai_dat_co_thiet_ke_va_toc_do`: render `Drum` với `onDesign`, `onWheelSpeed` giả; nút "Cài đặt" mở nhóm "Cài đặt"; thấy chữ "Sakura", "Steampunk"; 5 nút thiết kế, nút của `design` hiện tại `aria-pressed="true"`; bấm "Đồng thau" → `onDesign('dongthau')`; thanh "Lăn chuột đổi tab" 1–5 hiện "Rất nhanh", kéo về 2 → `onWheelSpeed(2)` và hiện "Vừa".
  - `cai_dat_mac_dinh_dua_ve_kinh_va_muc_4`: đang `dongthau`, mức 2 → bấm "Mặc định" → `onDesign('kinh')`, `onWheelSpeed(4, { flush: true })`.
  - `dien_thoai_an_toc_do_lan`: `setNarrow(true)` → popover có Thiết kế, không có "Lăn chuột đổi tab", không có Rộng/Cao.

- [ ] **Step 2: Chạy, xác nhận hỏng.**

- [ ] **Step 3: `lanChuot.ts`** hoàn chỉnh theo Interfaces.

- [ ] **Step 4: `Drum.tsx`**: `useEffect` nghe `wheel` trên `window` với `{ passive: false }`; bỏ qua khi `narrow`, khi `document.querySelector('[aria-modal="true"]')`, khi đích nằm trong `.dial` hoặc trong mặt trước; còn lại `preventDefault` và chạy `buocLan`; bước khác 0 thì đặt `quick` = true rồi `goTo(cur + buoc)`; nút, mặt bên, phím ←/→ đặt `quick` = false. `.drum__rig` mang `data-quick` và `style --wheel-t: <xoay>s`; `drum.css`: `.drum__rig[data-quick="1"] .face { transition-duration: var(--wheel-t, .6s), .28s; }`.

- [ ] **Step 5: `SizeDial.tsx`**: tiêu đề và `aria-label` popover "Cài đặt", nút mở `aria-label`/`title` "Cài đặt"; mục Thiết kế theo `NHOM_CAI_DAT` (nút có ô màu `.swt swt--<id>` dùng `--sw-<id>-a/-b/-line`, nhóm Steampunk viền ô 2px) đặt đầu popover; hàng "Lăn chuột đổi tab" (`Row`-giống, 1–5, hiện `MUC_LAN[m].ten`, ẩn khi `flat`); nút Mặc định thêm `onDesign('kinh')` và `onWheelSpeed(4, { flush: true })`, coi mục chưa ở mặc định khi `design !== 'kinh'` hoặc `wheelSpeed !== 4`; dòng gợi ý mặc định thêm "Kính hoa, lăn mức 4".

- [ ] **Step 6: `App.tsx`** truyền `design`, `wheelSpeed`, `onDesign={setDesign}`, `onWheelSpeed={setWheelSpeed}` cho `Drum`. Sửa nhãn trong `app.test.tsx` và guard Rust nếu có.

- [ ] **Step 7: Chạy** `npx vitest run src/test/lan-chuot.test.tsx`, toàn bộ vitest, `cargo test -q --test giao_dien` → PASS.

- [ ] **Step 8: Commit** — "Lăn chuột đổi tab 5 mức; Cài đặt có Thiết kế và tốc độ lăn".

### Task 6: Card hãng sang Tồn kho, số đã lọc

**Files:**
- Modify: `features/overview/OverviewPanel.tsx`, `features/overview/overview.css`, `features/stock/StockPanel.tsx`, `app/App.tsx`
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Produces: `OverviewPanel` prop mới `onBrand?: (brand: string) => void`; `App` đổi `openStatus` thành `openStock(filters: SearchFilters)` dùng cho cả biểu đồ Trạng thái và card hãng.

- [ ] **Step 1: Viết test hỏng** trong `app.test.tsx`, describe "Card hãng sang Tồn kho":
  - `bam_card_hang_mo_ton_kho_da_loc`: boot; bấm nút tên chứa "Mở Tồn kho lọc theo hãng này" của hãng đầu tiên trong `overview.brands` của server giả → khung Tồn kho đang mở (`aria-current`), lời gọi `stock` gần nhất có `filters.brand` = hãng đó, ô lọc Hãng của Tồn kho hiện hãng đó.
  - `card_hang_thay_sach_loc_cu` (Review Focus 5): ở Tồn kho gõ chữ lọc "abc" và chọn bộ lọc Ngành hàng; quay về Tổng quan, bấm card hãng → lời gọi `stock` không còn `q` và `category`, chỉ còn `brand`.
  - `tieu_de_ton_kho_hien_so_da_loc`: sau khi lọc hãng, `.panel__n` của Tồn kho = `total` server trả cho lời gọi lọc; dòng phụ "<Hãng>: <total> mã có ô tồn"; bỏ lọc (chip hoặc chọn "Tất cả") → về số và dòng phụ cũ.
  - `chua_phan_loai_khong_bam_duoc`: thêm hãng "Chưa phân loại" vào overview giả → không có nút cho nó, có chữ "không lọc được".
  - Test biểu đồ Trạng thái mở Tồn kho đang có: vẫn xanh.

- [ ] **Step 2: Chạy, xác nhận hỏng.**

- [ ] **Step 3: `OverviewPanel`**: card hãng là `<button type="button" className="btile btile--brand">` với `aria-label` "<Hãng>, <n> mã, <giá trị>. Mở Tồn kho lọc theo hãng này" và `<span className="btile__go">Tồn kho →</span>`; "Chưa phân loại" giữ `<div className="btile btile--brand btile--off">` có `<span className="btile__no">không lọc được</span>`; CSS hover/focus nổi 1px, viền `var(--bc)`, `.btile--off` viền nét đứt.

- [ ] **Step 4: `StockPanel`**: `const loc = q !== '' || Object.keys(filters).length > 0`; ô số = `loc ? total : s.skus`; dòng phụ: chỉ có `filters.brand` và không có `q` → `${brand}: ${count(total)} mã có ô tồn`, lọc khác → `${count(total)} mã khớp bộ lọc`, không lọc → như cũ.

- [ ] **Step 5: `App`**: `openStock` + `onBrand={(b) => openStock({ brand: b })}`.

- [ ] **Step 6: Chạy** vitest toàn bộ → PASS.

- [ ] **Step 7: Commit** — "Tổng quan: card hãng mở Tồn kho đã lọc; Tồn kho hiện số sau lọc".

### Task 7: Ảnh nền theo thiết kế, tài liệu, build, kiểm thử cuối, ghi về máy

**Files:**
- Modify: `frontend/src/components/Backdrop.tsx`, `README.md`, `web/` (build)
- Test: `frontend/src/test/thiet-ke-ui.test.tsx`, smoke Chrome (ngoài repo)

- [ ] **Step 1: Test hỏng** `nen_theo_nhom_thiet_ke`: boot với kinh → `img.bg__media` có `src` kết thúc `bg/sakura.webp`; `dongthau` → `bg/steampunk.webp`; `coban` → sakura.
- [ ] **Step 2:** `Backdrop` dùng `useThietKe().nen`. Chạy test → PASS.
- [ ] **Step 3:** README thêm mục "Thiết kế giao diện" (danh sách, nơi đặt file, cách thêm một thiết kế); ghi chú đầu `tokens.css`.
- [ ] **Step 4: Kiểm thử A và B toàn bộ**: `cd frontend && npx tsc -b && npx vitest run` (không thêm cảnh báo `act` mới so với trước); `npm run build`; `cd ../rust && cargo test -q --no-fail-fast` → xanh hết.
- [ ] **Step 5: Kiểm thử C** (Chrome headless, server tạm cổng 8799 với dữ liệu mẫu): đủ 7 bước của spec mục C; chụp 10 ảnh (5 thiết kế × sáng/tối) và ảnh điện thoại; không lỗi console.
- [ ] **Step 6: Commit** — "Thiết kế: nền theo nhóm, README, build web".
- [ ] **Step 7: Ghi về máy**: báo kế hoạch cho chủ dự án; bundle `d4c2e07..may-main` → fast-forward `main` trên máy, ghi file bằng `git cat-file`, kiểm mã băm, `reset -q`; file xoá (nếu có) và rác git vào `to_delete/`; chuyển `frontend/public/bg/Steampunk.png` vào `to_delete/_steampunk_png_20261121/`.
- [ ] **Step 8: Bàn giao**: danh sách thay đổi, kết quả A/B/C, bảng D để chủ dự án thử tay, việc dọn `to_delete`.
