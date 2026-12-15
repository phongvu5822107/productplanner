# AutoZalo P5 — tiến độ (cập nhật 12/12/2026 chiều: xong code Task 12–17, chờ cổng và nghiệm thu)

> **Đổi hướng 15/12/2026:** cổng 2.5 (`bu_thu_510.json`) cho thấy hàng đợi 510 bỏ (`evict`) tin 1-1 đã giao cho tab đang
> mở, nên bù theo mốc không bù được trường hợp app tắt mà tab vẫn mở (mục 4.4 trượt). Phần bù tin lỡ (Task 7–9: mốc,
> công tắc, `bu_tin.rs`) và các cổng `p5_quan_sat_moc`, `p5_bu_thu_510` đã gỡ; thay bằng gắn tab Zalo với AutoZalo:
> spec `docs/superpowers/specs/2026-12-15-autozalo-gan-tab-design.md`, plan `docs/superpowers/plans/2026-12-15-autozalo-gan-tab.md`.
> Các mục về bù bên dưới là lịch sử.

- Spec: `docs/superpowers/specs/2026-12-04-autozalo-design.md` (mục P5).
- Plan: `docs/superpowers/plans/2026-12-11-autozalo-p5.md` (17 task + 5b).
- Cách làm: code thẳng trên `main`. Task 1–11: subagent viết code, Claude (controller) review và debug. Task 12–17 (phiên
  12/12 chiều): Claude làm trực tiếp theo TDD, review cuối do chính Claude tự làm (không có reviewer riêng).
- Test toàn bộ tại `e99934b` (cloud): `cargo test --no-fail-fast` → 1409 passed, 0 failed, 7 ignored (các test cổng chạy tay).
- Test toàn bộ sau Task 17 (cloud, Linux): `cargo test --no-fail-fast` → 1441 passed, 0 failed, 8 ignored;
  `cargo test --test autozalo_chrome_that -- --ignored` → 4/4 (Chrome headless thật, có thử gửi khung lên WebSocket);
  `npm test` của `frontend-autozalo` 54/54 (build `web-autozalo/` mới), `frontend` 509/509, `frontend-flowdeck` 46/46.
  `kiem-windows.sh` không chạy được ở cloud (không tải được rust-std cho Windows): bản Windows kiểm bằng `build.bat` lúc
  nghiệm thu.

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
| 12 | Phiên đồng bộ 590/591/592 | Xong (làm lại từ đầu, không có bản lưu) | 3b13458 |
| 13 | `syncMessages` — hội thoại, tin, đổi id | Xong | db38c01, 8ae9d66 |
| 14 | Route đồng bộ — lưu DB, xem lại | Xong | b416b4b, 312c8e2 |
| 15 | Giao diện | Xong | 479a862 |
| 16 | Chrome thật với Zalo giả có WebSocket | Xong | cf8019e |
| 17 | Hoàn thiện và nghiệm thu | Code, README, danh mục, tự review xong; **chờ nghiệm thu trên máy có Chrome Automating** | 65135db, 832f139 |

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

## Phiên 12/12 chiều (Task 12–17)

- Commit `b9ccf2f` (12:24) đưa 5 khối dấu xung đột vào spec: đã bỏ, giữ bản "Updated upstream" (`2844d22`).
- Task 12 làm lại từ đầu (bản lưu `task-12-wip.patch` không có trên máy).
- `syncMessages(options)`: tuỳ chọn nằm trong tham số `options` như `createPoll`… (giao diện dựng tham số theo chữ ký).
- Review cuối (tự review, không có reviewer riêng) tìm và sửa 2 lỗi của phần bù (Task 9): tắt công tắc Tự bù tin lỡ giữa
  một lần bù thì lần đó vẫn gửi tiếp (trái mục "Coi là hỏng" của spec), và Zalo trả `more = 1` mà mốc đứng yên thì xin
  lại cùng trang tới 20 lần. Sửa ở `65135db`, có test.
- Sổ chi tiết (các quyết định từng task): `.superpowers/sdd/2026-12-11-autozalo-p5/progress.md` trên máy cloud (không vào
  git); các quyết định chính chép ở mục dưới.

## Quyết định trong lúc làm

1. Việc xoá `nguon_rust["src/apis/syncMessages.ts"]`, sinh lại danh mục và sửa `moi_ham_co_module_rust` (`syncMessages` → `["autozalo/ham/dong_bo.rs"]`) dời từ Task 17 sang Task 13 (Task 13 làm hàm này thành đã port nên test phải xanh ở cuối Task 13).
2. Test `cho_luot_doi_luot` dùng giới hạn mặc định (1 lời gọi/giây, dồn 3).
3. Làm tiếp bằng giá trị mặc định của zca-js trong lúc chờ cổng; cổng lệch thì sửa hằng và test.
4. Thêm `TrangThaiAutoZalo::dam_bao_gioi_han(&CaiDat)`: luồng bù dựng bộ giới hạn từ cài đặt trong DB thay vì mặc định.
5. Khoá giải mã (`cipher_key`) tới lúc công tắc "Tự bù tin lỡ" hoặc "Lưu sự kiện" đang tắt → không để dành lần bù cho sau.
6. CSP của chat.zalo.me có thể chặn WebAssembly trong isolated world → thêm cổng `p5_nap_libzproto`; không tự bật bypass CSP.
7. Id lần đồng bộ trong tab cố định (`autozalo-dong-bo`): lời gọi bị huỷ không gọi được `dongLan` qua kênh đã dừng, khoá
   nằm lại trong isolated world tới lần đồng bộ sau (`moLan` cùng id xoá lần cũ) hoặc tới khi tab tải lại.
8. 591 gửi trước khi tab tải và giải lô (đúng thứ tự `finally` của zca-js): tải lại tab lúc giải lô vẫn báo
   "Tab Zalo tải lại giữa lúc đồng bộ, chạy lại", 591 lý do 1.
9. "Đang đồng bộ" giữ tới khi luồng chạy hàm xong hẳn (lần bị huỷ còn gửi 591), không chỉ tới khi route trả.
10. Chữ tiến trình cho trạng thái điện thoại 1/2/4/5 do Claude đặt (plan chỉ chốt 3 và 6–10).
11. `from` mặc định tính độ lệch giờ máy lúc gọi (VN không đổi giờ mùa hè nên không lệch).
12. Dữ liệu đồng bộ: `thread_type` lưu `user`/`group` như bảng sự kiện; `msg_type`, `status` nằm trong cột TEXT có sẵn
    của schema v2 (Task 8) nên đọc bằng `CAST`, không đổi schema.

## Điểm nhỏ để lại (đã xét ở review cuối, chưa sửa)

- Bày tỏ bù thiếu `content` → ghi `content: null`.
- Ghi một lô lỗi thì mất cả sự kiện lẫn mốc của lô đó.
- (Đã sửa ở `65135db`: lật trang bù khi `lastActionId` đứng yên; tắt công tắc giữa một lần bù.)
- `syncMessages` nạp libzproto (tải script worker và wasm trong tab) trước khi biết Nhận tin chưa có khoá; lỗi vẫn báo
  đúng "Chưa có khoá giải mã sự kiện Zalo: bấm Bắt đầu nhận tin".
- Vài chỗ `if` lồng nhau clippy gợi ý gộp (kiểu chung của project).
- libzproto: như zca-js, chỉ hỗ trợ glue wasm-bindgen dạng heap, không gọi `__wbindgen_start`.
- Đọc HTML dự phòng kéo cả HTML trang (có nội dung chat) về Rust chỉ để tìm tên worker — nên khớp ngay trong tab, trả về mỗi tên.
- Task 4: thông báo "chờ quá 0 s" khi hạn dưới 1 s (chỉ gặp trong test); `tat()` để lệnh đang chờ hết giờ thay vì báo ngay.

## Tiếp tục lần sau

1. Đưa `main` mới (tới `832f139` và commit tiến độ này) về máy có Chrome Automating.
2. Chạy 3 lệnh cổng ở mục trên, xử lý kết quả (kể cả quyết định CSP nếu cần).
3. Nghiệm thu theo phiếu `outputs\autozalo-p5-nghiem-thu.md` (git-ignored); Claude đọc kết quả, sửa trên `main`, lặp tới khi
   đạt hết.
4. Oracle Node cần zca-js @7d514b9 đã build: `./dung_zca.sh /tmp/zca && npm ci`, rồi
   `ZCA_DIST=/tmp/zca/dist node sinh_p5.mjs <khung_gui|proto|phien|tron>` trong `rust/cong-cu/autozalo/oracle/`.
