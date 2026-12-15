# Tab Review — kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gộp Tra nhiều mã, P&L và Đặt hàng thành một tab Review dùng chung bảng nhập Model · SL · Giá đang báo, với SL trống = 1, Giá trống = Giá List, Đặt hàng cộng 10% bảo hành, và thanh chọn khung dạng danh sách bật lên trên điện thoại.

**Architecture:** Server lo mọi mặc định (`lookup_many` nhận thêm SL, `pl::tinh` lấy Giá List khi Giá trống, `tach_dong` cho SL 1, `review` cộng bảo hành); không thêm route. Giao diện: tách phần kết quả của ba khung cũ thành `TraKetQua`, `PlKetQua`, `DatHangKetQua` nhận lệnh chạy qua bộ đếm `lenh` (cùng kiểu `preset.n` của Tồn kho / Việc); `ReviewPanel` giữ bảng nhập và ba nút. Drum trên màn hẹp thay dãy tab bằng `ChonKhung`.

**Tech Stack:** Rust (rusqlite, serde_json) trong `rust/`; React 18 + TypeScript + Vite + Vitest trong `frontend/`.

**Spec:** `docs/superpowers/specs/2026-11-20-review-tab-design.md`

## Global Constraints

- Không thêm route: bất biến 53 route Product Planner + 25 route `flow_*` giữ nguyên.
- Không đổi mẫu phiếu TRÌNH CHIẾU / TRÌNH KÝ / check_ERP, bố cục `PL_*.xlsx`, hộp chọn cột của Xuất, BOM.
- Mọi con số trong file xuất do server tính lại từ DB lúc xuất.
- Route Đặt hàng và P&L vẫn trong `LOCAL_DB` (bị chặn từ xa).
- Tên cột kết quả P&L giữ nguyên "Giá đang báo"; dòng Giá trống không có ghi chú thêm.
- SL trống = 1 cho cả ba nút. Giá đang báo trống = Giá List hiện tại.
- Bảo hành = 10% × Plan làm tròn **lên**; mức cần = Plan + bảo hành; Đủ khi Khả dụng ≥ mức cần.
- Không thêm phím tắt. Không thêm cột "Cần (+10%)" trên màn hình.
- Bất biến giao diện hiện có: `fetch` chỉ trong `services/api.ts`; màu chỉ từ `styles/tokens.css`; `localStorage` chỉ qua `services/storage.ts`.
- Lệnh kiểm: `cd rust && cargo test` · `cd frontend && npx tsc -b && npm test -- --maxWorkers=1` (chạy song song sẽ đỏ giả).

## Review Focus

1. Phiên trình duyệt cũ (khung `dathang` / `pl`, khoá `traNhieuMa` / `datHang` / `pl`) → mở được khung Review, các trạng thái khác (từ khoá, bộ lọc, card) giữ nguyên. Test: Task 6 `phien_cu_dathang_pl_mo_review`.
2. Dán cả dòng tiêu đề Excel (`Model · SL · Giá`) → Đặt hàng báo lỗi đúng dòng 1, các dòng sau vẫn chạy. Test: Task 3 `tieu_de_excel_la_loi_dong_1`.
3. Cùng một mã viết khác hoa / khoảng trắng → Review cộng SL vào một dòng. Test: Task 1 `lookup_sl_cong_dong_trung_va_mac_dinh_1`.
4. Clone xong khi đang xem kết quả Review → tự chạy lại và bỏ tick cũ. Test: Task 7 `clone_xong_chay_lai_va_bo_tick`.
5. Điện thoại 360px: danh sách chọn khung bật lên hiện trọn phía trên thanh đáy; bảng nhập dùng được. jsdom không đo được: kiểm bằng trình duyệt thật ở Task 10, bước 4.

## Môi trường thực hiện

- Làm và chạy test trên bản sao trong workspace (`/home/claude/work/productplanner`, đã có `rust/target` và `node_modules`). Ghi về máy người dùng (`C:\Users\user\Desktop\Product Agentic\productplanner`) chỉ sau khi đối chiếu mã băm file trên máy với `main` lúc bắt đầu.
- Thư mục trên máy không cho xoá: file cần bỏ thì chuyển vào `productplanner/to_delete/`; sau mỗi lệnh git trên máy, chuyển `.git/**/*.lock` và `tmp_obj_*` còn sót vào `to_delete/`.
- Commit từng task trên bản sao; khi ghi về máy thì commit trên `main` của máy theo đúng thứ tự task.

---

### Task 1: `lookup_many` nhận SL

**Files:**
- Modify: `rust/src/search.rs` (thêm `lookup_many_sl` sau `lookup_many`)
- Modify: `rust/src/api.rs` (`do_lookup_many`)
- Test: `rust/tests/search.rs`, `rust/tests/api.rs`

**Interfaces:**
- Produces: `pub fn lookup_many_sl(conn: &Connection, models: &[Value], sl: &[Value]) -> Result<Map<String, Value>, String>` — y hệt `lookup_many(conn, models)`, mỗi phần tử `rows` có thêm `"sl"` (số, tổng SL hợp lệ của mọi dòng nhập cùng `db::normalize_model`), `"gop"` (số dòng nhập), `"sl_loi"` (bool). `items` / `missing` / `duplicates` / `overflow` không đổi.
- Produces: route `lookup_many` nhận `{"models": [...], "sl": [...]}`; thiếu `sl` hoặc `sl: null` → như cũ.

- [ ] **Step 1: Viết test hỏng trong `rust/tests/search.rs`** (dùng `ca_tra()`; SKU `TGM1NE-160L`, `TGM1NE-250L` có sẵn)

```rust
#[test]
fn lookup_sl_cong_dong_trung_va_mac_dinh_1() {
    let c = ca_tra();
    let m = json!(["TGM1NE-160L", "tgm1ne-160l ", "TGM1NE-250L", "KHONG"]);
    let s = json!(["10", "5", "", null]);
    let r = search::lookup_many_sl(&c.conn, m.as_array().unwrap(), s.as_array().unwrap()).unwrap();
    let rows = r["rows"].as_array().unwrap();
    assert_eq!(rows.len(), 3);
    assert_eq!((rows[0]["sl"].as_f64(), rows[0]["gop"].clone()), (Some(15.0), json!(2)));
    assert_eq!((rows[1]["sl"].as_f64(), rows[1]["gop"].clone()), (Some(1.0), json!(1)));
    assert!(rows[2]["product"].is_null());
    assert_eq!(rows[2]["sl"].as_f64(), Some(1.0));
    assert!(rows.iter().all(|x| x["sl_loi"] == false));
    assert_eq!(r["duplicates"], json!(["tgm1ne-160l"]));
}
```
Thêm cùng chỗ:
- `lookup_sl_chu_sai_to_loi_khong_cong`: models `["TGM1NE-160L","TGM1NE-160L"]`, sl `["abc","3"]` → `rows[0].sl == 3`, `gop == 2`, `sl_loi == true`; models `["TGM1NE-250L"]`, sl `["0"]` → `sl == 0`, `sl_loi == true`.
- `lookup_sl_dinh_dang_so`: sl `"1,478"` → 1478; `"12.5"` → 12.5; số JSON `4` → 4.
- `lookup_sl_con_lai_giong_lookup_many`: bỏ ba khoá `sl`/`gop`/`sl_loi` khỏi từng `rows` của `lookup_many_sl` thì bằng đúng kết quả `lookup_many` cùng `models`.

- [ ] **Step 2: Viết test route hỏng trong `rust/tests/api.rs`** cạnh `test_route_ton_tai`

`test_route_nhan_sl`: `goi("lookup_many", {"models":["TGM1NE-160L"],"sl":["4"]})` → code 200, `rows[0].sl == 4`. `test_route_sl_lech_do_dai_bao_loi`: `{"models":["A","B"],"sl":["1"]}` → `r["error"] == "sl phải có cùng số phần tử với models"`. `test_route_thieu_tham_so_khong_no` giữ nguyên.

- [ ] **Step 3: Chạy, thấy hỏng**

Run: `cd rust && cargo test --test search lookup_sl --test api test_route`
Expected: FAIL — `lookup_many_sl` chưa có.

- [ ] **Step 4: Viết `lookup_many_sl`** — gọi `lookup_many`, rồi gom theo `db::normalize_model(py::strip(&py::str_json(model)))` (bỏ model null hoặc chuẩn hoá rỗng như `lookup_many`). Đọc từng SL: null hoặc chuỗi trống → 1; số JSON > 0 → giữ; chuỗi → `crate::dat_hang::tinh::sl`; còn lại (gồm ≤ 0) → `sl_loi`, không cộng. Gắn vào từng `rows[i]` theo chuẩn hoá của `rows[i].input`. `sl` ghi bằng `py::so_thuc`.
  `do_lookup_many`: `sl` null → `lookup_many`; khác null → `py::lap`, lệch độ dài → `Ok(json!({"error": "sl phải có cùng số phần tử với models"}))` (cùng kiểu trả lỗi giá trị như `do_pl_tinh`).

- [ ] **Step 5: Chạy, thấy đạt** — cùng lệnh Step 3, cộng `cargo test --test search --test flow_pp` (golden `tra_golden.json` và `pp_tra` không đổi). Expected: PASS.

- [ ] **Step 6: Commit** — `git commit -m "lookup_many nhận SL: cộng dòng trùng mã, SL trống = 1"`

---

### Task 2: P&L — Giá đang báo trống lấy Giá List

**Files:**
- Modify: `rust/src/pl.rs` (`master`: lấy thêm `list_price`; `tinh`)
- Test: `rust/tests/pl.rs`

**Interfaces:**
- Produces: `pl::tinh` — dòng có ô Giá trống và mã khớp Master có `list_price > 0`: tính như dòng có giá, `gia` trả về = Giá List. Không có Giá List → `chua_gia` / "Chưa có giá báo" như nay. `pl_xuat` dùng `tinh` nên file nhận cùng giá.

- [ ] **Step 1: Sửa fixture và viết test hỏng** — trong `dung_master`, SKU A thêm `("Giá List", so(55000.0))`; B, C giữ nguyên (không có Giá List). Đổi tên `test_sl_trong_la_1_co_sl_thieu_gia_khong_tinh` → `test_sl_trong_la_1_gia_trong_lay_gia_list`:

```rust
let kq = c.tinh(&[d("A", "", "50000"), d("A", "3", ""), d("B", "2", "")]);
let (a, b, x) = (&kq["dong"][0], &kq["dong"][1], &kq["dong"][2]);
assert!(gan(&a["sl"], 1.0) && gan(&a["thanh_tien"], 50000.0));
assert_eq!(b["trang_thai"], "tinh");
assert!(gan(&b["gia"], 55000.0) && gan(&b["thanh_tien"], 165000.0) && gan(&b["thanh_tien_von"], 120000.0));
assert!(b["ghi_chu"].is_null());
assert_eq!((x["trang_thai"].clone(), x["ghi_chu"].clone()), (json!("chua_gia"), json!("Chưa có giá báo")));
assert!(gan(&kq["tong"]["ban"], 215000.0) && gan(&kq["tong"]["von"], 160000.0));
assert_eq!(kq["chua_tinh"], 1);
```
Thêm `test_xuat_gia_trong_ghi_gia_list`: `ghi(&c, &[d("A", "3", "")])` → ô `D5` = `OCell::Int(55000)`, `E5` = `"=C5*D5"`.

- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test pl`. Expected: FAIL ở hai test trên.
- [ ] **Step 3: Sửa `master` và `tinh`** — `SELECT model_norm, model, brand, cost_vnd, list_price`; khi `gia_chu` trống: `gia = p.and_then(|p| py::thuc(&p["list_price"])).filter(|g| *g > 0.0)`. Thứ tự kiểm lỗi giữ nguyên (Thiếu Model → SL sai → Giá sai → không Master → chưa vốn → chưa giá).
- [ ] **Step 4: Chạy, thấy đạt** — `cargo test --test pl`. `test_xuat_khong_dong_tinh_duoc` đang dùng `d("A", "3", "")` để có một dòng không tính được: đổi thành `d("B", "3", "")` (B không có Giá List) để giữ đúng ý test. Các test còn lại phải đạt không cần sửa. Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -m "P&L: Giá đang báo trống lấy Giá List"`

---

### Task 3: Đặt hàng — dòng thiếu SL nhận SL 1

**Files:**
- Modify: `rust/src/dat_hang/tinh.rs` (`tach_dong`, thêm `fn giong_so`)
- Modify: `rust/tests/fixtures/tach_golden.json`
- Test: `rust/tests/dat_hang.rs`

**Interfaces:**
- Produces: `tinh::tach_dong(text) -> (Vec<Dong>, Vec<String>)` với luật mới:
  - Có tab: ô đầu là mã; SL = ô cuối đọc được trong các ô còn lại (như nay); **các ô còn lại đều trống → SL 1**; có ô không trống mà không ô nào đọc được → lỗi như nay.
  - Không tab: chữ cuối đọc được là SL → như nay. Chữ cuối (hoặc cả dòng nếu dòng chỉ một chữ) **giống số** → lỗi như nay. Còn lại → **cả dòng (đã gộp khoảng trắng) là mã, SL 1**.
  - "Giống số": có ít nhất một chữ số thập phân và mọi ký tự là chữ số hoặc một trong `+ - . , e E`.
  - Thiếu mã → lỗi như nay. Chữ của mọi thông báo lỗi giữ nguyên.

- [ ] **Step 1: Sửa hai test cũ và thêm test hỏng trong `rust/tests/dat_hang.rs`**
  - `test_sl_khong_hop_le_bao_loi_bo_dong` (`"Y 0\nchỉ chữ\nSZB0-10\nZ\t5"`): `tom(&dong) == [(2,"chỉ chữ",1.0),(3,"SZB0-10",1.0),(4,"Z",5.0)]`, `loi.len() == 1`, `loi[0]` bắt đầu `"Dòng 1:"`.
  - `test_thieu_model_bao_thieu_ma_khong_doc_sl_thanh_ma` (`"\t20\nA\t\n\t\nB\t5"`): `tom == [(2,"A",1.0),(3,"B",5.0)]`, `loi == ["Dòng 1: thiếu mã — \"20\""]`.
  - Mới `test_chi_ma_la_sl_1`: `"SZB0-10\nTGM1NE-160L/3300 160A\nA\t\nB\t \t"` → `[(1,"SZB0-10",1.0),(2,"TGM1NE-160L/3300 160A",1.0),(3,"A",1.0),(4,"B",1.0)]`, không lỗi.
  - Mới `test_chu_cuoi_giong_so_van_loi`: `"Y 0\nB -5\nC 1e3\n4"` → không dòng nào, 4 lỗi.
  - Mới `tieu_de_excel_la_loi_dong_1`: `"Model\tSL\nA\t5"` → `[(2,"A",5.0)]`, `loi[0]` bắt đầu `"Dòng 1:"`.
- [ ] **Step 2: Cập nhật `tach_golden.json`** — đúng 8 ca đổi, 22 ca giữ nguyên (thay `dong`/`loi` của ca có `text` tương ứng; giữ định dạng file):

| `text` (rút gọn) | `dong` mới | `loi` mới |
|---|---|---|
| `Y 0⏎chỉ chữ⏎SZB0-10⏎Z⇥5` | (2,"chỉ chữ",1) (3,"SZB0-10",1) (4,"Z",5) | Dòng 1 `"Y 0"` |
| `⇥20⏎A⇥⏎⇥⏎B⇥5` | (2,"A",1) (3,"B",5) | Dòng 1 thiếu mã `"20"` |
| `A 10 cái⏎B⇥10 cái⏎C⇥7 bộ` | (1,"A 10 cái",1) | Dòng 2, Dòng 3 |
| `A\u20032⏎B\u30003⏎C\x1c4` | (1,"A",2) (2,"B",3) (3,"C",1) | Dòng 4 `"4"` |
| `A\u2028B 3⏎C\x0b4⏎D\x0c5` | (1,"A",1) (2,"B",3) (3,"C",1) (5,"D",1) | Dòng 4 `"4"`, Dòng 6 `"5"` |
| `xxx…x abc⏎yyy…y` | (1,"xxx…x abc",1) (2,"yyy…y",1) | (không) |
| `A⇥B⇥C⏎D⇥⇥⏎E⇥ ⇥2` | (2,"D",1) (3,"E",2) | Dòng 1 `"A⇥B⇥C"` |
| `A⇥1e3⏎B 1e3⏎C⇥inf⏎D nan` | (4,"D nan",1) | Dòng 1, 2, 3 |

  Lỗi giữ đúng chữ cũ của dòng đó trong file. SL ghi dạng số thực (`1.0`) như các dòng khác.
- [ ] **Step 3: Chạy, thấy hỏng** — `cargo test --test dat_hang`. Expected: FAIL ở các test trên và `tach_dong_nbsp_crlf_nfd`.
- [ ] **Step 4: Sửa `tach_dong`, thêm `fn giong_so(s: &str) -> bool`** — chữ số dùng `py::thap_phan` như `la_so_dung_rieng`.
- [ ] **Step 5: Chạy, thấy đạt** — `cargo test --test dat_hang --test dat_hang_xuat_api --test flow_pp`. Expected: PASS.
- [ ] **Step 6: Commit** — `git commit -m "Đặt hàng: dòng chỉ có mã nhận SL 1"`

---

### Task 4: Đặt hàng — cộng 10% bảo hành

**Files:**
- Modify: `rust/src/dat_hang/tinh.rs` (`pub fn bao_hanh`, `review`)
- Test: `rust/tests/dat_hang.rs`, `rust/tests/dat_hang_xuat_api.rs`, `rust/tests/flow_pp.rs`

**Interfaces:**
- Produces: `pub fn bao_hanh(plan: f64) -> i64` — Plan nguyên: `(plan as i64 + 9) / 10`; Plan lẻ: `ceil` của `plan / 10` đã làm tròn tới 9 chữ số thập phân.
- Produces: mỗi dòng `review` có thêm `"bao_hanh"` (int) và `"muc_can"` (= Plan + bảo hành). Đèn `du` khi `kha_dung >= muc_can`; `sl_dat`: Đủ → 0, Thiếu → `muc_can − kha_dung`, Mã mới → `muc_can`. `plan_cao` không đổi.

- [ ] **Step 1: Viết test hỏng**

```rust
#[test]
fn test_bao_hanh_lam_tron_len() {
    for (plan, bh) in [(1.0, 1), (5.0, 1), (10.0, 1), (11.0, 2), (20.0, 2), (12.5, 2), (0.5, 1), (100.0, 10)] {
        assert_eq!(tinh::bao_hanh(plan), bh, "plan {plan}");
    }
}
```
`test_muc_can_va_den_theo_bao_hanh` (dùng `CaReview::moi()`, A có Khả dụng 12, D có Khả dụng 1; mỗi chuỗi một lần `review` riêng):

| Chuỗi | `den` | `bao_hanh` | `muc_can` | `sl_dat` |
|---|---|---|---|---|
| `A\t10` | du | 1 | 11 | 0 |
| `A\t11` | thieu | 2 | 13 | 1 |
| `A\t20` | thieu | 2 | 22 | 10 |
| `D\t1` | thieu | 1 | 2 | 1 |
| `XYZ\t8` | moi | 1 | 9 | 9 |
| `A` (chỉ mã, SL 1) | du | 1 | 2 | 0 |

Sửa test cũ theo luật mới, không nới khẳng định: `test_du_khi_kha_dung_bang_plan` → đổi tên `test_du_khi_kha_dung_du_muc_can`, dùng `"A\t10"`; `test_thieu_sl_dat_la_phan_thieu_va_plan_cao`: `sl_dat` của A là 10. Các test mã mới: `sl_dat` = Plan + bảo hành.
- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test dat_hang`. Expected: FAIL.
- [ ] **Step 3: Viết `bao_hanh` và sửa `review`** — giữ kiểu số `So` như hiện có: `muc_can = g.plan.cong(So::I(bao_hanh))`.
- [ ] **Step 4: Chạy cả nhóm Đặt hàng và FlowDeck** — `cargo test --test dat_hang --test dat_hang_xuat_api --test dat_hang_xuat --test flow_pp`. Khẳng định SL trên phiếu thay đổi thì tính lại bằng bảng trên. Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -m "Đặt hàng: SL đề xuất cộng 10% bảo hành (làm tròn lên)"`

---

### Task 5: Điện thoại — nút chọn khung

**Files:**
- Create: `frontend/src/cockpit/ChonKhung.tsx`
- Modify: `frontend/src/cockpit/Drum.tsx` (màn hẹp render `ChonKhung` trong `<nav aria-label="Chuyển khung">` thay cho dãy `.dnav`)
- Modify: `frontend/src/cockpit/drum.css` (khối `@media (max-width: 700px)`: bỏ luật `.dnav` chia đều, thêm `.chon`)
- Test: `frontend/src/test/dien-thoai.test.tsx` (thay `describe('Điện thoại: tab đáy năm khung')`)

**Interfaces:**
- Produces: `ChonKhung({ faces, cur, onChon }: { faces: Face[]; cur: number; onChon: (i: number) => void })`. Nút mở: `aria-expanded`, chữ = nhãn khung đang mở + số đếm + ▾, tên truy cập có thêm "có cảnh báo" khi một khung **khác** có `tone`. Danh sách nằm trong cùng `<nav>`, bật lên phía trên nút; mỗi dòng là `button` có tên = nhãn + số như tab máy tính, khung đang mở có `aria-current="true"` và ✓.
- Máy tính: Drum không đổi.

- [ ] **Step 1: Viết test hỏng** (cùng cách dựng `installServer` + `setNarrow(true)` + `render(<App />)` của test cũ)
  - `nut_chon_khung_mo_danh_sach_cac_khung`: trong nav chỉ có một nút, chữ bắt đầu `Tổng quan`, `aria-expanded="false"`; bấm → `true`; các nút danh sách (trừ nút mở), bỏ số cuối: `['Tổng quan','Kết quả','Lịch sử','Tồn kho','Việc']` (Task 9 thêm `'Review'`); bấm `Việc` → danh sách đóng, nút mở ghi `Việc`, khung Việc là `aria-current`.
  - `esc_va_bam_ngoai_dong_danh_sach`: Esc → đóng, focus về nút mở; mở lại, bấm `document.body` → đóng.
  - `back_dong_danh_sach`: mở rồi `history.back()` (popstate) → đóng, vẫn ở khung cũ.
  - `cham_canh_bao_khi_khung_khac_co_canh_bao`: server có việc cần xử lý (như fixture `viec.test.tsx` dùng cho "Việc 2"), đứng ở Tổng quan → tên nút mở chứa `có cảnh báo`; xoay tới Việc → không còn.
  - Thay test số học 360px bằng `chon_du_cao_va_chiem_het_cho`: trong khối hẹp, `.chon__nut` có `flex: 1` (hoặc `width: 100%`) và `min-height` ≥ 44px; `.chon__muc` `min-height` ≥ 44px.
- [ ] **Step 2: Chạy, thấy hỏng** — `cd frontend && npx vitest run src/test/dien-thoai.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Viết `ChonKhung`, sửa `Drum` và CSS** — đóng bằng `useBackClose(open, close, narrow)`; bấm ngoài như `AppSwitch` (`pointerdown` trên `document`, bỏ qua cú bấm trong `<nav>`); danh sách `position: absolute; bottom: calc(100% + 6px)` trong `.drum__nav`, z-index trên trống; màu từ token. Nút chỉnh cỡ giữ bên phải.
- [ ] **Step 4: Chạy, thấy đạt** — `npx tsc -b && npm test -- --maxWorkers=1`. Các test dùng `navigation 'Chuyển khung'` ở màn rộng phải đạt không cần sửa. Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -m "Điện thoại: dồn tab đáy vào nút chọn khung"`

---

### Task 6: Kiểu dữ liệu, API client và trạng thái lưu

**Files:**
- Modify: `frontend/src/services/types.ts` (`LookupResult.rows`)
- Modify: `frontend/src/services/api.ts` (`lookupMany`)
- Modify: `frontend/src/services/trangThai.ts`
- Test: `frontend/src/test/luu-review.test.ts` (mới)

**Interfaces:**
- Produces: `LookupResult.rows: { input: string; product: Product | null; sl?: number; gop?: number; sl_loi?: boolean }[]`.
- Produces: `api.lookupMany(models: string[], sl?: string[])` — có `sl` thì gửi `{ models, sl }`, không thì `{ models }`.
- Produces: `TrangThai` thêm `review: string` (mỗi dòng `ma\tsl\tgia`) và `reviewNut: '' | 'review' | 'pl' | 'dathang'`. `docTrangThai()`: thiếu hoặc sai kiểu hai khoá mới → `''`, **không** trả `null`; `khung` là `'dathang'` hoặc `'pl'` → `'review'`. Ba khoá cũ `traNhieuMa`, `datHang`, `pl` **chưa bỏ** ở task này (Task 9 bỏ, khi không còn chỗ dùng); `docTrangThai` thôi bắt buộc chúng.

- [ ] **Step 1: Viết test hỏng** — `phien_cu_dathang_pl_mo_review` (sessionStorage `KHOA` = bản v1 cũ có `khung:'dathang'`, `tuKhoa:'abc'`, `traNhieuMa`, `datHang`, `pl`, không có `review`) → `docTrangThai()` không null, `khung === 'review'`, `review === ''`, `reviewNut === ''`, `tuKhoa === 'abc'`. `luu_va_doc_review`: `capNhatTrangThai({review:'A\t2\t', reviewNut:'pl'})` → đọc lại đúng. `reviewNut_la_thanh_rong`: `reviewNut:'xyz'` → `''`. `lookupMany_gui_sl_khi_co`: stub `fetch`, `api.lookupMany(['A'],['2'])` → body `{"models":["A"],"sl":["2"]}`; `api.lookupMany(['A'])` → body `{"models":["A"]}`.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/luu-review.test.ts`. Expected: FAIL.
- [ ] **Step 3: Sửa ba file.**
- [ ] **Step 4: Chạy, thấy đạt** — `npx tsc -b && npm test -- --maxWorkers=1`. Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -m "Trạng thái lưu cho Review; lookupMany gửi SL"`

---

### Task 7: Kết quả Review (`TraKetQua`) và hàm của bảng nhập

**Files:**
- Create: `frontend/src/features/review/nhap.ts`
- Create: `frontend/src/features/review/TraKetQua.tsx`, `frontend/src/features/review/review.css` (lấy từ `features/search/lookup.css`, thêm cột)
- Modify: `frontend/src/features/pl/PlPanel.tsx` (dùng `COTS`, `thanhDong`, `giaHopLe` từ `nhap.ts`)
- Modify: `frontend/src/test/server.ts` (giả lập `lookup_many` hiểu `sl`)
- Test: `frontend/src/test/review-nhap.test.ts`, `frontend/src/test/review-tra.test.tsx` (mới)

**Interfaces:**
- Produces (`nhap.ts`): `COTS: CotNhap[]` (đúng ba cột hiện tại của `PlPanel`, cả `aria` và `goiY`); `giaHopLe(s: string): boolean`; `thanhDong(rows: DongBang[]): PlDongVao[]` (chuyển từ `PlPanel`); `chuDatHang(rows: DongBang[]): string` — mỗi dòng có Model hoặc SL thành `${ma.trim()}\t${sl.trim()}`, nối `\n`; `choTra(rows: DongBang[]): { models: string[]; sl: string[] }` — các dòng có Model, giữ thứ tự, SL nguyên chữ; `coMa(rows: DongBang[]): boolean`; `luuNhap(rows: DongBang[]): string` / `docNhap(text: string): DongBang[]` (dòng `ma\tsl\tgia`, `docNhap` qua `donDongBang`).
- Produces: `TraKetQua({ lenh, nhap, onOpen, onExport }: { lenh: number; nhap: { models: string[]; sl: string[] }; onOpen: (sku: number) => void; onExport: (p: ExportInput) => void })`. `lenh` tăng (> 0) → gọi `api.lookupMany(nhap.models, nhap.sl)` với `nhap` lúc đó; giữ cặp đã chạy để chạy lại khi `dataVersion` đổi; tick qua `useTick` khoá theo lần chạy. Không tự gọi gì khi `lenh === 0`.

- [ ] **Step 1: Viết test hỏng `review-nhap.test.ts`** — `chuDatHang([{ma:'A',sl:'10',gia:''},{ma:'B',sl:'',gia:'5'},{ma:'',sl:'',gia:'7'}]) === 'A\t10\nB\t'`; `choTra` cùng đầu vào → `{models:['A','B'], sl:['10','']}`; `docNhap(luuNhap(rows))` giữ nguyên các dòng có nội dung và chừa một dòng trống cuối; `coMa([{ma:' ',sl:'1',gia:''}]) === false`.
- [ ] **Step 2: Viết test hỏng `review-tra.test.tsx`** (render trong `AppProvider` với `installServer`, `rerender` để tăng `lenh`)
  - `bang_co_ton_va_sl_cong_dong_trung`: nhập `['TGM1NE-160L','tgm1ne-160l','KHONG']` / `['10','5','']` → server nhận đúng `models` và `sl`; dòng đầu có Tồn MB / MN / Tổng theo fixture và SL `15`; dòng `KHONG` nằm cuối, "không tìm thấy"; có ghi chú "bị lặp trong danh sách".
  - `sl_sai_to_loi`: SL `abc` → ô SL của dòng đó mang lớp lỗi.
  - `xuat_khong_tick_gui_models_cua_ket_qua_dang_hien`: chạy với `['A','B']`, rồi `rerender` với `nhap` khác mà **không** tăng `lenh` → bấm Xuất → `onExport` nhận `{ models: ['A','B'] }`.
  - `xuat_co_tick_gui_sku_ids`; `hep_khong_tick_khong_xuat` (`setNarrow(true)`).
  - `clone_xong_chay_lai_va_bo_tick`: tick một dòng, đổi `dataVersion` (clone giả như `dat-hang.test.tsx` đang làm) → `lookup_many` gọi lại với cùng `models`/`sl`, số tick về 0.
  - `xoa_bo_ket_qua`: nút Xoá → bảng kết quả biến mất, không gọi server.
- [ ] **Step 3: Chạy, thấy hỏng** — `npx vitest run src/test/review-nhap.test.ts src/test/review-tra.test.tsx`. Expected: FAIL.
- [ ] **Step 4: Viết `nhap.ts`, `TraKetQua.tsx`, CSS; giả lập `sl` trong `server.ts`** — cột: Mã (dòng phụ tên / series), Giá List, Tồn MB, Tồn MN, Tồn tổng, SL; còn lại như `LookupPanel` (nút nhảy tới mã không tìm thấy, ghi chú lặp, vượt 500 mã). Giả lập `sl` cộng theo khoá chuẩn hoá sẵn có của `server.ts` và đọc số bằng `Number(s.replace(/,/g,''))`. `PlPanel` import ba thứ từ `nhap.ts` (hành vi không đổi).
- [ ] **Step 5: Chạy, thấy đạt** — `npx tsc -b && npm test -- --maxWorkers=1`. Expected: PASS.
- [ ] **Step 6: Commit** — `git commit -m "Review: bảng kết quả tra mã có tồn và SL"`

---

### Task 8: Tách phần kết quả của P&L và Đặt hàng

**Files:**
- Create: `frontend/src/features/pl/PlKetQua.tsx`, `frontend/src/features/dathang/DatHangKetQua.tsx`
- Modify: `frontend/src/features/pl/PlPanel.tsx`, `frontend/src/features/dathang/DatHangPanel.tsx` (chỉ còn bảng nhập + nút, render phần kết quả bằng hai component mới qua `lenh`)
- Test: `frontend/src/test/ket-qua-pl-dh.test.tsx` (mới); `pl.test.tsx`, `dat-hang.test.tsx` giữ nguyên và phải đạt

**Interfaces:**
- Produces: `PlKetQua({ lenh, dong }: { lenh: number; dong: PlDongVao[] })` — `lenh` tăng → `api.plTinh(dong)`; "đã sửa" khi `dong` khác lần đã tính (so JSON như nay); Xuất, Mở file / Mở thư mục, chạy lại sau Clone như nay.
- Produces: `DatHangKetQua({ lenh, text, thang, nguoi }: { lenh: number; text: string; thang: number; nguoi: string })` — `lenh` tăng → như `bamReview` hiện nay (đổi `text` thì bỏ chỉnh sửa); nạp Lịch sử xuất ở lần `lenh` đầu; "Danh sách đã đổi" khi `text` khác lần đã review; Xuất gửi `thang`, `nguoi.trim()`. Giữ: Xoá review, lọc đèn, gợi ý mã, Xoá kết quả xuất, Lịch sử xuất và xoá lần xuất.
- Không đổi hành vi nhìn thấy của hai khung cũ ở task này.

- [ ] **Step 1: Viết test hỏng** — `pl_ket_qua_chi_chay_khi_lenh_tang`: render `lenh={0}` → không gọi `pl_tinh`; `rerender` `lenh={1}` → gọi đúng một lần với `dong`; `rerender` `dong` khác, `lenh={1}` → hiện "Đã sửa — bấm Tính lại", Xuất khoá. `dat_hang_ket_qua_chi_chay_khi_lenh_tang`: tương tự với `dat_hang_review` (`text`, `thang_plan`), lần đầu gọi `dat_hang_lich_su`; đổi `nguoi` rồi Xuất → `dat_hang_xuat` nhận `nguoi_de_nghi` mới.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/ket-qua-pl-dh.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Tách code** — dời state, effect và JSX phần kết quả nguyên văn sang hai file mới; khung cũ giữ bảng nhập, tháng plan, người đề nghị, nút Review / Tính (tăng `lenh` sau khi dồn dòng trống).
- [ ] **Step 4: Chạy, thấy đạt** — `npx tsc -b && npm test -- --maxWorkers=1` (cả `pl.test.tsx`, `dat-hang.test.tsx` không sửa). Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -m "Tách phần kết quả P&L và Đặt hàng"`

---

### Task 9: Khung Review và nối vào App

**Files:**
- Create: `frontend/src/features/review/ReviewPanel.tsx`
- Modify: `frontend/src/app/App.tsx`, `frontend/src/app/AppShell.tsx`, `frontend/src/app/shell.css` (bỏ `.search--multi`), `frontend/src/services/trangThai.ts` (bỏ `traNhieuMa`, `datHang`, `pl`)
- Bỏ (chuyển vào `to_delete/` trên máy): `features/search/LookupPanel.tsx`, `features/search/useLookup.ts`, `features/search/lookup.css`, `features/pl/PlPanel.tsx`, `features/dathang/DatHangPanel.tsx`, `features/dathang/NhapMa.tsx`
- Test: `frontend/src/test/review.test.tsx` (mới); sửa `app.test.tsx`, `pl.test.tsx`, `dat-hang.test.tsx`, `dien-thoai.test.tsx`, `khoi-phuc-app.test.tsx`, `chuyen-app.test.tsx`, `bom.test.tsx`

**Interfaces:**
- Consumes: `COTS`, `thanhDong`, `chuDatHang`, `choTra`, `coMa`, `luuNhap`, `docNhap` (Task 7); `TraKetQua`, `PlKetQua`, `DatHangKetQua` (Task 7, 8); `TrangThai.review` / `reviewNut` (Task 6).
- Produces: `ReviewPanel({ active, onOpen, onExport }: { active: boolean; onOpen: (sku: number) => void; onExport: (p: ExportInput) => void })`.
- `App`: mặt `{ id: 'review', label: 'Review' }` đứng cuối, có cả khi màn hẹp; bỏ `dathang`, `pl`, chế độ `multi`. `AppShell` bỏ props `multi`, `onMulti`, `codes`, `onCodes`, `codeCount`, `onRunLookup`.

- [ ] **Step 1: Viết test hỏng `review.test.tsx`** (dựng `App` như `dat-hang.test.tsx`)
  - `bay_mat_tren_may_tinh_review_cuoi`: nhãn thanh điều hướng = `['Tổng quan','Kết quả','Lịch sử','Tồn kho','Việc','BOM','Review']`.
  - `khong_con_tra_nhieu_ma_tren_thanh_tren`: không có nút tên `/Tra nhiều mã/`, không có ô `Danh sách mã cần tra`; phím `/` vẫn vào ô tìm kiếm.
  - `ba_nut_khoa_khi_chua_co_ma`: bảng trống (hoặc chỉ có Giá) → Review, P&L, Đặt hàng đều `disabled`.
  - `review_gui_models_va_sl`, `pl_gui_dong_gia_trong`, `dat_hang_gui_text_va_thang_nguoi`: nhập `A` SL `10`, `B` SL trống → `lookup_many` nhận `{models:['A','B'], sl:['10','']}`; `pl_tinh` nhận `dong` có `gia: ''`; `dat_hang_review` nhận `text: 'A\t10\nB\t'` và `thang_plan` = tháng sau.
  - `doi_nut_doi_vung_ket_qua`: bấm Review → bảng tra mã hiện; bấm P&L → bảng P&L hiện, bảng tra mã ẩn.
  - `tu_xa_va_hep_chi_co_nut_review`: `laTaiMay` = false → chỉ có nút Review, không có Plan tháng / Người đề nghị; màn hẹp → như vậy, và danh sách chọn khung có `Review`.
  - `khoi_phuc_bang_nhap_va_chay_lai_nut_dang_hien`: sessionStorage `{khung:'review', review:'A\t2\t', reviewNut:'pl', …}` → mở app tự gọi `pl_tinh` đúng một lần với `[{ma:'A', sl:'2', gia:''}]`.
  - `mo_app_khong_goi_route_review_khi_chua_toi_khung`: khởi động ở Tổng quan → không có `lookup_many`, `pl_tinh`, `dat_hang_*`.
  - `xoa_het_bo_ca_ba_ket_qua`: chạy Review rồi P&L, bấm Xoá hết → không còn bảng kết quả nào.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/review.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Viết `ReviewPanel` và nối `App`** — state: `rows` (khởi tạo `docNhap(docTrangThai()?.review ?? '')`, lưu `luuNhap`), `thang` (tháng sau), `nguoi` (`load`/`save` `dhNguoiDeNghi`), `nut` (lưu `reviewNut`), ba bộ đếm `lenh`, `xoa` làm `key` cho ba kết quả. Bấm nút: dồn dòng trống (`donDongBang(rows, COTS)`) **và** tăng `lenh` của nút đó trong cùng một lần cập nhật; props của kết quả lấy từ `rows` đã dồn. Ba kết quả luôn mount, cái không phải `nut` mang `hidden`. Lần đầu `active` sau khi tải trang: `nut` khác `''` và `coMa(rows)` → tăng `lenh` của `nut` một lần. Nút P&L, Đặt hàng, hàng Plan tháng / Người đề nghị chỉ khi `laTaiMay() && !narrow`. `App`: hiệu ứng màn hẹp chỉ còn đẩy khỏi `bom`; `exportLookup` / `tickLookup` / `useLookup` bỏ khỏi `App`, `onExport` của Review là `xp.ask`.
- [ ] **Step 4: Chuyển test cũ** — `app.test.tsx`: dời `describe('Tra nhiều mã')` và hai test xuất ở chế độ nhiều mã (dòng ~1168, ~1832) sang `review.test.tsx`, thao tác qua bảng nhập Review; "tám mặt" → bảy, kiểm lại hai test luật mờ theo vị trí mới. `pl.test.tsx`, `dat-hang.test.tsx`: thao tác qua khung Review; bỏ `describe('Đặt hàng: nhập mã')` (bảng nhập đã có `bang-nhap.test.tsx`); hai test "chỉ trên máy tính" thành kiểm nút trong Review. `dien-thoai.test.tsx`: danh sách chọn khung thêm `'Review'`. `khoi-phuc-app.test.tsx`, `chuyen-app.test.tsx`: thay khoá `datHang` / `pl` / `traNhieuMa` bằng `review`. `bom.test.tsx`: BOM đứng trước Review.
- [ ] **Step 5: Bỏ file cũ và ba khoá cũ** — bỏ sáu file ở mục Files; bỏ `traNhieuMa`, `datHang`, `pl` khỏi `TrangThai`; `useNoiDung` chỉ còn khoá `'bom'`.
- [ ] **Step 6: Chạy, thấy đạt** — `npx tsc -b && npm test -- --maxWorkers=1`. Expected: PASS.
- [ ] **Step 7: Commit** — `git commit -m "Tab Review thay Tra nhiều mã, P&L, Đặt hàng"`

---

### Task 10: Bất biến, tài liệu, bản build và kiểm thật

**Files:**
- Modify: `rust/tests/giao_dien.rs` (`test_nut_xoa_ket_qua_ton_tai_o_ca_hai_khung`: `features/search/LookupPanel.tsx` → `features/review/TraKetQua.tsx`; rà các test khác đọc file đã bỏ)
- Modify: `README.md` (mục "Một màn hình, tám khung" → bảy; bảng khung: Review thay Đặt hàng + P&L; thanh trên bỏ nút Tra nhiều mã; truy cập từ xa: Review chạy được, P&L / Đặt hàng thì không; mục điện thoại: nút chọn khung)
- Modify: `web/` (build lại)

- [ ] **Step 1: Chạy toàn bộ test Rust** — `cd rust && cargo test`. Sửa bất biến nào trỏ tới file đã bỏ. Expected: PASS hết (trừ hai test `bom_that` phụ thuộc dữ liệu thật chỉ chạy trên Windows, đã ghi ở mục "Kết quả kiểm chứng và cắt chuyển" của `2026-11-13-flowdeck-rust.md`).
- [ ] **Step 2: Chạy toàn bộ giao diện** — `cd frontend && npx tsc -b && npm test -- --maxWorkers=1`. Expected: PASS.
- [ ] **Step 3: Build** — `cd frontend && npx vite build` (ra `web/`); bỏ file asset cũ không còn được `web/index.html` dùng.
- [ ] **Step 4: Kiểm bằng trình duyệt thật** (server `ProductPlanner server` trên dữ liệu thử + Chrome headless, màn 1400px và 360px):
  - Review: dán 3 cột từ Excel → bảng có tồn + SL; Xuất không tick / có tick.
  - P&L: dòng Giá trống hiện Giá List ở cột "Giá đang báo"; file `PL_*.xlsx` cùng số.
  - Đặt hàng: Plan 10, Khả dụng 10 → đề xuất 1; Xuất ra 2 phiếu.
  - 360px: nút chọn khung mở danh sách hiện trọn phía trên thanh đáy, chọn được Review; bảng nhập gõ / dán được; chỉ có nút Review.
  - Chuyển sang FlowDeck rồi quay lại: bảng nhập và nút đang hiện được khôi phục.
- [ ] **Step 5: Commit** — `git commit -m "Review: bất biến, README, build web"`
