# AutoZalo R11 — bỏ khoá cứng nhóm Gửi tin/file — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nhóm Gửi tin/file thành nhóm khoá thường (mặc định khoá, người dùng tự mở trong Cài đặt), kèm hai sửa để nhóm này dùng thật được: hạn chờ cho lời gọi có tệp và báo rõ phần đã gửi.

**Architecture:** Bỏ hằng số `KHOA_CUNG_GUI` và mọi nhánh riêng cho `NhomKhoa::Gui` ở backend (`khoa.rs`, `api.rs`) và giao diện (`CaiDat`, `ChiTietHam`, `FormThamSo`). Route `autozalo_goi` tính hạn chờ theo số tệp trong tham số. `LoiGoi` thêm biến thể cho lỗi xảy ra sau khi đã gửi một phần; route nối phần đã gửi vào thông báo.

**Tech Stack:** Rust 1.97 (edition 2024), axum; React + Vite + Vitest (`frontend-autozalo/`, build ra `web-autozalo/`). Bộ đối chiếu zca-js không đổi.

**Spec:** `docs/superpowers/specs/2026-12-04-autozalo-design.md` (R11, commit `ec1c71e`). Nhánh `autozalo-mo-khoa-gui` cắt từ `main` = `983cf4e`.

## Global Constraints

- Khoá chặn ở backend, trước khi chạm Chrome; hàm đang khoá không tạo lệnh CDP nào.
- Mặc định mọi nhóm ghi khoá; mở và khoá lại do người dùng tự làm trong Cài đặt, gõ đúng tên nhóm (`NhomKhoa::nhan`; nhóm này là "Gửi tin/file").
- Phá huỷ vẫn gõ tên hàm cho từng lần gọi.
- Giới hạn tần suất giữ nguyên: 1 lời gọi/giây, dồn tối đa 3; tra số điện thoại ≤ 10/giờ.
- Hạn chờ route 30 s; lời gọi có tệp 30 s cộng 60 s mỗi tệp. Huỷ hay hết giờ thì lời gọi dừng ở bước đang chạy (đã có từ `983cf4e`).
- Không thêm thư viện (đã có `unicode-normalization`). Thông báo tiếng Việt. Commit kèm hai dòng trailer của phiên.
- Thực thi trực tiếp trong phiên, không dùng agent (người dùng, 10/12/2026); review cuối là tự review.

## Review Focus

1. Gõ tên nhóm bằng bộ gõ tiếng Việt kiểu tổ hợp (NFD) → vẫn mở được; giao diện và backend so theo NFC. Test `mo_khoa_chap_nhan_ten_nhom_nfd` (Task 1), `mo_khoa_go_ten_to_hop` (Task 3).
2. Khoá lại nhóm Gửi tin sau khi đã mở và chạy → lời gọi kế tiếp bị chặn ngay, không thêm lệnh CDP. Test `gui_tin_mo_roi_khoa_lai` (Task 1).
3. Tải tệp lâu hơn 30 s (video lớn, mạng chậm, chờ `file_done`) → route chờ đủ 30 s + 60 s mỗi tệp. Test `han_cho_tinh_theo_so_tep` (Task 2).
4. `sendMessage` gửi tin chữ trước rồi phần tệp hỏng → thông báo có "tin chữ đã gửi" kèm msgId, để không gửi lại cả tin. Test `tin_chu_da_gui_thi_bao_ro` (Task 2).
5. Mở nhóm Gửi tin rồi chạy hàm qua route → chạy đúng như fixture zca-js (trước giờ chỉ thử qua `goi_ham`, chưa qua route khi nhóm mở). Test `gui_tin_mo_khoa_thi_chay_duoc` (Task 1).

---

### Task 1: Bỏ khoá cứng ở backend

**Files:**
- Modify: `rust/src/autozalo/khoa.rs` (bỏ `KHOA_CUNG_GUI` và 2 nhánh `NhomKhoa::Gui if KHOA_CUNG_GUI`; so tên nhóm theo NFC)
- Modify: `rust/src/autozalo/api.rs` `cai_dat_json` (bỏ `mo_duoc`; `mo_khoa.<ma>` = `cd.mo_khoa.contains(&n)`)
- Modify: chú thích "khoá cứng" trong `rust/src/autozalo/ham/{mod,tin_nhan,kinh_doanh,sticker}.rs` → "nhóm Gửi tin"
- Test: `rust/tests/autozalo_khoa.rs`, `rust/tests/autozalo_api.rs` (test danh mục, quanh dòng 321), `rust/tests/autozalo_ham_ghi_tin_nhan.rs` (`gui_tin_khoa_cung`), `rust/tests/autozalo_ham_gui_tin.rs` (`gui_tin_khoa_cung_3_ham`)

**Interfaces:**
- Produces: `mo_khoa_nhom(cd, NhomKhoa::Gui, "Gửi tin/file") == Ok(())`; `autozalo_cai_dat_get/set` trả `nhom_khoa: [{ma, nhan}]` (không còn `mo_duoc`) cho Task 3.

- [ ] **Step 1: Viết test**
  - `autozalo_khoa.rs`: thay `gui_khong_mo_duoc_ke_ca_khi_cai_dat_co_gui` bằng `gui_mo_duoc_nhu_nhom_khac`: mặc định `kiem_khoa(ham("sendMessage"), &cd, None) == Err(LoiKhoa::DangKhoa(NhomKhoa::Gui))`; `mo_khoa_nhom(Gui, "gui tin")` là `Err`; `mo_khoa_nhom(Gui, " Gửi tin/file ") == Ok(())` rồi `kiem_khoa(...) == Ok(())`; `khoa_lai_nhom(Gui)` rồi lại `Err(DangKhoa(Gui))`. Bỏ `KHOA_CUNG_GUI` khỏi `use`.
  - `autozalo_khoa.rs` `mo_khoa_chap_nhan_ten_nhom_nfd`: `mo_khoa_nhom(Rieng, &"Ghi riêng tư".nfd().collect::<String>()) == Ok(())`; tương tự `Gui` với "Gửi tin/file".
  - `autozalo_api.rs` test danh mục: thay khẳng định "Khoá cứng trong bản này" bằng: mở `mo_khoa.gui` với "Gửi tin/file" → 200, `kq["mo_khoa"]["gui"] == true`, `kq["nhom_khoa"][0].get("mo_duoc") == None`; danh mục sau đó `khoa == 89`, `chay == 79`; bước mở `rieng` tiếp theo đổi mong đợi thành `khoa == 72`.
  - `autozalo_ham_ghi_tin_nhan.rs`: đổi `gui_tin_khoa_cung` thành `gui_tin_khoa_mac_dinh_mo_duoc`: mặc định 6 hàm vẫn "Đang khoá", 0 lệnh CDP (giữ đoạn cũ); mở với "Gửi tin/file" → 200.
  - `autozalo_ham_gui_tin.rs`: đổi `gui_tin_khoa_cung_3_ham` thành hai test:
    - `gui_tin_mo_khoa_thi_chay_duoc`: app như test cũ; mở nhóm; lấy ca `sendMessage` chỉ có chữ (1 yêu cầu `sms`); `dat_cho_test(chrome_cho_ca(&ca), tab(), ngu_canh_cua_ca(&ca, &ngu_canh()))`; gọi `autozalo_goi` → `ok == true`, `ket_qua` bằng kết quả mong đợi của ca (qua `so_lon_thanh_chuoi` như route), `cac_fetch().len() == 1`.
    - `gui_tin_mo_roi_khoa_lai`: tiếp theo ca trên, `mo_khoa.gui = false` → gọi lại → lỗi bắt đầu "Đang khoá", số lệnh CDP không tăng.

- [ ] **Step 2: Chạy, thấy hỏng**

Run: `cd rust && cargo test --test autozalo_khoa --test autozalo_api --test autozalo_ham_ghi_tin_nhan --test autozalo_ham_gui_tin`
Expected: FAIL (`KHOA_CUNG_GUI` vẫn chặn, NFD bị từ chối, còn `mo_duoc`).

- [ ] **Step 3: Sửa** `khoa.rs` (bỏ hằng số, hai nhánh; so `chuoi_xac_nhan.trim()` và `nhom.nhan()` sau `nfc()`; sửa chú thích đầu file), `api.rs::cai_dat_json`, các chú thích trong `ham/*.rs`.

- [ ] **Step 4: Chạy, thấy đạt**

Run: lệnh ở Step 2, rồi `cargo test --test autozalo_ham_danh_sach --test autozalo_ham_tai_len`
Expected: PASS (`danh_muc_sau_p3` vẫn 70/0/98/3 vì mặc định khoá).

- [ ] **Step 5: Commit** `feat(autozalo): bỏ khoá cứng nhóm Gửi tin/file (R11)`

### Task 2: Hạn chờ theo số tệp; báo rõ phần đã gửi

**Files:**
- Modify: `rust/src/autozalo/ham/mod.rs` (`LoiGoi`), `rust/src/autozalo/ham/tin_nhan.rs` (`send_message`, nhánh gửi tin chữ trước), `rust/src/autozalo/api.rs` (route `goi`)
- Test: `rust/tests/autozalo_api.rs`, `rust/tests/autozalo_ham_gui_tin.rs`

**Interfaces:**
- Produces: `#[doc(hidden)] pub fn han_cho_goi(tham_so: &Value) -> Duration` trong `autozalo::api`: 30 s cộng 60 s cho mỗi đối tượng tệp (có chuỗi `ten`, `mime`, `base64`) tìm sâu trong `tham_so`.
- Produces: `LoiGoi::DaGuiMotPhan { da_gui: String, loi: Box<LoiGoi> }`: lỗi xảy ra sau khi đã gửi một phần. Route trả thông báo và `ma_loi` của `loi` (gồm cả ghi chú "chưa rõ" nếu có), nối thêm `" — {da_gui}"`.

- [ ] **Step 1: Viết test**
  - `autozalo_api.rs` `han_cho_tinh_theo_so_tep`: với `tep = {"ten":"a.txt","mime":"text/plain","base64":"YQ=="}`: `han_cho_goi({"groupId":"1"}) == 30 s`; `{"sources": tep, "threadId":"1"} == 90 s`; `{"message":{"msg":"x","attachments":[tep, tep]},"threadId":"1"} == 150 s`.
  - `autozalo_ham_gui_tin.rs` `tin_chu_da_gui_thi_bao_ro`: ca `sendMessage` có chữ và tệp `.txt` (`sms` → `asyncfile/upload` → `asyncfile/msg`); `Target.getTargetInfo` lỗi từ lần thứ 2 (như `mat_tab_giua_chung_dung_ngay`) → `Err(LoiGoi::DaGuiMotPhan { da_gui, loi })`, `da_gui` chứa "tin chữ đã gửi" và msgId của phản hồi `sms` trong fixture, `*loi` là `LoiGoi::Zalo(LoiZalo::Tab(_))`, `cac_fetch().len() == 1`.
  - `autozalo_api.rs` `mot_phan_noi_vao_thong_bao_route`: mở nhóm Gửi tin, chạy ca trên qua route → `error` chứa "tin chữ đã gửi (msgId", nhật ký có dòng `loi`.

- [ ] **Step 2: Chạy, thấy hỏng**

Run: `cd rust && cargo test --test autozalo_api --test autozalo_ham_gui_tin`
Expected: FAIL (chưa có `han_cho_goi`, `DaGuiMotPhan`).

- [ ] **Step 3: Sửa**
  - `ham/mod.rs`: thêm biến thể `DaGuiMotPhan`.
  - `tin_nhan.rs::send_message`: trong nhánh đã gửi tin chữ trước, lỗi của phần tệp thành `DaGuiMotPhan { da_gui: "tin chữ đã gửi (msgId <msgId>), phần tệp chưa gửi", loi }`, msgId lấy từ phản hồi tin chữ (`chuoi_kieu_js`).
  - `api.rs`: route dùng `han_cho_goi(&tham_so)` cho `recv_timeout` và câu "Hết giờ: N s"; tách phần dựng `(thong_bao, ma_loi)` từ `LoiGoi` thành hàm riêng, gọi đệ quy cho `DaGuiMotPhan`.

- [ ] **Step 4: Chạy, thấy đạt**

Run: lệnh ở Step 2
Expected: PASS.

- [ ] **Step 5: Commit** `fix(autozalo): hạn chờ theo số tệp; sendMessage báo rõ tin chữ đã gửi (R11)`

### Task 3: Giao diện và README

**Files:**
- Modify: `frontend-autozalo/src/services/types.ts` (`NhomKhoaCaiDat = {ma; nhan}`), `components/CaiDat.tsx`, `components/ChiTietHam.tsx`, `components/FormThamSo.tsx`, `styles/app.css` (bỏ `.sw.cung`), `test/giaApi.ts` (bỏ `mo_duoc`)
- Build: `web-autozalo/` (`npm run build`)
- Modify: `README.md` (mục AutoZalo)
- Test: `frontend-autozalo/src/test/trangThai.test.tsx` và test của `FormThamSo`

**Interfaces:**
- Consumes: `nhom_khoa: [{ma, nhan}]` của Task 1.

- [ ] **Step 1: Viết test**
  - Thay `gui_khong_bat_duoc` bằng `gui_mo_bang_ten_nhom`: switch "Gửi tin/file" bật được, chưa chọn, nhãn "đang khoá"; bấm → ô gõ; gõ "Gửi tin/file" → bấm "Mở khoá" → body `{khoa:'mo_khoa.gui',gia_tri:true,xac_nhan:'Gửi tin/file'}`. Giữ khẳng định switch "Đọc" chọn sẵn và tắt, tổng 8 switch.
  - `mo_khoa_go_ten_to_hop`: gõ `'Ghi riêng tư'.normalize('NFD')` → nút "Mở khoá" bật; body `xac_nhan === 'Ghi riêng tư'` (đã chuẩn hoá NFC).
  - `o_tep_bat_cho_nhom_gui`: `FormThamSo` với `khoa='gui'` và tham số `AttachmentSource` → ô tệp không `disabled`, không còn title "khoá cứng".
  - Khung khoá của hàm nhóm Gửi tin ghi "Mở trong Cài đặt → Khoá theo nhóm (gõ tên nhóm để xác nhận)."; hàm chưa port ghi "Chưa port." (không còn "(P3)").

- [ ] **Step 2: Chạy, thấy hỏng**

Run: `cd frontend-autozalo && npm test -- --run`
Expected: FAIL ở 4 test mới hoặc đã sửa.

- [ ] **Step 3: Sửa**
  - `CaiDat.tsx`: bỏ nhánh `mo_duoc` (switch luôn bật; nhãn `đang mở`/`đang khoá`); so `go.trim().normalize('NFC') === n.nhan.normalize('NFC')`; gửi `go.trim().normalize('NFC')`.
  - `ChiTietHam.tsx`: cùng một câu khoá cho mọi nhóm; "Chưa port.".
  - `FormThamSo.tsx`: bỏ nhánh `khoa==='gui'`.
  - `npm run build`.
  - `README.md`:
    - bullet "Khoá theo nhóm": Gửi tin/file 9 hàm mở được trong Cài đặt như các nhóm khác (R11, 10/12/2026).
    - bullet "Ô chọn tệp": bỏ câu "khoá cứng nên ô tệp tắt"; thêm hạn chờ 30 s + 60 s mỗi tệp và câu báo "tin chữ đã gửi".

- [ ] **Step 4: Chạy, thấy đạt**

Run: `cd frontend-autozalo && npm test -- --run`, rồi `cd ../rust && cargo test --test autozalo_api mau_danh_muc`
Expected: PASS; `git status` có `web-autozalo/` đã build lại.

- [ ] **Step 5: Commit** `feat(autozalo): giao diện mở được nhóm Gửi tin/file; README (R11)`

### Task 4: Cổng R11

**Files:**
- Create (ngoài git): `outputs/autozalo-r11.bundle`, `outputs/autozalo-r11-nghiem-thu.md`

- [ ] **Step 1: Kiểm toàn bộ**

Run:
- `cd rust && cargo test`
- `cargo test --test autozalo_chrome_that -- --ignored --nocapture`
- `npm test -- --run` trong `frontend`, `frontend-flowdeck`, `frontend-autozalo`
- `cargo tree --target all -e normal | grep -iE "rustls|openssl|native-tls|boring"`

Expected: cargo test đạt hết; dòng `chrome thật: 165 hàm, 342 ca`; ba frontend đạt; lệnh `grep` không in gì.

- [ ] **Step 2: Tự review** `983cf4e..HEAD` theo `requesting-code-review/code-reviewer.md` (không dùng agent). Sửa Critical/Important theo TDD; ghi Minor vào ledger.

- [ ] **Step 3: Giao**
  - `git bundle create outputs/autozalo-r11.bundle main..autozalo-mo-khoa-gui` (`main` = `983cf4e`).
  - `outputs/autozalo-r11-nghiem-thu.md` gồm:
    - nhập nhánh (`git fetch` bundle vào nhánh `autozalo-mo-khoa-gui`, `git checkout`), `cargo test`, bộ thử Chrome thật, `build.bat`;
    - người dùng tự mở 6 nhóm trong Cài đặt;
    - chạy thật có kiểm soát trên "Cloud của tôi" (threadId = UID) hoặc nhóm thử chỉ có người dùng và tài khoản phụ: `sendMessage` chữ; `sendMessage` kèm tệp `.txt` nhỏ (lần đầu thử `file_done` thật); `sendSticker`; `addReaction` lên tin vừa gửi; `undo` tin vừa gửi (Phá huỷ, gõ tên hàm); `setMute` rồi bỏ trên nhóm thử; `keepAlive`; `custom` GET một endpoint đọc;
    - khoá lại nhóm không dùng; đạt thì merge fast-forward vào `main`.

Expected: hai tệp nằm trong `productplanner\outputs\` trên máy người dùng.

---

## Kết quả nghiệm thu

*Tóm tắt 15/12/2026 từ `outputs/autozalo-r11-nghiem-thu.md` (bản gốc đã bỏ).* **Đạt; merge fast-forward `main` = `1dc1673`
(10/12/2026), đã push.**

- Nhóm Gửi tin/file mở được trong Cài đặt như các nhóm khác (gõ đúng tên); mở đủ 6 nhóm thì bộ lọc Đang khoá còn 0 hàm.
- Chạy thật có kiểm soát, người dùng xác nhận 11/12 đủ 9 hàm: `sendMessage` (chữ, và kèm tệp — lần đầu thử `file_done`
  thật), `uploadAttachment`, `sendSticker`, `addReaction`, `undo`, `setMute` (tắt rồi bật thông báo), `keepAlive`, `custom`
  (`/api/social/profile/me-v2`). Không báo lỗi.
- Khoá lại: cả 6 nhóm ghi khoá (`mo_khoa.gui = false`, 98 hàm khoá).
- Test Windows (lần chạy P4 trên `bc6fad1`, chứa toàn bộ R11): chỉ hỏng 2 test `bom_that`; Chrome thật 165 hàm, 342 ca.
