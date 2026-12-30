# Hết trắng màn, Cơ bản đen trắng, dropdown, nhóm Thiên hà Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đổi module không bao giờ ra trang trắng; Cơ bản đen và trắng tuyệt đối; chọn thiết kế bằng một dòng dropdown; thêm hai thiết kế Tinh vân và Lam tinh.

**Architecture:** Chữa gốc ở exe (hồ sơ WebView2 ra khỏi `%TEMP%`), phòng hờ ở module dùng chung `frontend-chung/chuyen-app` (script canh tải trong `<head>`, lớp phủ chỉ gỡ khi `#root` có nội dung). Giao diện đi theo hệ token sẵn có: Cơ bản có khối riêng trong `tokens.css`, hai thiết kế mới là hai file trong `public/designs/`.

**Tech Stack:** Rust 2024 (wry 0.57), TypeScript 5.9, React 19/18, Vite 7, Vitest 3 + jsdom 27.

**Spec:** `docs/superpowers/specs/2026-12-30-trang-man-va-thiet-ke-design.md` (bản 2, chủ dự án duyệt 30/12/2026). Mọi giá trị màu và hình học lấy ở phần B1, B3 và hai phụ lục của spec; plan không chép lại.

**Thực hiện:** làm trong bản sao, mỗi task một commit trên `main`, xong mới ghi về máy. Không push.

## Global Constraints

- Bốn thiết kế cũ đúng từng điểm ảnh (trừ hộp Cài đặt). Không sửa `kinh.css`, `hoanghon.css`, `dongthau.css`, `anhtrang.css`, không đổi giá trị nào ở hai khối gốc của `tokens.css` trừ `--sw-coban-*`.
- Mã trong `frontend-chung/chuyen-app/` (trừ test) không import gói npm nào; qua `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`. Không thêm thư viện mới.
- CSS component chỉ dùng token. Keyframes chỉ đổi `transform`, `rotate`, `opacity`, `offset-distance`. Có luật cho `prefers-reduced-motion`.
- Không xoá file: chuyển vào `to_delete/` gần nhất. Không đụng `data/`.
- Giữ nguyên kiểu xuống dòng (CRLF/LF) của từng file. Tên hàm, biến, file: tiếng Việt không dấu.
- Ảnh nền mới ≤ 300.000 byte. Tương phản ≥ 4,5:1.

## Review Focus

- Chỉ CSS hỏng còn JS chạy: app đã vẽ trần trụi, trang vẫn phải tự tải lại một lần (Task 2).
- Tự tải lại xong mà file vẫn hỏng: hiện thông báo, không lặp (Task 2).
- Xem từ xa qua mạng chậm, app vẽ sau mốc 10 s: thông báo phải tự biến mất khi app hiện (Task 2).
- File của thiết kế đã lưu tải lỗi: rơi về Cơ bản đen trắng, không về bảng gốc tím (Task 4).
- Bản exe cũ gặp setting `tinhvan` (quay lui): về Kính hoa, không trắng trang (đã có test `doc_thiet_ke_mac_dinh_va_gia_tri_la`, thêm ca ở Task 6).

---

### Task 1: Vị trí cuộn không phụ thuộc lớp phủ (spec A3)

**Files:** Modify `frontend/src/services/trangThai.ts` (`duong`). Test `frontend/src/test/khoi-phuc-app.test.tsx`.

- [ ] Test `cuon_giu_dung_cho_khi_lop_phu_dung_truoc_root`: dựng `#root` có một `section`, đặt `scrollTop = 40`, gọi `luuCuon()`; đưa `scrollTop` về 0, chèn một `div` trước `#root`, gọi `khoiPhucCuon()`; mong `scrollTop` là 40 và khoá đã lưu bắt đầu bằng `#root > `. Chạy: đỏ.
- [ ] `duong()` trả `'#root'` khi gặp phần tử có `id` là `root`. Chạy: xanh. Commit `fix(frontend): …`.

### Task 2: Trang tự chữa, lớp phủ không gỡ khi trang rỗng (spec A2)

**Files:** Create `frontend-chung/chuyen-app/canhTai.ts`, `frontend-chung/chuyen-app/choRoot.ts`, test `canhTai.test.ts`, `choRoot.test.ts`. Modify `truocKhiTai.ts`, `canhIn.ts`, `vite-plugin.ts` và ba test tương ứng.

**Interfaces — Produces:**
- `canhTai(app: AppId, w?: Window, taiLai?: () => void): void`; hằng `KHOA_TAI_LAI = 'pp.tuTaiLai.'`, `ID_BAO = 'pp-canh-tai'`, `CHO_LAY_LAI = 5000`, `CHO_APP = 10_000`.
- `khiRootCoNoiDung(xong: () => void, w?: Window): () => void` — gọi `xong` ngay nếu `#root` đã có con; chưa thì chờ phần tử con đầu tiên rồi thêm hai khung hình; trả hàm huỷ.

- [ ] Test `canhTai`: đủ các ca ở mục Kiểm thử của spec. `taiLai` và `fetch` là hàm giả; sự kiện `error` phát trên thẻ thật trong `<head>` của jsdom.
- [ ] Test `choRoot`: `#root` có con thì gọi ngay; rỗng thì gọi sau hai khung hình kể từ con đầu tiên; huỷ thì không gọi.
- [ ] Viết `choRoot.ts`, `canhTai.ts`. Thông báo: chữ và nút đúng bảng ở spec, style inline.
- [ ] `truocKhiTai.ts` và `canhIn.ts`: ba mốc tự gỡ đi qua `khiRootCoNoiDung`. Sửa test `chot_chan_…` thành hai ca; thêm hai ca cho `canhIn`.
- [ ] `vite-plugin.ts`: nhúng `canhTai` ngay sau `<meta charset>` (không có thì sau `<head>`), `truocKhiTai` vẫn ở đầu `<body>`. Test thứ tự.
- [ ] `npx vitest run`, `npx tsc --noEmit` trong `frontend-chung`: xanh. Commit `feat(chung): …`.

### Task 3: Hồ sơ WebView2 (spec A1)

**Files:** Modify `rust/src/paths.rs`, `rust/src/desktop/win.rs`. Test `rust/tests/paths.rs`, `rust/tests/quet_nguon.rs`.

**Interfaces — Produces:** `pub fn ho_so_webview2(local_app_data: Option<&OsStr>, tam: &Path) -> PathBuf`.

- [ ] Test `ho_so_webview2_ngoai_thu_muc_tam`: đường dẫn tuyệt đối → `<nó>/ProductPlanner/WebView2`; `None`, rỗng, tương đối → `<tam>/ProductPlanner.WebView2`. Test quét nguồn: `win.rs` có `paths::ho_so_webview2(` và không ghép tên hồ sơ trực tiếp từ `temp_dir()`.
- [ ] Viết hàm, nối vào `win.rs` (tạo thư mục, bỏ qua lỗi). `cargo test --test paths --test quet_nguon`: xanh. Commit `fix(desktop): …`.

### Task 4: Cơ bản đen và trắng tuyệt đối (spec B1)

**Files:** Modify `frontend/src/styles/tokens.css`, `cockpit/drum.css`, `cockpit/sizedial.css`, `app/shell.css`, `components/toasts.css`, `features/{todo/todo,issues/issues,search/export,search/card}.css`, `app/store.tsx`, `frontend/index.html`, `frontend-autozalo/index.html`, `rust/src/desktop/{mod,win}.rs`. Test `frontend/src/test/thiet-ke-css.test.ts`, `thiet-ke.test.tsx`, `rust/tests/{desktop,quet_nguon}.rs`.

- [ ] Test: khối `:root[data-design="coban"]` có `--ink-0`, `--panel-a`, `--panel-b`, `--raise` đúng trắng/đen, `--sakura` bằng `--tx`, mặt đục cùng số; tương phản của Cơ bản đọc từ khối này trên bốn bề mặt; `store.tsx` đặt `data-theme` trong `useLayoutEffect`; script trong `<head>` của `index.html` đặt `data-theme` trước mọi file của app. Chạy: đỏ.
- [ ] Thêm hai token gốc `--hover-fx`, `--nut-tx`, bốn khối Cơ bản, nối các nút phụ, ba chỗ ở `drum.css`, đặt nền sớm. Chạy: xanh. Commit `feat(frontend): …`.

### Task 5: Dropdown chọn thiết kế (spec B2)

**Files:** Modify `frontend/src/cockpit/SizeDial.tsx`, `sizedial.css`. Test `lan-chuot.test.tsx`, `thiet-ke-ui.test.tsx`.

- [ ] Sửa ba ca Cài đặt và ca đổi từ Cơ bản sang Kính hoa sang ô chọn có nhãn "Thiết kế": giá trị đang chọn, thứ tự mục, nhóm, gọi `onDesign`, tải lỗi thì giữ giá trị cũ. Chạy: đỏ.
- [ ] Thay khối nút bằng một dòng `<select id="dial-tk" className="fsel">` có `<optgroup>`; bỏ CSS thừa. Chạy: xanh. Commit `feat(frontend): …`.

### Task 6: Nhóm Thiên hà (spec B3, Phụ lục A, B)

**Files:** Create `frontend/public/bg/thienha.webp`, `public/designs/tinhvan.css`, `public/designs/lamtinh.css`. Modify `design/designs.ts`, `components/KhungTrangTri.tsx`, `khung.css`, `cockpit/LopChuyenDong.tsx`, `chuyendong.css`, `sizedial.css`, `tokens.css` (ô màu), `rust/src/ui_settings.rs`. Test `thiet-ke*.test.*`, `rust/tests/{ui_settings,giao_dien}.rs`.

**Interfaces — Produces:** id `tinhvan`, `lamtinh`; `HoaTiet` thêm `'thien-ha' | 'lam-tinh'`; `ChuyenDong` thêm `'sao-troi'`.

- [ ] Test: danh mục bảy id đúng thứ tự và thuộc tính; đủ khối CSS; tương phản trên bốn bề mặt gồm cả nhãn hãng và trạng thái; chữ thương hiệu trên `#2c1e4a`; ảnh nền, hoạ tiết, chuyển động, kiểu icon; server nhận hai id; ảnh dưới trần. Chạy: đỏ.
- [ ] Thêm ảnh, hai file CSS, danh mục, hoạ tiết, chuyển động, id ở server. Chạy: xanh. Commit `feat: …`.

### Task 7: Build, tài liệu, kiểm thử cuối

- [ ] README (thiết kế, chuyển app, chỗ đặt hồ sơ WebView2) và chú thích còn ghi "năm", "bốn thiết kế".
- [ ] Build ba giao diện. Toàn bộ vitest, `npx tsc -b`, `cargo test`; kiểm biên dịch Windows.
- [ ] Chrome với cache kiểu Windows: sáu chiều đổi module khi file cache bị xoá, chặn hẳn JS, trễ 700 ms mỗi file, nền đen không nháy trắng, 80 cặp ảnh bốn thiết kế cũ.
- [ ] Commit `build: …`. Ghi về máy, so lại từng file, `git status` sạch.
