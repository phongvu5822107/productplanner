# Cắt chuyển FlowDeck — đã hoàn tất

**Hoàn tất ngày 18/11/2026.** FlowDeck chạy trong ProductPlanner (`/flowdeck/`, dropdown ở
chữ thương hiệu). FlowDeck cũ (Electron) đã gỡ, không còn đường quay lại bản cũ: nếu có
lỗi thì sửa trực tiếp trên bản mới. Kết quả kiểm tự động: [flowdeck-verification.md](flowdeck-verification.md).

## Đã làm

- [x] Build hai giao diện và exe mới, thay `ProductPlanner.exe` ở thư mục gốc.
- [x] Thoát app, sao lưu `data/` và `%APPDATA%\FlowDeck\data` trước khi nhập.
- [x] `ProductPlanner.exe nhap-flowdeck`: nhập workflow, lịch, lịch sử từ FlowDeck cũ vào `flow.db`.
- [x] Mở app, chuyển hai chiều Product Planner ↔ FlowDeck qua dropdown.
- [x] Thử các node; sửa hai lỗi phát hiện khi dùng thật (commit `dcdf775`):
  node App/lệnh báo `os error 123` khi bỏ trống thư mục làm việc; dropdown FlowDeck bị
  cắt và lộn ngược.
- [x] Chạy lịch trên bản mới: hoạt động.
- [x] Gỡ FlowDeck cũ và thư mục mã nguồn của nó.

## Quyết định khi cắt chuyển

- **Bỏ giai đoạn theo dõi một tuần** (spec và plan yêu cầu): người dùng đã thử lịch trên bản
  mới và thấy hoạt động. Đánh đổi: lỗi chỉ xuất hiện ở lịch thưa (hằng tuần, một lần) có thể
  chưa lộ ra.
- **Không giữ đường quay lại:** đã xóa FlowDeck cũ và bản sao lưu `backup_flowdeck_20261118-0843`
  (gồm `data/` trước khi nhập, `%APPDATA%\FlowDeck\data` và exe cũ). Sự cố xử lý bằng cách
  sửa bản mới; muốn lấy lại dữ liệu cũ thì dùng bản sao lưu riêng nếu có.

## Còn lại

- Node nghiệp vụ `pp_*` của Product Planner: người dùng sẽ test chi tiết sau.
- Chưa nghiệm thu riêng: node Claude với tài khoản đã đăng nhập, tự khởi động cùng Windows,
  thông báo khay. Gặp lỗi thì ghi vào đây cùng cách sửa.
- Từ bản 23/11/2026, người dùng cập nhật danh mục bằng nút Clone tại máy.
  Nếu còn tác vụ `ProductPlanner Clone` trong Task Scheduler, gỡ bằng lệnh sau.
  `Unregister-ScheduledTask -TaskName "ProductPlanner Clone" -Confirm:$false`.

`flow.db` nằm cùng bốn DB nghiệp vụ trong `data/`; sao lưu bằng cách thoát hẳn app rồi chép
cả thư mục `data/`.
