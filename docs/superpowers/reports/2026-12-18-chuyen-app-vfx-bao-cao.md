# Báo cáo: hiệu ứng chuyển app (18/12/2026)

- Nhánh: **`chuyen-app-vfx`** (tách từ `main` @ `6f68f6f`), 14 commit, chưa merge vào `main`.
- Spec: `docs/superpowers/specs/2026-12-18-chuyen-app-vfx-design.md` · Plan: `docs/superpowers/plans/2026-12-18-chuyen-app-vfx.md`
- Test tự động (lần chạy cuối): dùng chung **97**, Product Planner **535**, FlowDeck **50**, AutoZalo **104**,
  Rust `cargo test` **1.463** — tất cả qua; `tsc` sạch ở cả bốn dự án. Ba giao diện đã build vào `web*/`.
- **Chưa làm:** nghiệm thu tay trên Windows (WebView2) và build `ProductPlanner.exe`. Không có review của agent riêng
  (theo yêu cầu).

## 1. Kết quả từng task

| # | Task | Commit | Kết quả |
|---|---|---|---|
| 1 | Dự án dùng chung `frontend-chung/`, nhịp cảnh out/in (`nhip.ts`) | `5780c91` | Xong |
| 2 | Điều kiện chạy (≤700px, giảm chuyển động, trang ẩn, `__vfxAn`), bản ghi nối | `7876491` | Xong |
| 3 | Skeleton: đo từ giao diện, mặc định theo mẫu, lưu/đọc, màu theo nền | `6aa01d5` | Xong |
| 4 | Chữ: số chạy từ 0, ngày giờ lăn, mã đảo ký tự; thanh mọc | `1fd10aa` | Xong |
| 5 | Icon nét ba app (PP vẽ lại SVG), thu nét / vẽ nét | `4ce9eb3` | Xong |
| 6 | Lớp phủ, khung nối vẽ trước khi app tải, plugin Vite | `5b5d1a5` | Xong |
| 7 | Cảnh out và `di()` | `e556e9f` | Xong |
| 8 | Cảnh in, `khoiDong`, `sanSang` | `80f5076` | Xong |
| 9 | Product Planner: nối module, icon SVG, nút tròn, vai trò skeleton | `8340a68` | Xong |
| 10 | Product Planner: đánh dấu số, ngày giờ, mã, thanh ở mọi khung | `8457e23` | Xong |
| 11 | FlowDeck: nối module, icon, nút tròn, skeleton, sẵn sàng | `b6f7546` | Xong |
| 12 | AutoZalo: nối module, đánh dấu số và thanh | `ef8b3a3` | Xong |
| 13 | Khởi động ẩn: server báo `__vfxAn` | `9695ae6` | Xong (làm luôn, xem 2.6) |
| 14 | README, build ba giao diện, bảng nghiệm thu | `467400b` | Xong phần tự động; nghiệm thu tay chờ bạn |

## 2. Quyết định khác plan (đáng biết)

1. **Product Planner viết số kiểu en-US** (`1,598 · 88.2`), plan giả định vi-VN. Module chữ nay hiểu cả hai kiểu
   (PP: en, FlowDeck/AutoZalo: vi). Không sửa thì phần lớn số của PP không chạy hoặc chạy sai.
2. **Cỡ icon ở giữa cố định 140,4px** (27px × 5,2) cho cả ba app, để trang cũ và trang mới gặp nhau đúng một cỡ
   (icon góc FD/AZ 28px nên ở giữa ≈ 5,0×).
3. **Icon góc thật ẩn** trong lúc icon bay rời/đáp, để không thấy hai icon.
4. **Chốt chặn 3,5 s** đặt cả ở trang cũ và trong script trước khi tải: bundle lỗi hay trang không đi được thì lớp phủ
   vẫn tự gỡ, app không bị che.
5. **Không dời focus** khi hết cảnh in (giữ như khi không có hiệu ứng).
6. **Khởi động ẩn:** không chạy được WebView2 để kiểm, nên thêm luôn cờ server `__vfxAn` (bật khi `--hidden`, tắt khi
   mở cửa sổ từ khay / mở exe lần nữa).
7. **Tổng quan PP** không có cột dọc: biểu đồ Trạng thái là thanh ngang, đánh dấu thanh mọc ngang.
8. Câu có **nhiều số** trong một đoạn chữ (vd tóm tắt Tồn kho "Miền Bắc … · Miền Nam …") giữ nguyên, không chạy số;
   câu một số chạy cả câu; chuỗi số + ngày (Đặt hàng) lăn từng chữ số. Chữ trên màn và test cũ giữ nguyên.
9. **Vùng tĩnh** (không chạy chữ): bảng nhập, cột STT P&L/Đặt hàng, mặt bên của trống, Sự kiện trực tiếp AutoZalo.
10. **Màu skeleton:** PP dựng từ token (`--ink-0`, `--raise`, khối trong pha `--tx-3`); FlowDeck `--bg/--panel/--panel-2`;
    AutoZalo pha màu chữ vào màu ô và màu lõm (Soft UI tách ô bằng bóng). Chỉnh ở `--vfx-*` nếu thấy chưa rõ.
11. Logo PNG bỏ: `frontend/public/logo.png`, hai `logo-planner.png` của FlowDeck/AutoZalo — bản sao đã để trong
    `productplanner/to_delete/`.

Danh sách đầy đủ (kèm "nếu sai thì sao") nằm ở các dòng `Ruling:` của task trong lịch sử làm việc; chỗ quan trọng đã
tóm ở trên.

## 3. Build và áp vào app trên Windows

Nhánh đã được nạp vào repo trên máy (`git fetch` từ bundle), thư mục làm việc vẫn ở `main`.

1. **Thoát hẳn app:** chuột phải icon khay → *Thoát hẳn*.
2. **Chuyển sang nhánh** (PowerShell trong `productplanner\`):
   ```powershell
   git status                 # phải sạch; nếu có thay đổi thì commit/stash trước
   git switch chuyen-app-vfx
   ```
   Checkout sẽ gỡ `frontend\public\logo.png` và hai `logo-planner.png` (đã có bản sao trong `to_delete\`).
3. **Cài phụ thuộc** (lần đầu, hoặc khi `package-lock.json` đổi):
   ```powershell
   cd frontend-chung;    npm ci; cd ..
   cd frontend;          npm ci; cd ..
   cd frontend-flowdeck; npm ci; cd ..
   cd frontend-autozalo; npm ci; cd ..
   ```
4. **Build giao diện** (không bắt buộc — `web*/` trong nhánh đã build sẵn; chỉ cần khi sửa mã):
   ```powershell
   cd frontend;          npm run build; cd ..
   cd frontend-flowdeck; npm run build; cd ..
   cd frontend-autozalo; npm run build; cd ..
   ```
   Kiểm: `web\index.html` có `<body><script>` ngay đầu thân trang.
5. **Build exe** (bắt buộc — server có cờ `__vfxAn` mới): `.\build.bat` → `ProductPlanner.exe` mới ở gốc.
6. **Chạy thử:** `.\ProductPlanner.exe --debug` (F12 mở DevTools, xem console `pp-vfx …`).
7. **Nghiệm thu tay:** làm 13 mục ở cuối plan (mục "Kết quả nghiệm thu tay"), điền Đạt/Không đạt.
8. **Áp hẳn vào `main`** khi nghiệm thu đạt:
   ```powershell
   git switch main
   git merge --ff-only chuyen-app-vfx
   ```
   Chưa ổn thì quay lại bản cũ: `git switch main` rồi `.\build.bat` (exe cũ) — `main` chưa bị đổi gì.

Tuỳ chọn kiểm lại test trên máy: `cd frontend-chung; npm test`, tương tự ba app; `cd rust; cargo test`.

## 4. Còn lại

- Nghiệm thu tay 13 mục (đặc biệt: không chớp ở chỗ nối, tổng ≤ 3.000 ms, khởi động ẩn, số khớp dữ liệu thật).
- Merge vào `main` sau khi đạt; xoá tay `to_delete\` (bundle, logo, file lock git).
