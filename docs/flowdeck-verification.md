# Kiểm chứng FlowDeck — 17/11/2026

Phần triển khai P4 đã có trong working tree trên nhánh `flow-p1`: sáu node `pp_*`,
node Claude, bốn trigger sự kiện, workflow Clone định kỳ và hướng dẫn vận hành.
Đây là kết quả kiểm trước khi cắt chuyển; cắt chuyển (Task 23) đã hoàn tất ngày 18/11/2026,
xem [flowdeck-cutover.md](flowdeck-cutover.md).

> **Cập nhật 23/11/2026:** workflow Clone định kỳ, lịch Clone 8h–16h và node `pp_clone` đã gỡ;
> clone chỉ chạy khi bấm nút trong app (xem mục *Clone dữ liệu* trong [README](../README.md)).
> Phần dưới giữ nguyên như lúc kiểm ngày 17/11.

## Thay đổi đã kiểm chứng

- Sáu node nghiệp vụ dùng route Product Planner hiện có; kết quả đưa vào `{{prev}}`.
  BOM và Đặt hàng đã tạo được file thật trên dữ liệu kiểm thử.
- Claude hỗ trợ cấu hình quyền, gỡ biến API key theo lựa chọn, stream output và dừng
  tiến trình. Test dùng tiến trình giả, chưa thay cho nghiệm thu Claude đã đăng nhập.
- Trigger clone phát sau khi nhả khóa DB; workflow chạy do sự kiện không tự phát lặp.
  Việc đến hạn được kiểm một lần mỗi ngày sau 08:00.
- Clone định kỳ chạy ở 08/10/12/14/16 giờ, chỉ thông báo khi lỗi hoặc cần xem lại.
  Xóa workflow mặc định không làm nó xuất hiện lại khi mở app.
- Thông báo Windows dùng icon khay hiện có, trả về ngay; không giữ worker chờ đóng
  MessageBox. Bản server không có khay ghi stderr.
- Hủy BOM truyền `run_id`; kiểm id và bật cờ hủy dưới cùng khóa, tránh hủy nhầm một
  lần bốc mới vừa được người dùng khởi động. Test tái hiện lỗi trước khi sửa.

## Kết quả tự động

| Kiểm tra | Kết quả | Bằng chứng trong `outputs/` |
|---|---|---|
| Rust toàn bộ, Windows, ngoài sandbox | 1.085 đạt / 2 lỗi, 61 target | `rust-final-windows.log` |
| Tiến trình Windows, chạy riêng | 18/18 đạt | `flow-process-windows.log` |
| BOM API, unit và node nghiệp vụ sau sửa hủy | 5 + 39 + 9 đạt | `flow-bom-cancel-green.log` |
| FlowDeck frontend | 43/43 đạt | `flow-final-ui.log` |
| Product Planner frontend toàn bộ | 428/428 đạt | `planner-final-ui.log` |
| Chuyển app và khôi phục, gồm 2 test mới | 7/7 đạt | `planner-restore.log` |
| Build hai frontend, gồm TypeScript | Đạt | `flow-final-build.log`, `planner-final-build.log` |
| Build Rust release Windows | Đạt | `flow-release-build.log` |
| `git diff --check` | Đạt | Đã chạy trên working tree |

Hai test Rust còn lỗi là `test_chint_khop_23_tren_23` và `test_testbaogia_bang_moc`:
mỗi bộ lệch hai mã so với đáp án trên dữ liệu thật. Đã chạy **exe cũ tại thư mục gốc**
bằng `thu-bom-that` với cùng dữ liệu và nhận đúng bốn sai khác đó, exit 1
(`outputs/bom-baseline-exe.log`). Không sửa dữ liệu thật hoặc nới đáp án để làm test xanh.

Sandbox chặn `taskkill /T /F` bằng `Access denied`; chạy riêng và toàn bộ ngoài sandbox
đã xác nhận test dừng cây tiến trình đạt. Các test Windows cũ cũng đã được chỉnh đúng
ngữ cảnh: fake hệ điều hành cho route mở Explorer, WinError thay Errno, CRLF và hạn dò
cổng mặc định. Không đổi logic production để thỏa giả định thời gian 500 ms của test.

## Bản build

- Exe mới: `rust/target/release/ProductPlanner.exe`, **12.136.448 byte** (12,14 MB).
- Exe đang dùng ở thư mục gốc: 11.433.472 byte; tăng **702.976 byte** (0,70 MB).
- Đạt yêu cầu exe dưới 16,4 MB và tăng dưới 5 MB.
- SHA-256: `58BE655B98C6DFBA8E117FE3973EC15A0D178A8F0F4F18DBCF8F131DCE0FD620`.
- Frontend đã build vào `web/` và `web-flowdeck/`.

Đã kiểm tra giao diện trên server dữ liệu tạm: mở Clone định kỳ, Inspector,
chuyển hai chiều, giữ workflow và từ khóa tra cứu; không thấy lỗi console.
Test bổ sung kiểm card đã mất, khôi phục card/BOM và Escape trả focus về nút chuyển app.

## Nhập thử dữ liệu đang có

Nguồn thực tế: `%APPDATA%\FlowDeck\data`. CLI release nhập vào
`outputs/flow-import-check-2026-11-17/data-verified/`, không nhập vào `data/` đang dùng.

- 1 workflow “Cập nhật StockSearch mỗi ngày”, 10 node; 1 lịch; 200 lần chạy.
- Đối chiếu lại nodes, edges, viewport và toàn bộ **2.919 dòng log**: giữ nguyên.
- Không có workflow bị báo cần sửa Codex/Macro hoặc expression.
- SHA-256 của 204 file nguồn và 4 DB nghiệp vụ trước/sau: không đổi.
- DB kiểm tra có thêm Clone định kỳ và lịch mặc định. Đã tắt cả hai lịch và các cờ
  chạy nền trong **DB kiểm tra**, để có thể mở xem mà không kích hoạt script.
- Chi tiết, mã băm và kết quả đối chiếu nằm trong thư mục kiểm tra trên; dữ liệu cá nhân
  nằm trong `outputs/` bị gitignore.

## Review và các điều kiện còn mở

Tự review trực tiếp theo yêu cầu không dùng subagent; đã đối chiếu phần P4, chỗ nối
API/DB/engine và kết quả bộ test toàn repo. Hai lỗi ảnh hưởng worker/hủy BOM đã sửa.
Tự review không thay cho một reviewer độc lập. Chưa merge hoặc commit phần triển khai.

- Cần nghiệm thu Windows thật: tự khởi động khi đăng nhập, hộp chọn file, thông báo
  khay hiển thị và trạng thái khay lúc lịch chạy.
- Cần chạy ma trận Claude Code thật đã đăng nhập.
- Cần sao lưu nhất quán khi thoát app, thay exe và nhập vào dữ liệu vận hành.
- Cần chuyển từng lịch, quan sát hai lần chạy mỗi workflow và theo dõi một tuần.
- Chưa thay registry, tắt/xóa Task Scheduler, gỡ FlowDeck cũ hoặc di chuyển source cũ.

Quyết định theo spec: lúc chuyển lịch clone thì **tạm tắt** lịch Task Scheduler cũ;
chỉ **xóa** sau một tuần ổn định. Điều này tránh lịch chạy trùng, đồng thời giữ khả năng
quay lại trong thời gian theo dõi. Plan đặt bước xóa sớm hơn; spec là căn cứ ưu tiên.

Xem [checklist cắt chuyển](flowdeck-cutover.md) để ghi bằng chứng vận hành thực tế.
