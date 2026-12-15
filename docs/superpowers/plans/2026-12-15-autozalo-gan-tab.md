# AutoZalo — gắn cứng tab Zalo, bỏ bù tin lỡ — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tab `chat.zalo.me` sống cùng AutoZalo (chỉ AutoZalo mở, đóng khi AutoZalo tắt), bỏ hẳn bù tin lỡ.

**Architecture:** `chrome.rs` có hai thao tác mới: đóng tab Zalo khác, mở tab riêng (about:blank → gắn → bật Network → điều hướng).
`nen.rs` chỉ giữ tab tự mở, đệm khung WebSocket tới trước ngữ cảnh, tự mở một lần mỗi lần chạy app, đóng tab Zalo lạ
khi đang giữ tab, đóng tab riêng khi tắt. Câu trả lời 510/511/610/611 luôn thành sự kiện từng tin (`tin_cu`).

**Tech Stack:** Rust (CDP qua `KenhChrome`), React/TS (`frontend-autozalo` → `web-autozalo`), test `cargo test`, `npm test`.

**Spec:** `docs/superpowers/specs/2026-12-15-autozalo-gan-tab-design.md`

## Global Constraints

- Không mở Chrome từ vòng nền; chỉ Kết nối/Đăng nhập mở Chrome (giữ `duoc_mo`).
- Đóng tab khi tắt: hạn 2 s (`HET_GIO_DONG_TAB = Duration::from_secs(2)`), lỗi bỏ qua, không chặn thoát.
- Bộ đệm khung trước ngữ cảnh: tối đa 5000 (`DEM_KHUNG_TOI_DA`), bỏ cũ nhất khi đầy.
- Tab Zalo = target `type == "page"` có `la_chat_zalo(url)` hoặc `la_id_zalo_ve_chat(url)`.
- Sự kiện từ câu trả lời hàng đợi: `du_lieu.tin_cu = true`, `tom_tat` tiền tố `"Tin cũ: "`.
- Không xoá dữ liệu DB cũ (`bu.bat`, `bu.moc.*` bỏ qua khi đọc).
- Commit: chỉ `git add` file cụ thể; trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` và
  `Claude-Session: https://claude.ai/code/session_01XcbiG3vZjaTQ33umVcpURW`.

## Review Focus

1. Chrome không trả lời `Target.closeTarget` lúc thoát → thoát app vẫn xong trong ~2 s (Task 3 test hết giờ).
2. Người dùng đóng tab rồi vòng nền chạy nhiều nhịp → không có `Target.createTarget` nào (Task 2).
3. Khung tới trước ngữ cảnh vượt 5000 → giữ 5000 khung mới nhất, không tràn bộ nhớ (Task 2).
4. Tab Zalo lạ xuất hiện lúc AutoZalo **không** giữ tab → không bị đóng (Task 2).
5. Tab riêng điều hướng sang `id.zalo.me` (đăng xuất) → không bị coi là tab lạ và tự đóng (Task 2).

---

### Task 1: chrome.rs — đóng tab Zalo khác, mở tab riêng

**Files:**
- Modify: `rust/src/autozalo/chrome.rs` (xoá `tim_tab`, `mo_tab_moi`)
- Test: `rust/tests/autozalo_chrome.rs` (thay các test `tim_tab_*`, `mo_tab_moi_nen`)

**Interfaces:**
- Produces:
  - `pub fn la_tab_zalo(url: &str) -> bool` (= `la_chat_zalo || la_id_zalo_ve_chat`)
  - `pub fn dong_tab_zalo_khac(k: &dyn KenhChrome, giu: Option<&str>) -> Result<Vec<String>, String>` — `Target.getTargets`,
    `Target.closeTarget {targetId}` cho mọi page Zalo khác `giu`; trả id đã đóng (lỗi close từng cái bỏ qua).
  - `pub fn mo_tab_rieng(k: &dyn KenhChrome) -> Result<TabZalo, String>` — đúng thứ tự:
    `Target.createTarget {"url":"about:blank","background":true}` → `Target.attachToTarget {targetId, flatten:true}` →
    (phiên) `Page.enable` → `Network.enable` → `Page.navigate {"url":"https://chat.zalo.me/"}`.

- [ ] Step 1: Test `dong_tab_zalo_khac_chi_dong_tab_zalo`: targets = chat.zalo.me T-A, id.zalo.me?continue=chat T-B, misa T-M,
  service_worker chat.zalo.me T-SW, chat.zalo.me T-GIU; gọi với `Some("T-GIU")` → trả `["T-A","T-B"]`, đúng 2 lệnh
  `Target.closeTarget`. Test `mo_tab_rieng_dung_thu_tu`: dãy method = 5 lệnh trên, 3 lệnh cuối có phiên `S-MOI`, trả
  `TabZalo{target_id:"T-MOI", phien:"S-MOI"}`. Test `mo_tab_rieng_loi_tao_tab`: createTarget lỗi → Err, không attach.
- [ ] Step 2: `cargo test --test autozalo_chrome` → FAIL (chưa có hàm).
- [ ] Step 3: Cài đặt; xoá `tim_tab`, `mo_tab_moi` và test của chúng. Sửa chỗ gọi tạm ở `nen.rs` cho biên dịch (Task 2 hoàn tất).
- [ ] Step 4: `cargo test --test autozalo_chrome` → PASS.
- [ ] Step 5: Commit `feat(autozalo): mở tab Zalo riêng, đóng tab Zalo khác`.

### Task 2: nen.rs — tab riêng, đệm khung, tự mở một lần, giữ độc quyền

**Files:**
- Modify: `rust/src/autozalo/nen.rs`, `rust/src/autozalo/api.rs` (lời lỗi nếu cần)
- Test: `rust/tests/autozalo_nen.rs`, `rust/tests/autozalo_api.rs` (`ket_noi_mo_tab_moi_khi_chua_co`)

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `Trong.tu_mo: bool` (mặc định `true`), `Trong.dem_khung: VecDeque<SuKienCdp>`, `Trong.can_dong: Vec<String>`.
  - `dam_bao_tab(app, duoc_mo, tao_tab, luc)`: chưa có tab → `tao_tab` thì `dong_tab_zalo_khac(None)` rồi `mo_tab_rieng`,
    đặt `tu_mo = false`; không thì `Err("Chưa kết nối tab Zalo: bấm Kết nối")`.
  - `thu_noi`: `tao_tab = tu_mo`.
  - `fn gan_nghe(&self, nc: &NguCanh)` (dùng bởi `dam_bao_ngu_canh` và `dat_cho_test`): dựng `BoNghe`, xử lý hết
    `dem_khung` trước.
  - `#[doc(hidden)] pub fn dat_kenh_cho_test(&self, k)` (kênh, chưa tab); `#[doc(hidden)] pub fn dat_tab_cho_test(&self, k, tab)`
    (kênh + tab, chưa ngữ cảnh, `tu_mo=false`); `dat_cho_test` = `dat_tab_cho_test` + `gan_nghe`.
  - `xu_ly_su_kien`: `Network.webSocket*` đúng phiên tab, chưa có nghe → đẩy `dem_khung` (cắt 5000). `Target.targetCreated`
    / `targetInfoChanged` của target page **khác** tab riêng, URL `la_tab_zalo`, khi đang có tab → thêm `can_dong`.
  - `mot_vong`: đóng các id trong `can_dong` (`Target.closeTarget`, ngoài khoá).
  - `roi_chat`, `mat_tab`: xoá `dem_khung`.
  - `pub fn dong_tab_rieng(&self)`: `Target.closeTarget` tab riêng với `HET_GIO_DONG_TAB`, lỗi bỏ qua, rồi `mat_tab`.

- [ ] Step 1: Test (autozalo_nen.rs, sửa/thay `nen_khong_mo_chrome_khong_tao_tab` phần 2 và `mat_tab_thi_gan_lai_khi_tab_xuat_hien`):
  - `tu_mo_tab_mot_lan_khi_khoi_dong`: `dat_kenh_cho_test`; getTargets có chat.zalo.me T-CU; `mot_vong` → closeTarget T-CU,
    createTarget about:blank đúng 1 lần; mất tab rồi 5 vòng × 30 s → vẫn 1 createTarget.
  - `mat_tab_khong_tu_mo_lai`: `noi`, targetDestroyed, 5 vòng → 0 createTarget, 0 attachToTarget, `ChuaDangNhap`.
  - `khung_truoc_ngu_canh_duoc_nghe`: `dat_tab_cho_test`, đẩy socket created + khung khoá + khung 501 (fixture
    `1_501_0_p0` sau khung khoá), `mot_vong`, rồi `dat_cho_test` → trạng thái `DangNghe`, có sự kiện `message`.
  - `dem_khung_toi_da_5000`: đẩy 5010 khung khi chưa nghe → `so_khung_dem()` (hàm test ẩn) = 5000.
  - `dong_tab_zalo_la_khi_dang_giu`: `noi`; targetCreated page chat.zalo.me T-LA → vòng sau closeTarget T-LA.
  - `khong_dong_tab_zalo_khi_khong_giu`: `dat_kenh_cho_test` + `tu_mo` đã dùng (mất tab), targetCreated T-LA → 0 closeTarget.
  - `tab_rieng_sang_id_zalo_khong_bi_dong`: targetInfoChanged T-ZALO → id.zalo.me → 0 closeTarget.
  - autozalo_api `ket_noi_mo_tab_moi_khi_chua_co`: createTarget params = `{"url":"about:blank","background":true}`.
- [ ] Step 2: `cargo test --test autozalo_nen --test autozalo_api` → các test mới FAIL.
- [ ] Step 3: Cài đặt theo Interfaces.
- [ ] Step 4: `cargo test --test autozalo_nen --test autozalo_api --test autozalo_chrome` → PASS.
- [ ] Step 5: Commit `feat(autozalo): tab Zalo chỉ do AutoZalo mở, đệm khung trước ngữ cảnh`.

### Task 3: Tắt AutoZalo đóng tab trước

**Files:**
- Modify: `rust/src/server.rs` (`stop`), `rust/src/desktop/mod.rs` (`khi_tat_may`)
- Test: `rust/tests/autozalo_nen.rs`, `rust/tests/desktop.rs` (`khi_tat_may_*`)

**Interfaces:** Consumes `dong_tab_rieng()`.

- [ ] Step 1: Test `stop_dong_tab_truoc_khi_ngat`: `noi`, `server::stop(&h)` → `Target.closeTarget {"targetId":"T-ZALO"}` có trong
  `da_goi`. Test `dong_tab_rieng_het_gio_2_giay`: ChromeGia `cham` closeTarget 10 s → `dong_tab_rieng()` trả trong < 3 s.
  Test desktop `khi_tat_may` gọi đóng tab Zalo trước "bom" (thứ tự trong vết).
- [ ] Step 2: chạy → FAIL.
- [ ] Step 3: `server::stop`: `h.app.autozalo.dong_tab_rieng()` trước `dong_ket_noi()`. `khi_tat_may`: `nuot(|| self.app.autozalo.dong_tab_rieng())` đầu hàm.
- [ ] Step 4: `cargo test --test autozalo_nen --test desktop` → PASS.
- [ ] Step 5: Commit `feat(autozalo): tắt app thì đóng tab Zalo trước`.

### Task 4: Gỡ bù tin lỡ (Rust)

**Files:**
- Delete: `rust/src/autozalo/bu_tin.rs`, `rust/tests/autozalo_bu_tin.rs`
- Modify: `rust/src/autozalo/{mod.rs,nen.rs,nghe.rs,kho.rs,api.rs,danh_muc.json}`, `rust/tests/{autozalo_nghe.rs,autozalo_kho.rs,autozalo_nen.rs,autozalo_api.rs,autozalo_danh_muc.rs,autozalo_p5_quan_sat.rs}`

**Interfaces:**
- Produces: `kho::ghi_lo(conn, ds, bay_gio_ms)` (bỏ tham số mốc); `CaiDat` không còn `bu_bat`; `cai_dat_json` không còn `"bu"`;
  `trang_thai_json` không còn `"bu"`; `dong_khay` không có hậu tố bù; ghi cài đặt `bu.bat` → lỗi như khoá lạ;
  `nghe.rs`: bỏ `bu`, `moc`, `dat_bu`, `lay_moc`, `ghi_moc`, `hang_doi_truc_tiep`; 510/511/610/611 luôn tách từng sự kiện
  với `danh_dau_tin_cu` (`du_lieu.tin_cu = true`, `TIEN_TO_TIN_CU = "Tin cũ: "`), không còn `old_messages`/`old_reactions`.
  `danh_muc.json` mô tả `requestOldMessages`/`requestOldReactions` → "Tin cũ: …"; `rust_cua("listen")` = `[nghe.rs, kenh_ws.rs]`.
  `autozalo_p5_quan_sat.rs`: bỏ cổng `p5_quan_sat_moc`, `p5_bu_thu_510` cùng helper `day_so`, `moc_510_da_luu`, `tom_tat_510` và test của chúng.

- [ ] Step 1: Sửa test trước: autozalo_nghe — câu trả lời 510 của Zalo Web (không phải lệnh AutoZalo) → các sự kiện `message`
  có `tin_cu: true`, tóm tắt bắt đầu `"Tin cũ: "`; 610 → `reaction` tương tự; không còn test mốc. autozalo_kho — `ghi_lo` 3 tham số,
  cài đặt có `bu.bat` cũ vẫn đọc được (bỏ qua). autozalo_api — `autozalo_cai_dat` không có khoá `bu`; ghi `bu.bat` → lỗi. autozalo_nen —
  xoá `moc_ghi_cung_lo`, `luu_su_kien_tat_khong_ghi_moc`; `dong_khay` "AutoZalo: đang nghe".
- [ ] Step 2: `cargo test --test autozalo_nghe --test autozalo_kho --test autozalo_api` → FAIL.
- [ ] Step 3: Gỡ mã theo Interfaces; `git rm` hai file.
- [ ] Step 4: `cargo test` (toàn bộ) → PASS; `cargo clippy --all-targets` không cảnh báo mới.
- [ ] Step 5: Commit `refactor(autozalo): gỡ bù tin lỡ`.

### Task 5: Gỡ bù ở giao diện

**Files:**
- Modify: `frontend-autozalo/src/components/{CaiDat.tsx,ThanhTrangThai.tsx}`, `frontend-autozalo/src/services/types.ts`,
  `frontend-autozalo/src/test/{giaApi.ts,trangThai.test.tsx,capNhat.test.tsx,ham.test.tsx,dongBo.test.tsx,chuyen-app.test.tsx}`
- Delete: `frontend-autozalo/src/test/caiDatBu.test.tsx`
- Build: `web-autozalo/` (`npm run build`)

- [ ] Step 1: Test trangThai: không còn tooltip bù; CaiDat: không có mục "Bù tin lỡ". `npm test` → FAIL.
- [ ] Step 2: Gỡ mục "Bù tin lỡ" trong CaiDat, `bu` khỏi types và `moTaBu`; sửa giả lập.
- [ ] Step 3: `npm test` → PASS; `npm run build`; `cargo test --test giao_dien` → PASS.
- [ ] Step 4: Commit `refactor(autozalo-ui): gỡ bù tin lỡ` (thêm file build theo `git status`, chỉ thư mục `web-autozalo`).

### Task 6: Tài liệu

**Files:** `README.md`, `docs/autozalo-p5-tien-do.md`, `docs/superpowers/specs/2026-12-04-autozalo-design.md` (ghi chú đổi hướng),
trên máy: `outputs/autozalo-p5-nghiem-thu.md`, `docs/autozalo-p5-lenh-cmd.md`, `docs/autozalo-p5-viec-can-lam.md`.
*(15/12/2026: `docs/autozalo-p5-tien-do.md` đã gộp vào plan P5; phiếu nghiệm thu và hai file hướng dẫn trên máy đã bỏ sau
nghiệm thu — kết quả ở mục "Kết quả nghiệm thu" của plan P5.)*

- [ ] Step 1: Bỏ mô tả bù/cổng mốc; thêm luật gắn tab; phiếu nghiệm thu: mục 2.4/2.5/4.x ghi "Bỏ — đổi hướng 2026-12-15",
  thêm mục nghiệm thu gắn tab (khởi động tự mở tab, đóng tab → ngắt không mở lại, Kết nối đóng tab lạ, Thoát hẳn đóng tab,
  tin nhắn lúc app tắt được nhận khi mở lại).
- [ ] Step 2: `grep -rni "bù tin\|bu_tin\|bu\.bat" README.md docs rust/src frontend-autozalo/src` chỉ còn ghi chú lịch sử.
- [ ] Step 3: Commit `docs(autozalo): gắn tab, bỏ bù tin lỡ`.

### Task 7: Kiểm toàn bộ và đưa về máy

- [ ] `cargo test` toàn bộ, `npm test` → PASS; so với baseline (`/tmp/baseline.log`).
- [ ] Bundle → máy theo quy trình cũ (file xoá chuyển vào `to_delete/p6-xoa/`, lock vào `to_delete/git-lock/`).

---

## Kết quả nghiệm thu

Ghi chung ở mục "Kết quả nghiệm thu" của plan `2026-12-11-autozalo-p5.md` (phần "Gắn tab Zalo"): đạt các mục còn hiệu lực,
kèm hai bản sửa sau nghiệm thu `4f9d177` (Zalo chạy trên tab mở sẵn khi Kết nối vừa mở Chrome) và `0beb278` (trạng thái
"đang kết nối Zalo Web" / "cần kích hoạt"); 8.6, 8.7 bỏ ngày 15/12/2026.
