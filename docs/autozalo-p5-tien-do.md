# AutoZalo P5 — tiến độ (dừng 12/12/2026)

- Spec: `docs/superpowers/specs/2026-12-04-autozalo-design.md` (mục P5).
- Plan: `docs/superpowers/plans/2026-12-11-autozalo-p5.md` (17 task + 5b).
- Cách làm: code thẳng trên `main`; subagent viết code, Claude (controller) review và debug, sửa giao lại subagent.
- Test toàn bộ tại `e99934b` (cloud): `cargo test --no-fail-fast` → 1409 passed, 0 failed, 7 ignored (các test cổng chạy tay).

## Trạng thái các task

| Task | Nội dung | Trạng thái | Commit |
| --- | --- | --- | --- |
| 1 | Quan sát thụ động (cổng A) | Code xong; cổng A chờ chạy trên máy Chrome Automating | fd87c02 |
| 2 | Dựng khung gửi | Xong | 9d9158f |
| 3 | Tìm socket của trang, gửi qua CDP | Xong | fa848aa |
| 4 | Khớp câu trả lời, gửi rồi chờ | Xong | bf3fae8 |
| 5 | Gửi thử một khung thật (cổng B) | Code xong; cổng B chờ chạy | 3150297 |
| 5b | Dự phòng chèn script | Chỉ làm nếu cổng B thấy `queryObjects` không có socket | — |
| 6 | Danh mục 173 hàm, `requestOldMessages`/`requestOldReactions` | Xong | fa6fd71 |
| 7 | Tin bù và mốc trong bộ nghe | Xong | 45a9cdd, 210066c |
| 8 | `autozalo.db` bản 2: chống trùng, mốc, công tắc bù | Xong | 5a55137 |
| 9 | Bù tin lỡ tự động mỗi lần nối lại tab | Xong | 11d75d8, f8485e0 |
| 10 | Giải protobuf và zstd của dữ liệu đồng bộ | Xong | 0c4c876 |
| 11 | libzproto trong tab (khoá riêng không rời tab) | Xong, thêm cổng `p5_nap_libzproto` | 2fcdba5, e99934b |
| 12 | Phiên đồng bộ 590/591/592 | **Dở** — code chưa commit, chưa review (xem dưới) | — |
| 13 | `syncMessages` — hội thoại, tin, đổi id | Chưa làm | — |
| 14 | Route đồng bộ — lưu DB, xem lại | Chưa làm | — |
| 15 | Giao diện | Chưa làm | — |
| 16 | Chrome thật với Zalo giả có WebSocket | Chưa làm | — |
| 17 | Hoàn thiện và nghiệm thu | Chưa làm | — |

## Chờ người dùng: chạy cổng trên máy có Chrome Automating

Sau khi pull `main`, trong thư mục `rust\`:

```
cargo test --test autozalo_p5_quan_sat p5_quan_sat_thu_dong -- --ignored --nocapture
cargo test --test autozalo_p5_quan_sat p5_gui_thu_mot_khung -- --ignored --nocapture
cargo test --test autozalo_p5_quan_sat p5_nap_libzproto -- --ignored --nocapture
```

- Kết quả ghi vào `outputs\autozalo-p5\quan_sat.json`, `gui_thu.json`, `nap.json`; ghi chú thêm tab Zalo có báo lỗi hay hiện tin trùng không.
- `p5_nap_libzproto` chỉ nạp libzproto trong tab và sinh khoá cục bộ: không gửi khung, không chạm điện thoại, không tải lại tab.
- Sau cổng: điền bảng "Kết quả quan sát" trong plan, chỉnh hằng/khung nếu lệch mặc định (commit `fix(autozalo): theo kết quả cổng B (P5)`).
- Nếu `nap.json` báo CSP chặn WebAssembly ("Wasm code generation disallowed…"): cần người dùng quyết định có bật `Page.setBypassCSP` hay không (phải tải lại tab, giảm lớp bảo vệ CSP của tab Zalo). Không bật thì `syncMessages` không chạy được.

## Task 12 đang dở

- Subagent bị ngắt vì hết hạn mức dùng, sau đó bị dừng. Code chưa commit, chưa review, chưa chạy hết bộ test toàn phần; file nguồn trùng bản sao lưu trước bước thử đột biến (không còn đột biến sót).
- Bản lưu: `outputs\autozalo-p5\task-12-wip.patch` (thư mục `outputs\` không vào git), áp lên `main` hiện tại bằng `git apply`.
- Gồm: `rust/src/autozalo/ham/dong_bo.rs` (mới), `nen.rs`, `ham/mod.rs`, `cong-cu/autozalo/oracle/sinh_p5.mjs` (phần `phien`), `tests/autozalo_dong_bo.rs` (mới), `tests/autozalo_nen.rs`, `tests/common/nghe_ws_gia.rs`, fixture `tests/fixtures/autozalo/p5/phien.json` (mới).
- Lần sau: làm lại Task 12 theo plan, hoặc lấy bản lưu làm điểm xuất phát rồi review kỹ trước khi commit.

## Quyết định trong lúc làm

1. Việc xoá `nguon_rust["src/apis/syncMessages.ts"]`, sinh lại danh mục và sửa `moi_ham_co_module_rust` (`syncMessages` → `["autozalo/ham/dong_bo.rs"]`) dời từ Task 17 sang Task 13 (Task 13 làm hàm này thành đã port nên test phải xanh ở cuối Task 13).
2. Test `cho_luot_doi_luot` dùng giới hạn mặc định (1 lời gọi/giây, dồn 3).
3. Làm tiếp bằng giá trị mặc định của zca-js trong lúc chờ cổng; cổng lệch thì sửa hằng và test.
4. Thêm `TrangThaiAutoZalo::dam_bao_gioi_han(&CaiDat)`: luồng bù dựng bộ giới hạn từ cài đặt trong DB thay vì mặc định.
5. Khoá giải mã (`cipher_key`) tới lúc công tắc "Tự bù tin lỡ" hoặc "Lưu sự kiện" đang tắt → không để dành lần bù cho sau.
6. CSP của chat.zalo.me có thể chặn WebAssembly trong isolated world → thêm cổng `p5_nap_libzproto`; không tự bật bypass CSP.

## Điểm nhỏ để xét ở review cuối

- Bày tỏ bù thiếu `content` → ghi `content: null`.
- Ghi một lô lỗi thì mất cả sự kiện lẫn mốc của lô đó.
- Lật trang bù không chặn `lastActionId` đứng yên (tối đa 20 khung lặp lại).
- Luồng `autozalo-bu` không xem cờ dừng; tắt công tắc giữa một lần bù thì lần đó vẫn chạy hết.
- libzproto: như zca-js, chỉ hỗ trợ glue wasm-bindgen dạng heap, không gọi `__wbindgen_start`.
- Đọc HTML dự phòng kéo cả HTML trang (có nội dung chat) về Rust chỉ để tìm tên worker — nên khớp ngay trong tab, trả về mỗi tên.
- Task 4: thông báo "chờ quá 0 s" khi hạn dưới 1 s (chỉ gặp trong test); `tat()` để lệnh đang chờ hết giờ thay vì báo ngay.

## Tiếp tục lần sau

1. Pull `main`, chạy 3 lệnh cổng, xử lý kết quả (kể cả quyết định CSP nếu cần).
2. Làm Task 12 → 17 theo plan (quyết định 1 thuộc Task 13).
3. Review toàn bộ phần P5, rồi nghiệm thu Task 17 trên máy có Chrome Automating.
4. Oracle Node cần zca-js @7d514b9 đã build: `ZCA_DIST=<thư mục dist> node sinh_p5.mjs <phần>` trong `rust/cong-cu/autozalo/oracle/`.
