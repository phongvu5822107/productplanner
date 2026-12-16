# AutoZalo dashboard — Kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Biến AutoZalo từ bàn thử hàm zca-js thành dashboard thống kê tin nhận. Cùng lúc làm ba việc: DB tự gộp tin
trùng, có nút ngắt đóng tab Zalo, và có bảng tên nhóm trong Cài đặt.

**Architecture:**
- **Backend Rust** (`rust/src/autozalo`):
  - chống trùng theo hai khoá: `msgId` và nội dung + giờ gửi + người gửi;
  - nâng `autozalo.db` lên schema 3, có sao lưu và gộp dữ liệu cũ;
  - thêm hai route mới, `autozalo_ngat` và `autozalo_thong_ke`;
  - thêm một khoá `ui.azTenNhom` trong `ui_settings`.
- **Frontend** (`frontend-autozalo`, React 19):
  - khung ba lớp: hai canvas three.js kẹp lớp DOM;
  - lưới bento: thanh trên, ô Kết nối, các ô thống kê, Sự kiện trực tiếp;
  - bàn thử hàm cũ chuyển vào lớp phủ "Hàm zca-js".

**Tech Stack:** Rust 1.97 (rusqlite, serde_json preserve_order, sha2, chrono) · React 19 + TypeScript + Vite 7 +
vitest/jsdom · three.js.

**Spec:** `docs/superpowers/specs/2026-12-16-autozalo-dashboard-design.md` (đã duyệt 16/12). Mẫu giao diện: artifact
<https://claude.ai/artifact/RynnKB44Mk6fNozT56Nz4g>, file `project/Main.dc.html` (sáng) và `project/Dark.dc.html` (tối).

## Global Constraints

**Dữ liệu và route**

- Tin trùng = cùng `data.uidFrom` + `data.ts` (so đúng mili giây, chuỗi hay số đều quy về số nguyên) + `data.content`
  (JSON chuẩn hoá, khoá sắp xếp). Giữ dòng id nhỏ nhất. Luật `msgId` cũ vẫn giữ. Chỉ áp cho `loai = 'message'`.
- Khoá trong `az.da_thay`:
  - `tin:{msgId}`;
  - `noi_dung:{uidFrom}:{ts}:{sha256 hex của json_chuan(content)}`;
  - `bay_to:{actionId}` (giữ nguyên).
- `SCHEMA_VERSION = 3`. Sao lưu ra `data/_backup/autozalo-YYYYMMDD-HHMMSS.db` bằng `VACUUM az INTO`, trùng tên thì
  thêm `-1`, `-2`… Sao lưu lỗi thì không gộp và giữ số phiên bản cũ.
- Route `autozalo_ngat` nằm trong `LOCAL_ONLY`; route `autozalo_thong_ke` nằm trong `LOCAL_DB`.
- **Thống kê**:
  - chỉ đếm tin nhận: `isSelf` không phải `true`;
  - mỗi `msgId` một lần, thiếu `msgId` thì đếm theo `id` dòng;
  - giờ gửi lấy `data.ts`, thiếu thì lấy `luc`;
  - ngày tính theo múi giờ máy (`lech_phut`);
  - biểu đồ 14 ngày kết thúc hôm nay, có cả ngày 0 tin;
  - nhóm sắp theo số tin giảm dần, bằng nhau thì theo `thread_id` tăng.
- Map tên nhóm lưu ở `ui_settings`, khoá **`ui.azTenNhom`**, dạng `{ "<groupID số>": {"ten": "…", "luc": <ms>} }`.
  Spec ghi `autozalo.ten_nhom`, nhưng `ui_settings` chỉ nhận khoá `ui.*`.

**Giao diện**

- Khung ba lớp:
  - nền: canvas `fixed`, `z-index: 0`;
  - nội dung: `z-index: 1`, khung cuộn `inset: 0`, `padding: 36px`;
  - kim loại: canvas `fixed`, `z-index: 2`, `pointer-events: none`. Viền dày 16px, cách mép 6px, bo 30px.
- Ràng buộc chạy: DPR tối đa 2; dừng vẽ khi `document.hidden`; khi `prefers-reduced-motion` chỉ vẽ một khung tĩnh;
  không có WebGL thì bỏ canvas, không lỗi.
- Lưới bento: 12 cột, khoảng cách 22px, rộng tối đa 1360px. Dưới 1100px còn 2 cột (Kết nối chiếm cả hàng đầu); dưới
  760px còn 1 cột (Kết nối đứng đầu).
- Nút Kết nối 184px, vòng lõm 236px. Sự kiện trực tiếp giữ 500 dòng; ô cao tối thiểu 11 dòng.
- `autozalo_thong_ke` được gọi khi mở trang, khi có tin mới (tối đa một lần mỗi 5 s), và mỗi 60 s.
- Token màu (sáng / tối):
  - nền trang `#e8ece7→#dbe1dc` / `#1c2026→#121418`;
  - nổi `#eef1ed→#e1e5e0` / `#262a31→#1d2127`;
  - lõm `#e3e7e2` / `#191c21`;
  - chữ `#23303f` / `#e6e9ee`, chữ phụ `#56616d` / `#9aa4b2`;
  - nhấn `#44597a→#1f2d43` / `#c9d8ff→#7d97e0` (chữ trên nút tối `#0f1726`);
  - đang nghe `#2f7d57` / `#4cc38a`;
  - bóng: lấy từ bảng mục 14 của spec.
- Font Segoe UI, không tải font ngoài. Tương phản chữ tối thiểu 4.5:1.
- Icon AutoZalo: bong bóng chat có tia sét, `#0068FF`. Ảnh Product Planner trong AutoZalo là `./logo-planner.png`.
- Không thêm route nào ngoài hai route trên. Client AutoZalo chỉ gọi `autozalo_*` và `ui_settings(_set)`
  (`rust/tests/quet_nguon.rs` kiểm).

## Môi trường chạy

- **Repo** nằm trên máy Windows của anh, đọc/ghi qua `device_bash` tại `$HOME/mnt/Product Agentic/productplanner`.
  Đang ở nhánh `main`: Task 1 tạo nhánh `autozalo-dashboard` trước khi commit.
- **Frontend**: `frontend-autozalo/node_modules` là bản nhị phân Windows, nên test và build chạy trên bản sao Linux:

  ```bash
  P="$HOME/mnt/Product Agentic/productplanner"
  mkdir -p $HOME/b/az && cd "$P/frontend-autozalo" && tar cf - --exclude=node_modules . | (cd $HOME/b/az && tar xf -)
  cd $HOME/b/az && npm ci   # npm ci chỉ cần lần đầu và khi package.json đổi
  ```

  Lệnh `npx vitest …` trong các bước dưới chạy ở `$HOME/b/az`. Sửa code trong repo rồi đồng bộ lại bằng `tar`.
  Bộ test đầy đủ dài hơn 180 s thì chia theo file.
- **Rust**: máy ảo của `device_bash` không có cargo. Đóng gói nguồn vào
  `productplanner/to_delete/tam-rust.tgz` (thư mục `to_delete` không vào git):

  ```bash
  tar czf to_delete/tam-rust.tgz --exclude=target rust frontend-autozalo/src frontend/src frontend-flowdeck/src
  ```

  Rồi `device_stage_files` file đó sang container cloud, giải nén và chạy `cargo test` (rustc 1.97 có sẵn). Trên
  Windows thì chạy `cd rust && cargo test` trực tiếp.
- **Xoá file**: theo quy ước project, file bỏ đi thì chuyển vào `productplanner/to_delete/`, không `rm`.

## Review Focus

1. **Lần mở đầu sau nâng cấp mà sao lưu lỗi** (thư mục `_backup` không ghi được, đầy đĩa): app vẫn chạy, AutoZalo
   vẫn ghi sự kiện ở schema 2, không gộp, in cảnh báo. Lần mở sau thử lại. → test `nang_cap_v3_sao_luu_loi_thi_khong_gop`
   (Task 2).
2. **Tệp/ảnh/sticker giao lại với thứ tự khoá JSON khác** vẫn bị coi là trùng. Tin cùng người, cùng nội dung nhưng
   lệch 1 ms thì không gộp. → test `ghi_lo_gop_tin_trung_noi_dung` (Task 1).
3. **Qua nửa đêm khi app đang mở**: trong vòng 60 s, ô "Tin hôm nay" đổi sang ngày mới. → test
   `lam_moi_60_giay_va_khi_co_tin_moi` (Task 11).
4. **DB trống, chưa có nhóm, chưa có tin nhận**: các ô hiện trạng thái trống, không chia cho 0, không có cột NaN.
   → test `thong_ke_db_trong` (Task 5) và `cac_o_rong` (Task 11).
5. **Lấy tên nhóm khi Zalo chỉ trả một phần, khi có trên 50 nhóm, hoặc khi chưa đăng nhập**: chỉ điền tên trả về,
   chia lô 50, nút khoá khi chưa đăng nhập, map chỉ chứa groupID số. → test `chia_lo_50`,
   `lay_ten_goi_getGroupInfo_chi_nhom_thieu_ten_va_luu`, `khoa_khi_chua_dang_nhap` (Task 12).

---

### Task 1: Khoá chống trùng theo nội dung

**Files:**
- Modify: `rust/src/autozalo/kho.rs` (`khoa_trung`, `ghi_lo`, hàm mới)
- Test: `rust/tests/autozalo_kho.rs`

**Interfaces:**
- Produces:
  - `pub fn json_chuan(v: &Value) -> String`: JSON gọn, khoá object sắp tăng dần ở mọi tầng.
  - `pub fn khoa_noi_dung(du_lieu: &Value) -> Option<String>`: `None` khi thiếu `data.uidFrom`, `data.ts` (hoặc ts
    không ra số nguyên) hay `data.content`.
  - `pub fn khoa_cua(loai: &str, du_lieu: &Value) -> Vec<String>`:
    - `message` trả `[tin:…, noi_dung:…]`, mỗi khoá chỉ có khi đủ dữ liệu;
    - `undo` trả `[tin:…]`;
    - `reaction` trả `[bay_to:…]`;
    - loại khác trả `[]`.
  - `pub fn khoa_trung(e: &SuKienZalo) -> Vec<String>` (= `khoa_cua(e.loai, &e.du_lieu)`, đổi từ `Option<String>`).
  - `ghi_lo`: bỏ sự kiện nếu **một** khoá của nó đã có trong `da_thay` (kể cả khoá vừa thêm trong cùng lô). Nếu không,
    ghi sự kiện và `INSERT OR IGNORE` mọi khoá với `luc = bay_gio_ms`.

- [ ] **Step 0: Tạo nhánh** — `git switch -c autozalo-dashboard` (trong repo).
- [ ] **Step 1: Viết test hỏng**

```rust
fn tin_du(msg_id: &str, uid: &str, ts: Value, content: Value) -> SuKienZalo {
    SuKienZalo { loai: "message", luc: BAY_GIO, thread_id: Some("1".into()), thread_type: Some("user"), tu_uid: Some(uid.into()),
                 tom_tat: "tin".into(), du_lieu: json!({"data": {"msgId": msg_id, "uidFrom": uid, "ts": ts, "content": content}}) }
}

#[test]
fn json_chuan_sap_khoa() {
    assert_eq!(json_chuan(&json!({"b": 1, "a": {"d": 2, "c": [{"y": 1, "x": 2}]}})), r#"{"a":{"c":[{"x":2,"y":1}],"d":2},"b":1}"#);
}

#[test]
fn khoa_noi_dung_ba_truong() {
    let k = khoa_noi_dung(&json!({"data": {"uidFrom": "8123", "ts": "1797327114504", "content": "ok"}})).unwrap();
    assert_eq!(k, format!("noi_dung:8123:1797327114504:{}", hex_sha256("\"ok\"")));
    assert_eq!(khoa_noi_dung(&json!({"data": {"uidFrom": "8123", "ts": 1797327114504_i64, "content": "ok"}})), Some(k));
    assert_eq!(khoa_noi_dung(&json!({"data": {"uidFrom": "8123", "content": "ok"}})), None);
}

#[test]
fn ghi_lo_gop_tin_trung_noi_dung() {
    let (_t, conn) = mo();
    let ts = json!("1797327114504");
    let lo = [tin_du("1", "8123", ts.clone(), json!("ok")),
              tin_du("2", "8123", ts.clone(), json!("ok")),                     // trùng nội dung: bỏ
              tin_du("3", "8123", json!("1797327114505"), json!("ok")),         // lệch 1 ms: giữ
              tin_du("4", "9999", ts.clone(), json!("ok")),                     // khác người gửi: giữ
              tin_du("5", "8123", ts.clone(), json!({"href": "a", "title": "t"})),
              tin_du("6", "8123", ts.clone(), json!({"title": "t", "href": "a"}))]; // khoá đảo: bỏ
    assert_eq!(ghi_lo(&conn, &lo, BAY_GIO).unwrap(), 4);
    assert_eq!(dem(&conn, "su_kien"), 4);
}
```

  Cũng sửa `khoa_trung_theo_loai` sang `Vec`: `vec!["tin:123"]`, `vec!["tin:5"]`, `vec!["bay_to:77"]`, `vec![]`…
  `hex_sha256` là hàm phụ trong test, dùng `sha2::Sha256`.
- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test autozalo_kho` → lỗi biên dịch: chưa có `json_chuan`,
  `khoa_noi_dung`, và kiểu trả về sai.
- [ ] **Step 3: Cài đặt** các hàm trong *Interfaces* ở `kho.rs`. Ghi chú:
  - Cần `json_chuan` vì `serde_json` bật `preserve_order`, giữ thứ tự khoá như lúc nhận.
  - `ts` là chuỗi số hay số đều `parse::<i64>()` rồi ghi lại thành số.
- [ ] **Step 4: Chạy, thấy qua** — `cargo test --test autozalo_kho` → PASS, kể cả `ghi_lo_khong_ghi_trung` cũ.
- [ ] **Step 5: Commit** —
  `git add rust/src/autozalo/kho.rs rust/tests/autozalo_kho.rs && git commit -m "feat(autozalo): chống trùng tin theo nội dung + giờ gửi + người gửi"`

### Task 2: Nâng schema 3: sao lưu rồi gộp dữ liệu cũ

**Files:**
- Modify: `rust/src/autozalo/kho.rs` (`SCHEMA_VERSION`, `attach_thu`, hàm mới), `rust/src/server.rs` (gọi sau
  `autozalo::kho::attach`)
- Test: `rust/tests/autozalo_kho.rs`

**Interfaces:**
- Consumes: `khoa_cua`, `khoa_noi_dung` (Task 1).
- Produces:
  - `pub const SCHEMA_VERSION: i64 = 3;`
  - `pub struct NangCapV3 { pub ban_sao: Option<PathBuf>, pub da_gop: usize }`
  - `pub fn nang_cap_v3(conn: &Connection, thu_muc_sao_luu: &Path, gio: chrono::NaiveDateTime) -> Result<NangCapV3, String>`
  - `attach_thu` chỉ ghi `schema_version = 3` khi chưa có dòng `schema_version` (DB mới). DB cũ giữ số cũ cho tới khi
    `nang_cap_v3` xong.

- [ ] **Step 1: Viết test hỏng**

```rust
/// autozalo.db schema 2: tạo `meta`, `su_kien` đúng như SCHEMA, `schema_version = '2'`, 4 dòng:
/// id 1 message {"data":{"msgId":"A1","uidFrom":"111","ts":"1797327114504","content":"chào"}}
/// id 2 message {"data":{"msgId":"A2","uidFrom":"111","ts":"1797327114504","content":"chào"}}  (luc +60 000)
/// id 3 message {"data":{"msgId":"B1","uidFrom":"222","ts":"1797327114600","content":"ok"}}
/// id 4 typing  {}
fn db_v2(t: &tempfile::TempDir) -> PathBuf { … }
// phien_ban(&conn) đọc az.meta; ids(&conn) = id su_kien tăng dần; co_khoa(&conn, k) / dem_khoa_noi_dung(&conn) đọc az.da_thay

#[test]
fn nang_cap_v3_gop_tin_trung_va_sao_luu() {
    let t = tempfile::tempdir().unwrap();
    let tep = db_v2(&t);
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    assert_eq!(attach(&conn, &tep).get("ok"), Some(&json!(true)));
    assert_eq!(phien_ban(&conn), "2");
    let gio = chrono::NaiveDate::from_ymd_opt(2026, 12, 16).unwrap().and_hms_opt(10, 0, 0).unwrap();
    let kq = nang_cap_v3(&conn, &t.path().join("_backup"), gio).unwrap();
    assert_eq!(kq.da_gop, 1);
    let ban_sao = kq.ban_sao.unwrap();
    assert_eq!(ban_sao, t.path().join("_backup/autozalo-20261216-100000.db"));
    assert_eq!(Connection::open(&ban_sao).unwrap().query_row("SELECT COUNT(*) FROM su_kien", [], |r| r.get::<_, i64>(0)).unwrap(), 4);
    assert_eq!(ids(&conn), [1, 3, 4]);
    assert_eq!(phien_ban(&conn), "3");
    assert!(co_khoa(&conn, "tin:A1") && co_khoa(&conn, "tin:B1") && dem_khoa_noi_dung(&conn) == 2);
    let lai = nang_cap_v3(&conn, &t.path().join("_backup"), gio).unwrap();
    assert_eq!((lai.ban_sao, lai.da_gop), (None, 0));
    assert_eq!(std::fs::read_dir(t.path().join("_backup")).unwrap().count(), 1);
}

#[test]
fn nang_cap_v3_sao_luu_loi_thi_khong_gop() {
    // thư mục sao lưu là một FILE có sẵn → create_dir_all lỗi
    // … attach db_v2; std::fs::write(t.path().join("_backup"), "x");
    assert!(nang_cap_v3(&conn, &t.path().join("_backup"), gio).is_err());
    assert_eq!((phien_ban(&conn), dem(&conn, "su_kien")), ("2".into(), 4));
}

#[test]
fn db_moi_khong_can_nang_cap() { /* mo(); phien_ban = "3"; nang_cap_v3 → (None, 0) */ }
```

  Sửa `attach_tao_9_bang_schema_az`: mong `"3"`. Đổi `attach_len_v1_len_ban_2` thành
  `attach_db_cu_giu_phien_ban_toi_khi_nang_cap`: sau `attach` thấy `"1"`; sau `nang_cap_v3` thấy `"3"` và có bản sao.
- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test autozalo_kho nang_cap` → lỗi biên dịch, chưa có `nang_cap_v3`.
- [ ] **Step 3: Cài đặt `nang_cap_v3`** theo thứ tự:
  1. Đọc phiên bản. Từ 3 trở lên thì trả `(None, 0)`.
  2. `create_dir_all`, rồi `VACUUM az INTO ?` ra file theo tên ở Global Constraints.
  3. Giao dịch `Immediate`: duyệt `message` theo `id` tăng, giữ dòng đầu của mỗi `khoa_noi_dung`, `DELETE` các id
     còn lại.
  4. `INSERT OR IGNORE INTO az.da_thay` mọi `khoa_cua("message", …)` của dòng giữ lại, với `luc` của dòng.
  5. Ghi `schema_version = '3'`, rồi commit.

  Trong `server.rs`, ngay sau khi `attach` autozalo xong:
  - gọi `nang_cap_v3(&conn, &paths.data.join("_backup"), chrono::Local::now().naive_local())`;
  - lỗi thì thêm vào `canh_bao`: `format!("Chưa nâng autozalo.db lên bản 3 (sẽ thử lại lần mở sau): {e}")`;
  - nếu `da_gop > 0` thì `eprintln!("AutoZalo: đã gộp {n} tin trùng; bản sao: {path}")`.
- [ ] **Step 4: Chạy, thấy qua** — `cargo test --test autozalo_kho` và `cargo test --test api` → PASS.
- [ ] **Step 5: Commit** —
  `git add rust/src/autozalo/kho.rs rust/src/server.rs rust/tests/autozalo_kho.rs && git commit -m "feat(autozalo): schema 3 — sao lưu rồi gộp tin trùng cũ"`

### Task 3: Không phát tin trùng lên poll

**Files:**
- Modify: `rust/src/autozalo/nen.rs` (`Trong`, `Trong::day`)
- Test: `rust/tests/autozalo_nen.rs`

**Interfaces:**
- Consumes: `kho::khoa_trung` (Task 1).
- Produces: không có API mới. `Trong` có thêm `da_thay_gan: KhoaGan`, một tập khoá trong bộ nhớ có thứ tự, giữ tối đa
  `GIU_KHOA_GAN = 20_000` khoá, bỏ khoá cũ nhất.

- [ ] **Step 1: Viết test hỏng**

```rust
#[test]
fn tin_trung_trong_mot_lan_chay_khong_vao_poll() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(loai_su_kien(&h), ["cipher_key", "message"]);
    mot_vong(&h.app, &mut m, 2_000);
    let n: i64 = h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM az.su_kien", [], |r| r.get(0)).unwrap());
    assert_eq!(n, 2);
}
```

- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test autozalo_nen tin_trung` → FAIL: poll có hai `message`.
- [ ] **Step 3: Cài đặt** — trong `Trong::day`, ở vòng cuối (trước `bo_dem.them` và `cho_ghi.push`): bỏ sự kiện có khoá
  đã nằm trong `da_thay_gan`; với sự kiện giữ lại, thêm các khoá của nó vào `da_thay_gan`.
- [ ] **Step 4: Chạy, thấy qua** — `cargo test --test autozalo_nen` → PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat(autozalo): bỏ tin trùng trước khi vào poll" -- rust/src/autozalo/nen.rs rust/tests/autozalo_nen.rs`

### Task 4: Route `autozalo_ngat`

**Files:**
- Modify: `rust/src/autozalo/api.rs`, `rust/src/api.rs` (`ROUTES`, `LOCAL_ONLY`),
  `frontend-autozalo/src/services/api.ts`
- Test: `rust/tests/autozalo_api.rs`, `rust/tests/tailscale.rs`

**Interfaces:**
- Produces:
  - Rust: `pub fn ngat(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail>`. Gọi
    `ctx.app.autozalo.dong_tab_rieng(ctx.app.he.epoch_ms())`, giữ kênh CDP, trả `trang_thai_json(ctx)`.
  - TS: `az.ngat: () => goiApi<TrangThaiAz>('autozalo_ngat')`.

- [ ] **Step 1: Viết test hỏng**

```rust
#[test]
fn ngat_dong_tab_giu_chrome_khong_tu_mo_lai() {
    let (_t, h) = app();
    let c = chrome_zalo();
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
    let (kq, ma) = h.app.goi("autozalo_ngat", &json!({}));
    assert_eq!(ma, 200);
    assert_eq!((kq["chrome"].clone(), kq["tab"].clone(), kq["dang_nhap"].clone()), (json!(true), json!(false), json!(false)));
    let dong: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.closeTarget").map(|(_, _, p)| p).collect();
    assert_eq!(dong, vec![json!({"targetId": "T-ZALO"})]);
    mot_vong(&h.app, &mut MayNen::moi(), 100_000);
    assert!(!c.da_goi().iter().any(|(_, m, _)| m == "Target.createTarget"), "vòng nền không tự mở lại tab");
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": []})));
    c.tra_loi("Target.createTarget", Ok(json!({"targetId": "T-MOI"})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    h.app.goi("autozalo_ket_noi", &json!({}));
    assert!(c.da_goi().iter().any(|(_, m, _)| m == "Target.createTarget"), "Kết nối mở tab mới");
}
```

  Sửa thêm:
  - `moi_route_autozalo_chi_tai_may`: 20 route, `(10, 10)`.
  - `tailscale.rs` `test_ba_route_chi_dung_tai_may`: thêm `"autozalo_ngat"` vào danh sách đã sắp (sau
    `"autozalo_ket_noi"`).
- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test autozalo_api ngat` → FAIL: 404 "Không có endpoint".
- [ ] **Step 3: Cài đặt** route và `az.ngat`. Sửa luôn câu đếm route ở đầu `rust/src/autozalo/api.rs`.
- [ ] **Step 4: Chạy, thấy qua** — `cargo test --test autozalo_api --test tailscale --test quet_nguon` → PASS.
- [ ] **Step 5: Commit** —
  `git commit -m "feat(autozalo): route ngắt — đóng tab Zalo, giữ Chrome" -- rust/src/autozalo/api.rs rust/src/api.rs rust/tests/autozalo_api.rs rust/tests/tailscale.rs frontend-autozalo/src/services/api.ts`

### Task 5: Thống kê `autozalo_thong_ke`

**Files:**
- Create: `rust/src/autozalo/thong_ke.rs`, `rust/tests/autozalo_thong_ke.rs`
- Modify: `rust/src/autozalo/mod.rs`, `rust/src/autozalo/api.rs`, `rust/src/api.rs` (`ROUTES`, `LOCAL_DB`),
  `frontend-autozalo/src/services/api.ts`, `frontend-autozalo/src/services/types.ts`, `rust/tests/autozalo_api.rs`

**Interfaces:**
- Produces:
  - `pub fn thong_ke(conn: &Connection, bay_gio_ms: i64, lech_phut: i32) -> rusqlite::Result<Value>`. Trả về:
    - `hom_nay{ngay,so_tin}`;
    - `tong{so_tin,tu_ngay,hoi_thoai_ca_nhan,hoi_thoai_nhom}`;
    - `theo_ngay[14]{ngay,so_tin}`;
    - `nhom[{thread_id,so_tin}]`;
    - `su_kien[{loai,so}]` (sắp số giảm, rồi loại tăng);
    - `so_dong_su_kien`;
    - `db{ghi_gan_nhat}`;
    - `luu_su_kien` (đọc `doc_cai_dat`).
  - `pub fn thong_ke_route(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail>`:
    - `lech_phut = chrono::Local::now().offset().local_minus_utc() / 60`;
    - thêm `db.kich_thuoc` = kích thước `az_path` + `az_path-wal` (thiếu file thì `null`).
  - TS: `export type ThongKe = {hom_nay:{ngay:string;so_tin:number}; tong:{so_tin:number;tu_ngay:string|null;
    hoi_thoai_ca_nhan:number;hoi_thoai_nhom:number}; theo_ngay:{ngay:string;so_tin:number}[];
    nhom:{thread_id:string;so_tin:number}[]; su_kien:{loai:string;so:number}[]; so_dong_su_kien:number;
    db:{kich_thuoc:number|null;ghi_gan_nhat:number|null}; luu_su_kien:boolean}`, và
    `az.thongKe: () => goiApi<ThongKe>('autozalo_thong_ke')`.
- Cách tính: một câu `SELECT id, thread_id, thread_type, luc, json_extract(…'$.data.msgId'), json_extract(…'$.data.ts'),
  json_extract(…'$.isSelf') FROM az.su_kien WHERE loai='message'`, gộp trong Rust (một lần quét). Thêm một câu
  `GROUP BY loai` và một câu `MAX(luc)`.

- [ ] **Step 1: Viết test hỏng** (`BAY_GIO = 1_797_390_000_000` = 16/12 10:00 +07, `lech_phut = 420`). Ghi bằng
  `kho::ghi_su_kien` (không chặn trùng) các sự kiện sau:

  | Sự kiện | Hội thoại | Người gửi | Giờ gửi | Ghi chú |
  |---|---|---|---|---|
  | m1 | user `u1` | `111` | ts 1797386400000 (16/12 09:00) | |
  | m1 lặp | user `u1` | `111` | như m1 | cùng `msgId`, dòng thứ hai |
  | m2 | user `u1` | tài khoản | 16/12 | `isSelf: true` |
  | m3 | group `1001` | `222` | ts 1797355800000 | UTC 15/12, giờ máy 16/12 00:30 |
  | m4 | group `1002` | `333` | ts 1797130800000 (13/12) | |
  | m5 | group `1002` | `444` | ts 1797130860000 (13/12) | |
  | m6 | user `u2` | `555` | không có ts, `luc` 1797210000000 (14/12) | không có `isSelf` |
  | m7 | user `u3` | `666` | ts 1795662000000 (26/11) | |

  Thêm 1 `typing` và 1 `reaction`.

```rust
assert_eq!(tk["hom_nay"], json!({"ngay": "2026-12-16", "so_tin": 2}));
assert_eq!(tk["tong"], json!({"so_tin": 6, "tu_ngay": "2026-11-26", "hoi_thoai_ca_nhan": 3, "hoi_thoai_nhom": 2}));
let ngay: Vec<(&str, i64)> = tk["theo_ngay"].as_array().unwrap().iter().map(|d| (d["ngay"].as_str().unwrap(), d["so_tin"].as_i64().unwrap())).collect();
assert_eq!(ngay.len(), 14);
assert_eq!((ngay[0].0, ngay[13]), ("2026-12-03", ("2026-12-16", 2)));
assert_eq!((ngay[10], ngay[11]), (("2026-12-13", 2), ("2026-12-14", 1)));
assert_eq!(tk["nhom"], json!([{"thread_id": "1002", "so_tin": 2}, {"thread_id": "1001", "so_tin": 1}]));
assert_eq!(tk["su_kien"], json!([{"loai": "message", "so": 8}, {"loai": "reaction", "so": 1}, {"loai": "typing", "so": 1}]));
assert_eq!((tk["so_dong_su_kien"].clone(), tk["db"]["ghi_gan_nhat"].clone(), tk["luu_su_kien"].clone()), (json!(10), json!(BAY_GIO), json!(true)));
```

  Thêm hai test:
  - `thong_ke_db_trong`: mọi số là 0, `tu_ngay` là `null`, 14 ngày đều 0, `nhom = []`, `su_kien = []`,
    `ghi_gan_nhat` là `null`.
  - `thong_ke_route_co_kich_thuoc_db` (trong `autozalo_api.rs`): HTTP 200, `db.kich_thuoc > 0`. Đổi
    `moi_route_autozalo_chi_tai_may` thành 21 route, `(10, 11)`.
- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test autozalo_thong_ke` → lỗi biên dịch, chưa có module.
- [ ] **Step 3: Cài đặt** module, route và client TS như *Interfaces*.
- [ ] **Step 4: Chạy, thấy qua** — `cargo test --test autozalo_thong_ke --test autozalo_api --test quet_nguon` → PASS.
- [ ] **Step 5: Commit** —
  `git commit -m "feat(autozalo): route thống kê tin nhận" -- rust/src/autozalo/thong_ke.rs rust/src/autozalo/mod.rs rust/src/autozalo/api.rs rust/src/api.rs rust/tests/autozalo_thong_ke.rs rust/tests/autozalo_api.rs frontend-autozalo/src/services/api.ts frontend-autozalo/src/services/types.ts`

### Task 6: Khoá cài đặt `ui.azTenNhom`

**Files:**
- Modify: `rust/src/ui_settings.rs` (`FRONTEND_KEYS` lên 13 khoá, `validate`)
- Test: `rust/tests/ui_settings.rs`

**Interfaces:**
- Produces: `validate("ui.azTenNhom", v)` nhận object tối đa 2.000 mục:
  - khoá: chuỗi chỉ gồm chữ số `0-9`, dài 1–40;
  - giá trị: object có **đúng** hai trường: `ten` (chuỗi, cắt hai đầu, dài 1–200) và `luc` (số nguyên ≥ 0).
  - Trả về bản đã cắt khoảng trắng ở `ten`. Lỗi trả câu tiếng Việt có tên khoá, giống các khoá khác.

- [ ] **Step 1: Viết test hỏng**

```rust
#[test]
fn ten_nhom_hop_le_va_cat_khoang_trang() {
    let v = json!({"1001": {"ten": "  Nhóm A ", "luc": 1}});
    assert_eq!(u::validate("ui.azTenNhom", &v).unwrap(), json!({"1001": {"ten": "Nhóm A", "luc": 1}}));
    assert!(u::FRONTEND_KEYS.contains(&"ui.azTenNhom"));
}

#[test]
fn ten_nhom_sai_hinh_bi_tu_choi() {
    for v in [json!([]), json!({"abc": {"ten": "x", "luc": 1}}), json!({"1": {"ten": " ", "luc": 1}}),
              json!({"1": {"ten": "x".repeat(201), "luc": 1}}), json!({"1": {"ten": "x", "luc": -1}}),
              json!({"1": {"ten": "x", "luc": 1.5}}), json!({"1": {"ten": "x", "luc": 1, "them": 0}}),
              json!({"1".repeat(41): {"ten": "x", "luc": 1}})] {
        assert!(u::validate("ui.azTenNhom", &v).is_err(), "{v}");
    }
    let nhieu: serde_json::Map<_, _> = (0..2001).map(|i| (i.to_string(), json!({"ten": "x", "luc": 1}))).collect();
    assert!(u::validate("ui.azTenNhom", &Value::Object(nhieu)).is_err());
}
```

- [ ] **Step 2: Chạy, thấy hỏng** — `cargo test --test ui_settings ten_nhom` → FAIL: "Khoá setting không hợp lệ".
- [ ] **Step 3: Cài đặt** nhánh kiểm `ui.azTenNhom` trong `validate`, thêm khoá vào `FRONTEND_KEYS`.
- [ ] **Step 4: Chạy, thấy qua** — chạy **toàn bộ** `cargo test` (kết thúc phần Rust) → PASS.
- [ ] **Step 5: Commit** —
  `git commit -m "feat(ui_settings): khoá ui.azTenNhom cho bảng tên nhóm AutoZalo" -- rust/src/ui_settings.rs rust/tests/ui_settings.rs`

### Task 7: Nút chuyển app ở icon AutoZalo

**Files:**
- Create: `frontend-autozalo/src/components/AppIcon.tsx`; `frontend-autozalo/public/logo-planner.png` (chép từ
  `frontend/public/logo.png`)
- Modify: `frontend-autozalo/src/components/AppSwitch.tsx`, `frontend-autozalo/src/components/appswitch.css`
- Test: `frontend-autozalo/src/test/chuyen-app.test.tsx`

**Interfaces:**
- Produces:
  - `AppSwitch({hienTai:'autozalo', truocKhiDi})`: props không đổi, giao diện như bản Product Planner ngày 16/12
    (`frontend/src/components/AppSwitch.tsx`). Lưu lựa chọn app bằng `az.uiSettingsSet`.
  - `AppIcon({id, className})`: như bản Product Planner, nhưng ảnh Product Planner là `./logo-planner.png`.
  - Nút có `aria-label = "Chuyển ứng dụng (đang ở AutoZalo)"`.

- [ ] **Step 1: Viết test hỏng**:
  - chép hai test `nut_chuyen_app_la_icon_ung_dung` (mong có `svg`, chữ "AutoZalo" không nằm trong `container`) và
    `tu_xa_van_hien_icon_nhung_khong_bam_duoc` từ `frontend/src/test/chuyen-app.test.tsx`;
  - đổi `ba_muc_muc_hien_tai_co_dau_tick` sang kiểm tên và mô tả: `toHaveAccessibleName('AutoZalo')`,
    `aria-checked='true'`, `toHaveAccessibleDescription('Sự kiện Zalo · thống kê')`, mục Product Planner có
    `img` với `src` khớp `/logo-planner\.png$/`;
  - đổi `an_khi_tu_xa` thành "không có nút".
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/chuyen-app.test.tsx` → 3 FAIL.
- [ ] **Step 3: Cài đặt** theo bản Product Planner. CSS dùng token AutoZalo của Task 8 (`--nhan`, `--noi`, `--chu-phu`).
  Trước khi có Task 8 thì để giá trị dự phòng trong `var(…, …)`.
- [ ] **Step 4: Chạy, thấy qua** — `npx vitest run src/test/chuyen-app.test.tsx` → PASS.
- [ ] **Step 5: Commit** —
  `git commit -m "feat(autozalo-ui): chuyển app bằng icon" -- frontend-autozalo/src/components/AppIcon.tsx frontend-autozalo/src/components/AppSwitch.tsx frontend-autozalo/src/components/appswitch.css frontend-autozalo/public/logo-planner.png frontend-autozalo/src/test/chuyen-app.test.tsx`

### Task 8: Token Soft UI và khung ba lớp three.js

**Files:**
- Create: `frontend-autozalo/src/lib/shaderLop.ts`, `frontend-autozalo/src/components/LopVe.tsx`,
  `frontend-autozalo/src/components/KhungBaLop.tsx`
- Modify: `frontend-autozalo/package.json` (`three`, `@types/three`), `frontend-autozalo/src/styles/app.css`
  (token Soft UI hai nền, lớp `.lop-nen`, `.lop-kim-loai`, `.noi-dung`, `.noi`, `.lom`)
- Test: `frontend-autozalo/src/test/lopVe.test.tsx`

**Interfaces:**
- Produces:
  - `export function LopVe({loai, nen}: {loai: 'nen' | 'kim_loai'; nen: 'light' | 'dark'}): JSX.Element | null`
  - `export function KhungBaLop({nen, children}: {nen: 'light' | 'dark'; children: ReactNode}): JSX.Element`
  - `shaderLop.ts` xuất `VS`, `FS_NEN`, `FS_KIM_LOAI` và `THAM_SO: Record<'light'|'dark', {nen:…, kimLoai:…}>`.
  - Token CSS chung cho mọi ô: `--nen-1`, `--nen-2`, `--noi-1`, `--noi-2`, `--bong-noi`, `--lom`, `--bong-lom`,
    `--chu`, `--chu-phu`, `--nhan-1`, `--nhan-2`, `--chu-tren-nhan`, `--nghe`. Đặt trong `:root` và
    `[data-theme=dark]`. Các biến cũ (`--bg`, `--panel`, `--tx`, `--tx2`, `--acc`…) trỏ sang token mới để hộp thoại cũ
    đổi màu theo.
- `LopVe`:
  - dựng `WebGLRenderer({canvas, alpha:true, antialias:true})` trong `try`; lỗi (jsdom, máy không có WebGL) thì
    trả `null`;
  - dựng `OrthographicCamera(-1,1,1,-1,0,1)` và `Mesh(PlaneGeometry(2,2), ShaderMaterial)` với uniform `uRes`,
    `uTime`, `uDpr`, `uMuc`;
  - `setPixelRatio(min(devicePixelRatio, 2))`, đổi cỡ theo `ResizeObserver`;
  - vòng `requestAnimationFrame`, dừng khi `document.hidden`; khi có `prefers-reduced-motion` chỉ vẽ một khung;
  - dọn sạch (`dispose`) khi unmount.
- Shader (chép từ `FS_BG`/`FS_METAL` của artifact, đổi tên uniform; `VS` là
  `void main(){gl_Position=vec4(position.xy,0.,1.);}`):

```glsl
// FS_NEN — uniform: uRes, uTime, uMau0, uMau1 (vec3 gradient dọc), uVet[3] (vec4: rgb + độ mạnh)
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)*k);}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 a=vec2(uRes.x/uRes.y,1.);vec2 p=uv*a;vec3 c=mix(uMau0,uMau1,uv.y);
 c=mix(c,uVet[0].rgb,uVet[0].a*b(p,vec2(.28+.1*sin(uTime*.11),.78+.06*cos(uTime*.13))*a,3.));
 c=mix(c,uVet[1].rgb,uVet[1].a*b(p,vec2(.82+.08*cos(uTime*.09),.32+.1*sin(uTime*.12))*a,2.6));
 c=mix(c,uVet[2].rgb,uVet[2].a*b(p,vec2(.55+.14*sin(uTime*.07),.08)*a,3.));
 c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}
// FS_KIM_LOAI — uniform: uRes, uTime, uDpr, uMuc, uGoc (độ sáng gốc), uTint (vec3), uQuet, uBong, uMauBong, uMauKinh
// thân: giống FS_METAL của artifact (sd hộp bo 30/18, dải 6→22px, gờ theo hướng sáng (-1,1.2), xước theo trục,
// vệt quét 160px/s, bóng trong exp(i/14.)*uBong, vệt kính .07), alpha nhân uMuc.
```

  | Tham số | Sáng | Tối |
  |---|---|---|
  | `uMau0` → `uMau1` | (.858,.886,.862) → (.925,.937,.918) | (.055,.063,.075) → (.105,.118,.137) |
  | `uVet` | (.97,.976,.962,.6), (.78,.835,.80,.45), (.85,.88,.925,.4) | (.16,.18,.22,.55), (.10,.15,.24,.5), (.14,.12,.20,.35) |
  | `uGoc`, `uTint`, `uQuet` | .70, (.97,.99,1.02), .38 | .34, (.95,.98,1.04), .30 |
  | `uBong`, `uMauBong`, `uMauKinh` | .22, (.15,.19,.24), (1,1,1) | .45, (0,0,0), (.75,.82,1) |

- [ ] **Step 1: Viết test hỏng**

```tsx
test('khong_co_webgl_thi_bo_canvas_khong_loi',async()=>{
 render(<KhungBaLop nen="light"><p>nội dung</p></KhungBaLop>);
 expect(screen.getByText('nội dung')).toBeInTheDocument();
 await waitFor(()=>expect(document.querySelectorAll('canvas')).toHaveLength(0));
});
test('lop_kim_loai_khong_chan_bam_va_token_hai_nen',()=>{
 const css=readFileSync(resolve(__dirname,'../styles/app.css'),'utf8').replace(/\s+/g,'');
 expect(css).toMatch(/\.lop-kim-loai\{[^}]*pointer-events:none/);
 expect(css).toMatch(/:root\{[^}]*--noi-1:#eef1ed/);expect(css).toMatch(/\[data-theme=dark\]\{[^}]*--noi-1:#262a31/);
 expect(css).toMatch(/\.noi-dung\{[^}]*padding:36px/);
});
```

- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/lopVe.test.tsx` → FAIL: không tìm thấy module.
- [ ] **Step 3: Cài đặt** — `npm i three @types/three` trong repo (cập nhật `package.json` và `package-lock.json`), rồi
  đồng bộ sang bản sao Linux và `npm ci`. Viết các file trong *Interfaces*.
- [ ] **Step 4: Chạy, thấy qua** — `npx vitest run src/test/lopVe.test.tsx` và `npx tsc -b` → PASS, không lỗi kiểu.
- [ ] **Step 5: Commit** —
  `git commit -m "feat(autozalo-ui): token Soft UI và khung ba lớp three.js" -- frontend-autozalo/package.json frontend-autozalo/package-lock.json frontend-autozalo/src/lib/shaderLop.ts frontend-autozalo/src/components/LopVe.tsx frontend-autozalo/src/components/KhungBaLop.tsx frontend-autozalo/src/styles/app.css frontend-autozalo/src/test/lopVe.test.tsx`

### Task 9: Bố cục dashboard; Hàm zca-js thành lớp phủ

**Files:**
- Create: `frontend-autozalo/src/components/ThanhTren.tsx`, `frontend-autozalo/src/components/LopPhuHam.tsx`,
  `frontend-autozalo/src/test/dashboard.test.tsx`
- Modify: `frontend-autozalo/src/App.tsx`, `frontend-autozalo/src/styles/app.css` (`.bento`, ô, lớp phủ),
  `frontend-autozalo/src/test/ham.test.tsx`, `frontend-autozalo/src/test/capNhat.test.tsx`,
  `frontend-autozalo/src/test/dongBo.test.tsx`, `frontend-autozalo/src/test/App.test.tsx`

**Interfaces:**
- Consumes: `KhungBaLop` (Task 8), `AppSwitch` (Task 7).
- Produces:
  - `ThanhTren({soFileLech, truocKhiDi, onDongBo, onHam, onCaiDat})`:
    - icon chuyển app, chữ "AutoZalo", dòng phụ "Ghi sự kiện Zalo · thống kê";
    - các nút `Đồng bộ`, `Hàm zca-js` (thành `Hàm zca-js (N)` khi `N > 0`), `Cài đặt`.
  - `LopPhuHam({mo, moc, soFileLech, onDong, onCapNhat, children})`:
    - `role="dialog"`, `aria-label="Hàm zca-js"`, đặt thuộc tính `hidden` khi đóng (luôn mount để giữ state và lời
      gọi đang chạy);
    - đầu lớp phủ có chữ `zca-js {phien_ban}` (tooltip commit), nút `Cập nhật zca-js` (thành `Cập nhật zca-js (N)`),
      nút `Đóng`;
    - Esc đóng và trả focus về nút `Hàm zca-js`.
  - `App` giữ toàn bộ state bàn thử hàm như cũ, render ba cột cũ trong `LopPhuHam`. Lưới `.bento` có các ô
    `.o-trai`, `.o-ket-noi`, `.o-phai`, `.o-su-kien`. Ô Kết nối **tạm** chứa `ThanhTrangThai` cũ (Task 10 thay).
  - Nền theo `ui.theme`: `apDungNen` vẫn đặt `data-theme`, thêm state `nen` truyền cho `KhungBaLop`.

- [ ] **Step 1: Viết test hỏng** (`dashboard.test.tsx`)

```tsx
test('thanh_tren_ba_nut_khong_con_doi_app',async()=>{
 giaApi({autozalo_trang_thai:trangThai('dang_nghe',{cap_nhat:{luc:1,gio:'',ok:true,tu_dong:true,loi:null,head:'x',so_file:3}})});
 render(<App/>);
 for(const ten of ['Đồng bộ','Hàm zca-js (3)','Cài đặt'])expect(await screen.findByRole('button',{name:ten})).toBeInTheDocument();
 expect(screen.queryByText('Đổi app')).toBeNull();
});
test('ham_zca_js_mo_lop_phu_esc_dong_giu_ham_dang_chon',async()=>{
 giaApi();render(<App/>);
 const nut=await screen.findByRole('button',{name:'Hàm zca-js'});fireEvent.click(nut);
 const lop=await screen.findByRole('dialog',{name:'Hàm zca-js'});
 fireEvent.click(await within(lop).findByText('getAllGroups'));
 expect(await within(lop).findByRole('heading',{name:'getAllGroups'})).toBeInTheDocument();
 fireEvent.keyDown(lop,{key:'Escape'});
 expect(screen.queryByRole('dialog',{name:'Hàm zca-js'})).toBeNull();expect(nut).toHaveFocus();
 fireEvent.click(nut);
 expect(await screen.findByRole('heading',{name:'getAllGroups'})).toBeInTheDocument();
});
```

  Sửa test cũ: `moApp` trong `ham.test.tsx` và đoạn chạy hàm trong `dongBo.test.tsx` phải bấm `Hàm zca-js` trước khi
  chờ `/^173 hàm/`. Các test `capNhat.test.tsx` mở lớp phủ trước khi tìm nút `/^Cập nhật zca-js/`. `App.test.tsx`
  mở lớp phủ trước khi tìm heading `findUser` / chữ "Chọn một hàm ở cột trái".
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/dashboard.test.tsx` → FAIL.
- [ ] **Step 3: Cài đặt** `ThanhTren`, `LopPhuHam`, đổi khung `App`.
- [ ] **Step 4: Chạy, thấy qua** — chạy theo file: `dashboard`, `ham`, `capNhat`, `dongBo`, `App`, `trangThai` → PASS.
- [ ] **Step 5: Commit** —
  `git commit -m "feat(autozalo-ui): khung dashboard, Hàm zca-js thành lớp phủ" -- frontend-autozalo/src`

### Task 10: Ô Kết nối

**Files:**
- Create: `frontend-autozalo/src/lib/ketNoi.ts`, `frontend-autozalo/src/components/OKetNoi.tsx`,
  `frontend-autozalo/src/test/ketNoi.test.tsx`
- Modify: `frontend-autozalo/src/App.tsx` (bỏ `ThanhTrangThai`, thêm xử lý `az.ngat`),
  `frontend-autozalo/src/test/trangThai.test.tsx` (bỏ các test chip; chuyển ý của chúng sang `ketNoi.test.tsx`)
- Move: `frontend-autozalo/src/components/ThanhTrangThai.tsx` → `to_delete/`

**Interfaces:**
- Produces:
  - `export type HanhDongKetNoi = 'ket_noi' | 'dang_nhap' | 'bat_dau_nghe' | 'ngat'`
  - `export function nutKetNoi(tt: TrangThaiAz | null, dangLam: 'ket_noi' | 'ngat' | null): {nhan: string;
    hanhDong: HanhDongKetNoi | null; dongPhu: string | null; dangNghe: boolean}`, theo đúng bảng mục 3 của spec, xét
    theo thứ tự trong bảng. `tt = null` (trạng thái chưa tải) xử lý như `mat_chrome`.
  - `OKetNoi({tt, dangLam, loi, soDongSuKien, luuSuKien, onHanhDong})`:
    - đang nghe thì nút có `aria-label="Đang nghe. Bấm để ngắt và đóng tab Zalo"`, `title="Ngắt và đóng tab Zalo"`;
    - bấm thì mở `role="alertdialog"` tên "Ngắt nghe và đóng tab Zalo?" với nút `Ngắt` / `Huỷ` (focus ở Huỷ, Esc = Huỷ);
    - có tab mà chưa nghe thì có thêm nút chữ `Mở tab Zalo` (`dang_nhap`) và `Ngắt` (cũng qua hộp xác nhận);
    - ba dòng trạng thái: `Chrome (cổng {cong})`, `Đăng nhập Zalo`, `Nhận tin`, mỗi dòng kèm chữ trạng thái;
    - lỗi `role="alert"`; khi `luuSuKien === false` hiện "Đang tắt lưu sự kiện — mở trong Cài đặt";
    - đang nghe thì ghi chú "Đã ghi {N} sự kiện vào autozalo.db".

- [ ] **Step 1: Viết test hỏng**

```tsx
test.each([
 [null,null,'Kết nối','ket_noi'],
 [trangThai('mat_chrome',{chrome:false,tab:false,dang_nhap:false}),null,'Kết nối','ket_noi'],
 [trangThai('chua_dang_nhap',{tab:false,dang_nhap:false}),null,'Kết nối','ket_noi'],
 [trangThai('bi_da'),null,'Kết nối','ket_noi'],
 [trangThai('chua_dang_nhap',{dang_nhap:false}),null,'Đăng nhập','dang_nhap'],
 [trangThai('can_kich_hoat'),null,'Kích hoạt','dang_nhap'],
 [trangThai('thieu_khoa'),null,'Bắt đầu nhận tin','bat_dau_nghe'],
 [trangThai('dang_nghe'),null,'Đang nghe','ngat'],
 [trangThai('dang_ket_noi'),null,'Đang kết nối…',null],
 [trangThai('dang_nghe'),'ngat','Đang ngắt…',null],
])('nut_ket_noi_%#',(tt,lam,nhan,hd)=>{expect(nutKetNoi(tt as TrangThaiAz|null,lam as 'ngat'|null)).toMatchObject({nhan,hanhDong:hd})});

test('ngat_hoi_xac_nhan_huy_khong_goi_ngat_thi_goi',async()=>{
 const goi=giaApi({autozalo_ngat:trangThai('chua_dang_nhap',{tab:false,dang_nhap:false})});render(<App/>);
 const nut=await screen.findByRole('button',{name:'Đang nghe. Bấm để ngắt và đóng tab Zalo'});
 expect(screen.queryByText(/Bấm để ngắt/)).toBeNull();
 fireEvent.click(nut);
 const hop=screen.getByRole('alertdialog',{name:'Ngắt nghe và đóng tab Zalo?'});
 expect(within(hop).getByRole('button',{name:'Huỷ'})).toHaveFocus();
 fireEvent.keyDown(hop,{key:'Escape'});expect(goi.some(g=>g.ten==='autozalo_ngat')).toBe(false);
 fireEvent.click(nut);fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button',{name:'Ngắt'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_ngat')).toBe(true));
});
```

  Thêm các test:
  - `nut_phu_khi_co_tab_chua_nghe`: ở `thieu_khoa` có nút `Mở tab Zalo` và `Ngắt`; ở `dang_nghe` hay khi `tab:false`
    thì không có.
  - `canh_bao_tat_luu_su_kien`.
  - `ghi_chu_dang_nghe`: `soDongSuKien = 10` → "Đã ghi 10 sự kiện vào autozalo.db".
  - `ba_dong_trang_thai`: thấy `Chrome (cổng 9222)` / `đã nối`, `uid ${UID}`, `đang nghe`; khi `tab:false` thì thấy
    `tab đóng`.
  - `loi_ket_noi_tu_xoa_khi_dang_nghe`: chuyển từ `trangThai.test.tsx`, bấm `Kết nối` trong ô.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/ketNoi.test.tsx` → FAIL.
- [ ] **Step 3: Cài đặt** `ketNoi.ts`, `OKetNoi.tsx`, thay vào ô giữa của `App`. Chuyển `ThanhTrangThai.tsx` vào
  `to_delete/`.
- [ ] **Step 4: Chạy, thấy qua** — `ketNoi`, `trangThai`, `dashboard` → PASS; `npx tsc -b` sạch.
- [ ] **Step 5: Commit** — `git add -A frontend-autozalo/src && git commit -m "feat(autozalo-ui): ô Kết nối có ngắt"`

### Task 11: Hai ô số, Sự kiện đã ghi, Tin theo ngày + Top 3 nhóm

**Files:**
- Create: `frontend-autozalo/src/hooks/useThongKe.ts`, `frontend-autozalo/src/lib/dinhDang.ts`,
  `frontend-autozalo/src/components/OSoLieu.tsx`, `frontend-autozalo/src/components/OSuKienDaGhi.tsx`,
  `frontend-autozalo/src/components/OTinTheoNgay.tsx`, `frontend-autozalo/src/test/thongKe.test.tsx`
- Modify: `frontend-autozalo/src/App.tsx` (đếm `tinMoi` khi poll có `message`; truyền `tk` cho các ô và
  `so_dong_su_kien`, `luu_su_kien` cho `OKetNoi`), `frontend-autozalo/src/test/giaApi.ts` (mặc định
  `autozalo_thong_ke: TK_MAU`)

**Interfaces:**
- Consumes: `ThongKe`, `az.thongKe` (Task 5).
- Produces:
  - `useThongKe(tinMoi: number): {tk: ThongKe | null; loi: string}`: gọi khi mount; khi `tinMoi` đổi thì gọi sau tối
    đa 5 s (gộp các lần đổi); thêm một lần mỗi 60 s.
  - `dinhDang.ts`:
    - `soVi(n)` → `toLocaleString('vi-VN')`;
    - `kichThuoc(byte)` → `"3,2 MB"` (1 chữ số thập phân, đơn vị KB/MB);
    - `ngayNgan('2026-12-16')` → `'16/12'`;
    - `gioPhutNgay(ms)` → `"HH:MM DD/MM"` theo giờ máy.
  - `OSoLieu({tk})`, `OSuKienDaGhi({tk})`, `OTinTheoNgay({tk, tenNhom = {}})`:
    - `OTinTheoNgay` vẽ 14 cột (`<li>` trong `<ol aria-label="Tin nhận theo ngày">`), cột 0 tin vẫn cao 3px;
    - bảng `<table aria-label="Top 3 nhóm">`; tên nhóm lấy qua `tenHienThi` của Task 12 (tạm trả `thread_id`).

- [ ] **Step 1: Viết test hỏng** (`TK_MAU` = số của test Rust Task 5, thêm `db.kich_thuoc: 3244032`)

```tsx
test('hai_o_so_va_su_kien_da_ghi',async()=>{
 giaApi();render(<App/>);
 expect(await screen.findByText('Tin hôm nay · 16/12')).toBeInTheDocument();
 expect(screen.getByText('Tổng 6 tin nhận từ 26/11')).toBeInTheDocument();
 expect(screen.getByText('3 cá nhân · 2 nhóm')).toBeInTheDocument();
 expect(screen.getByText('gồm cả tin gửi đi')).toBeInTheDocument();
 expect(screen.getByText('autozalo.db · 3,1 MB')).toBeInTheDocument();
 expect(screen.getByText(/^Ghi gần nhất \d{2}:\d{2} 16\/12$/)).toBeInTheDocument();
});
test('bieu_do_14_cot_va_top_3',async()=>{
 giaApi();render(<App/>);
 const cot=within(await screen.findByRole('list',{name:'Tin nhận theo ngày'})).getAllByRole('listitem');
 expect(cot).toHaveLength(14);expect(cot[13]).toHaveTextContent('16/12');expect(cot[13]).toHaveTextContent('2');
 const bang=screen.getByRole('table',{name:'Top 3 nhóm'});
 expect(within(bang).getAllByRole('row').slice(1).map(r=>r.textContent)).toEqual([expect.stringContaining('1002'),expect.stringContaining('1001')]);
});
test('cac_o_rong',async()=>{ /* thong_ke rỗng (14 ngày 0) → 'Chưa có sự kiện', 'Chưa có tin nhóm', 14 cột, không NaN */ });
test('su_kien_da_ghi_5_loai_va_khac',async()=>{ /* su_kien 7 loại (so 50,40,30,20,10,5,1) → 5 ô + 'khác (2 loại)' = 6 */ });
test('lam_moi_60_giay_va_khi_co_tin_moi',async()=>{
 vi.useFakeTimers({toFake:['setTimeout','clearTimeout','setInterval','clearInterval']});
 const goi=giaApi();const dem=()=>goi.filter(g=>g.ten==='autozalo_thong_ke').length;
 function Thu({n}:{n:number}){useThongKe(n);return null}
 const {rerender}=render(<Thu n={0}/>);await act(async()=>{await vi.advanceTimersByTimeAsync(0)});expect(dem()).toBe(1);
 rerender(<Thu n={1}/>);rerender(<Thu n={2}/>);
 await act(async()=>{await vi.advanceTimersByTimeAsync(5000)});expect(dem()).toBe(2);
 await act(async()=>{await vi.advanceTimersByTimeAsync(60000)});expect(dem()).toBe(3);
});
```

  `3244032 byte` = `3,1 MB` khi chia 1.048.576.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/thongKe.test.tsx` → FAIL.
- [ ] **Step 3: Cài đặt** hook, định dạng, ba ô, nối vào `App`.
- [ ] **Step 4: Chạy, thấy qua** — `thongKe`, `dashboard`, `ketNoi` → PASS; `npx tsc -b` sạch.
- [ ] **Step 5: Commit** — `git add -A frontend-autozalo/src && git commit -m "feat(autozalo-ui): ô thống kê tin nhận"`

### Task 12: Bảng tên nhóm

**Files:**
- Create: `frontend-autozalo/src/services/tenNhom.ts`, `frontend-autozalo/src/components/BangTenNhom.tsx`,
  `frontend-autozalo/src/test/tenNhom.test.tsx`
- Modify: `frontend-autozalo/src/components/CaiDat.tsx`, `frontend-autozalo/src/App.tsx` (đọc
  `values['ui.azTenNhom']` lúc nạp `ui_settings`), `frontend-autozalo/src/components/OTinTheoNgay.tsx`,
  `frontend-autozalo/src/services/types.ts`

**Interfaces:**
- Consumes: `az.goi`, `az.uiSettingsSet`, `ThongKe.nhom` (Task 5).
- Produces:
  - `export type TenNhom = Record<string, {ten: string; luc: number}>`
  - `docTenNhom(values: Record<string, unknown>): TenNhom`: mục sai hình thì bỏ.
  - `tenHienThi(threadId: string, map: TenNhom): string`
  - `export const LO_TEN_NHOM = 50`
  - `layTenNhom(ids: string[], map: TenNhom, bayGio: number): Promise<{map: TenNhom; dien: number; tong: number}>`:
    - mỗi lô gọi `az.goi({ham: 'getGroupInfo', tham_so: {groupId: lo}})`;
    - đọc `ket_qua.gridInfoMap[id].name`;
    - lô lỗi thì bỏ qua và tiếp lô sau; nếu mọi lô đều lỗi thì ném lỗi của lô đầu.
  - `BangTenNhom({nhom, map, dangNhap, onLuu})`:
    - bảng `aria-label="Tên nhóm"`, cột `Group ID · Tên nhóm · Tin nhận · Lấy lúc`, tên trống hiện "chưa có";
    - nút `Lấy tên nhóm từ Zalo` (chỉ nhóm thiếu tên) và `Lấy lại tất cả`; xong báo `Đã điền {n}/{m} tên`;
    - chưa đăng nhập thì khoá nút và hiện "Cần kết nối và đăng nhập Zalo";
    - lưu bằng `onLuu(map)`, ở `App` là `az.uiSettingsSet({'ui.azTenNhom': map})`.
  - `CaiDat` nhận thêm props `nhom`, `tenNhom`, `dangNhap`, `onTenNhom`, có mục "Tên nhóm" ở cuối.

- [ ] **Step 1: Viết test hỏng**

```tsx
const NHOM=[{thread_id:'1001',so_tin:5},{thread_id:'1002',so_tin:3},{thread_id:'1003',so_tin:1}];
test('lay_ten_goi_getGroupInfo_chi_nhom_thieu_ten_va_luu',async()=>{
 const goi=giaApi({autozalo_goi:{ok:true,ket_qua:{gridInfoMap:{'1002':{name:'Nhóm B'}}}},ui_settings_set:(b:{values:unknown})=>b});
 render(<BangTenNhom nhom={NHOM} map={{'1001':{ten:'Nhóm A',luc:1}}} dangNhap onLuu={m=>az.uiSettingsSet({'ui.azTenNhom':m}).then(()=>{})}/>);
 fireEvent.click(screen.getByRole('button',{name:'Lấy tên nhóm từ Zalo'}));
 expect(await screen.findByText('Đã điền 1/2 tên')).toBeInTheDocument();
 expect(goi.find(g=>g.ten==='autozalo_goi')?.body).toEqual({ham:'getGroupInfo',tham_so:{groupId:['1002','1003']}});
 const luu=goi.find(g=>g.ten==='ui_settings_set')?.body as {values:{'ui.azTenNhom':TenNhom}};
 expect(luu.values['ui.azTenNhom']).toMatchObject({'1001':{ten:'Nhóm A'},'1002':{ten:'Nhóm B'}});
 expect(luu.values['ui.azTenNhom']['1003']).toBeUndefined();
});
test('chia_lo_50',async()=>{ /* 120 nhóm chưa tên → 3 lần autozalo_goi với 50, 50, 20 id */ });
test('lay_lai_tat_ca_goi_moi_nhom',async()=>{ /* bấm 'Lấy lại tất cả' → groupId gồm cả '1001' */ });
test('khoa_khi_chua_dang_nhap',()=>{ /* dangNhap=false → hai nút disabled + 'Cần kết nối và đăng nhập Zalo' */ });
test('dashboard_dung_ten_trong_map',async()=>{
 giaApi({ui_settings:{values:{'ui.azTenNhom':{'1002':{ten:'Nhóm B',luc:1}}}}});render(<App/>);
 const bang=await screen.findByRole('table',{name:'Top 3 nhóm'});
 expect(await within(bang).findByText('Nhóm B')).toBeInTheDocument();expect(within(bang).getByText('1001')).toBeInTheDocument();
});
```

- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/tenNhom.test.tsx` → FAIL.
- [ ] **Step 3: Cài đặt** service, bảng, mục trong Cài đặt, nạp map ở `App`, dùng `tenHienThi` trong `OTinTheoNgay`.
- [ ] **Step 4: Chạy, thấy qua** — `tenNhom`, `thongKe`, `trangThai` (các test Cài đặt) → PASS.
- [ ] **Step 5: Commit** — `git add -A frontend-autozalo/src && git commit -m "feat(autozalo-ui): bảng tên nhóm trong Cài đặt"`

### Task 13: Sự kiện trực tiếp

**Files:**
- Modify: `frontend-autozalo/src/components/SuKien.tsx`, `frontend-autozalo/src/App.tsx` (truyền `tenNhom`),
  `frontend-autozalo/src/styles/app.css`
- Create: `frontend-autozalo/src/test/suKien.test.tsx` (chuyển `loc_17_loai_va_tin_cua_toi` từ `trangThai.test.tsx`)

**Interfaces:**
- Consumes: `tenHienThi`, `TenNhom` (Task 12).
- Produces:
  - `SuKien({ds, loai, uid, an, onAn, tenNhom})`.
  - `gioGui(e: SuKien): {ms: number; laGioGhi: boolean}`: lấy `du_lieu.data.ts` (chuỗi/số), nếu không có thì `luc`.
  - `hoiThoai(e: SuKien, map: TenNhom): string`:
    - nhóm thì `tenHienThi`;
    - tin cá nhân đến (`du_lieu.isSelf !== true`, có `data.dName`) thì `dName`;
    - còn lại `thread_id ?? '—'`.
  - Cột `Giờ gửi · Loại · Hội thoại · Tóm tắt`. Giờ ghi in nghiêng, `title="giờ ghi"`.
  - Nút `Lọc` mở popover chứa nhóm `Lọc loại sự kiện` (chip) và chip `Tin của tôi`; Esc đóng popover. Bấm dòng vẫn
    mở JSON.

- [ ] **Step 1: Viết test hỏng**

```tsx
const ts=1797327114504;
test('gio_gui_lay_data_ts_hoac_luc',()=>{
 render(<SuKien ds={[{so:1,loai:'message',luc:ts+3600000,thread_id:'111',thread_type:'user',tu_uid:'111',tom_tat:'a',du_lieu:{data:{ts:String(ts),dName:'Hữu'}}},
  {so:2,loai:'closed',luc:ts,thread_id:null,thread_type:null,tu_uid:null,tom_tat:'b',du_lieu:{}}]} loai={[]} uid={null} an={[]} onAn={()=>{}} tenNhom={{}}/>);
 const dong=screen.getAllByRole('row').slice(1);
 expect(dong[0]).toHaveTextContent(new Date(ts).toLocaleTimeString('vi-VN',{hour12:false}));
 expect(dong[0]).toHaveTextContent('Hữu');
 expect(within(dong[1]).getByTitle('giờ ghi')).toBeInTheDocument();
});
test('hoi_thoai_nhom_theo_map',()=>{ /* thread_type 'group', thread_id '1002', map {'1002':{ten:'Nhóm B'}} → 'Nhóm B'; không có map → '1002' */ });
```

  Test lọc chuyển sang: bấm `Lọc` trước, rồi tìm `group` tên `Lọc loại sự kiện` (17 nút) và `Tin của tôi`. Esc đóng
  popover.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/suKien.test.tsx` → FAIL.
- [ ] **Step 3: Cài đặt** như *Interfaces*. Ô `.o-su-kien .bang` có `min-height` đủ 11 dòng, cuộn bên trong.
- [ ] **Step 4: Chạy, thấy qua** — `suKien`, `trangThai`, `dashboard` → PASS.
- [ ] **Step 5: Commit** — `git add -A frontend-autozalo/src && git commit -m "feat(autozalo-ui): sự kiện trực tiếp theo giờ gửi, tên hội thoại, lọc gọn"`

### Task 14: Cửa sổ hẹp, build, tài liệu, kiểm tay

**Files:**
- Modify: `frontend-autozalo/src/styles/app.css` (breakpoint), `README.md`,
  `docs/superpowers/specs/2026-12-15-autozalo-gan-tab-design.md`,
  `docs/superpowers/specs/2026-12-04-autozalo-mau-giao-dien.html`, `web-autozalo/` (bản build)
- Test: `frontend-autozalo/src/test/lopVe.test.tsx` (thêm kiểm CSS)

- [ ] **Step 1: Viết test hỏng** — thêm vào `lop_kim_loai_khong_chan_bam_va_token_hai_nen`:
  - `@media (max-width:1100px)` đổi `.bento` sang 2 cột, `.o-ket-noi` chiếm cả hàng (`grid-column:1/-1`);
  - `@media (max-width:760px)` còn 1 cột, `.o-ket-noi{order:-1}`.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run src/test/lopVe.test.tsx` → FAIL.
- [ ] **Step 3: Cài đặt** media query. Rồi chạy toàn bộ frontend (chia file) và `npx tsc -b` → PASS.
- [ ] **Step 4: Build và triển khai**:
  - `npx vite build --outDir $HOME/b/web-az --emptyOutDir`;
  - chép sang `web-autozalo/`, file build cũ không còn dùng thì chuyển vào `to_delete/web-autozalo-cu/`;
  - **xem thử** bằng máy chủ giả `/api` (POST trả `{"items":[],"events":[],"next":0,"values":{}}`, `autozalo_thong_ke`
    trả `TK_MAU`) và Playwright, chụp 1440/1000/700px ở cả `data-theme` sáng và tối;
  - đối chiếu với artifact: các ô, nút Kết nối, chữ không bị cắt. WebGL không chạy trên Playwright headless thì ghi rõ
    là chưa xem được lớp 1 và lớp 3.
- [ ] **Step 5: Tài liệu**:
  - `README.md` mục `## AutoZalo`: dashboard, nút ngắt, gộp tin trùng (có sao lưu `data/_backup/autozalo-*.db`),
    bảng tên nhóm; bảng công nghệ thêm three.js; đoạn "Hiện trạng";
  - spec 15/12, dòng 24: thêm "(16/12: đã duyệt nút ngắt — xem `2026-12-16-autozalo-dashboard-design.md`)";
  - mẫu cũ 04/12: thêm một dòng chú thích đầu file là mẫu đã được thay.
- [ ] **Step 6: Commit** —
  `git add -A frontend-autozalo web-autozalo README.md docs/superpowers/specs && git commit -m "feat(autozalo): dashboard — build, tài liệu"`
- [ ] **Step 7: Kiểm tay trên app thật (anh làm, sau khi build lại exe bằng `build.bat`)**:
  1. Mở app lần đầu: có `data/_backup/autozalo-….db`, log in "đã gộp 375 tin trùng" (số theo dữ liệu thật lúc đó).
     Dashboard "Tổng … tin nhận" khớp `SELECT` kiểm tay.
  2. Đang nghe → bấm nút → Huỷ: vẫn nghe. Bấm → Ngắt: tab Zalo đóng, nút thành Kết nối, không tự mở lại. Bấm Kết nối:
     nghe lại.
  3. Cài đặt → Tên nhóm → Lấy tên nhóm từ Zalo: các nhóm có tên, Top 3 hiện tên.
  4. Sáng/tối (đổi ở Product Planner), cửa sổ hẹp, để yên 1 phút: CPU tab dưới 5%. Lớp kim loại không chặn bấm.

## Kết quả thực hiện (16/12/2026)

- 14/14 task làm trực tiếp trên `main` (anh yêu cầu), từ `38a2fd9`; cuối cùng là một commit sửa theo review.
- Kiểm: frontend 15 file / 97 test, `tsc -b` sạch. Rust: 95 file test, 1.446 test qua; 15 lỗi có sẵn ở bản sao trên
  cloud vì thiếu git và tài nguyên (`giao_dien.rs`, `paths.rs`), y hệt trước khi làm. Review cuối chạy lại trên bản
  clone đủ: các bộ Rust đã đổi 219/219 qua, `web-autozalo/` dựng lại khớp từng byte.
- Xem thử bằng máy chủ giả `/api` + Chrome (có thanh cuộn, sáng/tối, 1440/1366/1000/700 px) bắt và sửa: lớp `.o-so`
  trùng ô nhập số của Cài đặt, menu chuyển app đè lớp phủ, khe quanh lớp phủ, tương phản nền tối.
- Review cuối (một agent): "With fixes", không lỗi Critical. Đã sửa 5 lỗi Important (test hỏng trước):
  - khoá gộp tin thêm **cùng hội thoại** (anh duyệt);
  - sao lưu qua tệp tạm, không để lại tệp dở khi đầy đĩa (thử đầy đĩa thật);
  - khung cuộn nằm trong mép trong của viền kim loại;
  - phần còn thiếu của mục 8;
  - giảm tải vẽ: không MSAA, nền 15 khung/giây, viền 30, dừng khi lớp phủ che, nhịp sáng chỉ dùng transform/opacity.
  Thêm hai lỗi nhỏ sửa luôn: giảm chuyển động vẽ lại khi đổi cỡ; thanh cuộn theo nền của app.

### Quyết định khi làm (lệch plan, có lý do)

- Làm trên `main`; lock file của git chuyển vào `to_delete/git-rac/` (máy ảo không xoá được file).
- `attach` giữ số phiên bản cũ (INSERT OR IGNORE) để `nang_cap_v3` luôn sao lưu trước khi gộp, kể cả DB bản 1.
- Hội thoại có `thread_type` khác `group` tính là cá nhân.
- `tests/api.rs` đếm 21 route AutoZalo (plan bỏ sót test này).
- Cài three.js ở bản sao Linux, chỉ chép `package.json`/`package-lock.json` về repo: trên Windows cần `npm ci` ở
  `frontend-autozalo` trước khi dev/build.
- Đóng lớp phủ trả focus về nút Hàm zca-js; lưới dashboard `inert` khi lớp phủ mở; lớp phủ phủ kín bằng nền đục.
- Ô Kết nối:
  - dòng Đăng nhập Zalo ưu tiên "tab đóng"; dòng Nhận tin khi tab đóng ghi "tắt";
  - nút phụ Mở tab Zalo / Ngắt hiện theo trạng thái thật;
  - hộp xác nhận ngắt tự đóng khi hết thứ để ngắt hoặc khi bấm ra ngoài;
  - lời gọi Đăng nhập / Bắt đầu nhận tin đang chờ cũng hiện "Đang kết nối…".
- Màu nền tối: chữ lỗi, nút "Ngắt", nút "Chạy" đổi màu để đạt tương phản.
- Thống kê đọc lại khi đóng Cài đặt (theo kịp công tắc Lưu sự kiện).
- Biểu đồ chỉ ghi ngày dưới cột; tháng ở tiêu đề phụ.
- Lấy tên nhóm:
  - lô bị giới hạn tần suất thì chờ `cho_ms` rồi gọi lại (tối đa 3 lần);
  - tên cắt khoảng trắng, tối đa 200 ký tự;
  - nút cần tab Zalo mở và đã đăng nhập.
- Sự kiện trực tiếp:
  - giờ gửi khác hôm nay thì kèm ngày;
  - tin cá nhân đến dùng `dName` cho mọi loại sự kiện;
  - bảng cao tối thiểu 11 dòng, giãn theo màn;
  - nút Lọc có số mục đang ẩn.
- Cửa sổ hẹp: thanh trên luôn ở trên cùng; lớp phủ Hàm zca-js đổi bố cục dưới 1100px / 760px.
- Chưa sửa (để kiểm tay):
  - ẩn xuống khay có thể không dừng vẽ (tầng desktop dùng chung ba app);
  - `failIfMajorPerformanceCaveat` chưa thử được trên máy không GPU thật.

### Lỗi nhỏ để lại

- Chống trùng trên poll chỉ trong một lần chạy app: mở lại app, tin Zalo giao lại vẫn hiện ở Sự kiện trực tiếp. DB và
  số liệu vẫn đúng.
- Kết quả nâng cấp schema 3 chỉ in ra stderr (exe không có console).
- GroupID chưa lọc chữ số trước khi lưu tên nhóm.
- Tên nhóm (trong `ui_settings`) đi theo trang Product Planner ra Tailscale.
- Dòng "Đăng nhập Zalo" xuống dòng khi chỉ có uid 19 chữ số.
- `thong_ke` khoảng 100 ms ở mức 50.000 dòng; một `du_lieu_json` hỏng làm cả route lỗi.
- `nang_cap_v3` giữ mọi tin đã đọc trong bộ nhớ (nặng ở mức trần 50.000 dòng).
- "Đã điền n/m tên" không báo có lô lỗi.

### Kiểm tay trên app thật (anh làm, sau `npm ci` ở `frontend-autozalo` nếu cần và `build.bat`)

1. Mở app lần đầu: có `data/_backup/autozalo-….db`. Dashboard "Tổng … tin nhận" khớp `SELECT` kiểm tay. Đo trước
   khi build: 1.921 dòng tin, gộp còn 1.546.
2. Đang nghe → bấm nút → Huỷ: vẫn nghe. Bấm → Ngắt: tab Zalo đóng, nút thành Kết nối, không tự mở lại. Bấm Kết nối:
   nghe lại.
3. Cài đặt → Tên nhóm → Lấy tên nhóm từ Zalo: các nhóm có tên, Top 3 hiện tên.
4. Thấy viền kim loại và nền động. Nếu không thấy, WebView2 đang vẽ WebGL bằng phần mềm nên app tự tắt hai lớp này.
5. Sáng/tối (đổi ở Product Planner), cửa sổ hẹp, để yên 1 phút: CPU dưới 5%. Ẩn xuống khay 1 phút: CPU gần 0.
   Lớp kim loại không chặn bấm; thanh cuộn nằm trong viền.

