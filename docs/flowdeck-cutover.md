# Cắt chuyển FlowDeck

Trạng thái ngày 17/11/2026: đã build và nhập thử dữ liệu thật vào thư mục kiểm tra;
chưa cắt chuyển dữ liệu vận hành. Xem [kết quả kiểm chứng](flowdeck-verification.md).
Không chạy một workflow có tác dụng phụ ở cả hai app cùng lúc.

## Trước khi chuyển

- [ ] Thoát hẳn ProductPlanner và sao lưu `data/`.
- [ ] Sao lưu `%APPDATA%\FlowDeck\data`.
- [x] Build hai giao diện và exe: 12.136.448 byte, tăng 702.976 byte, đạt dưới 5 MB.
- [ ] Chạy `ProductPlanner.exe nhap-flowdeck`; lưu kết quả, kiểm bốn DB nghiệp vụ không đổi mã băm.
- [ ] Sửa workflow có Codex/Macro hoặc kênh email.
- [ ] Tắt tất cả lịch vừa nhập ở FlowDeck mới trước khi mở để chạy thường xuyên.

## Từng workflow

| Workflow | Tắt lịch bên cũ | Bật lịch bên mới | Lần 1: thời gian, kết quả, log | Lần 2: thời gian, kết quả, log |
|---|---|---|---|---|
| Cập nhật StockSearch mỗi ngày | | | | |
| Clone định kỳ | | | | |

- [ ] Bật Tự khởi động cùng Windows ở app mới, kiểm khởi động ẩn khi đăng nhập.
- [ ] Chuyển lịch clone: tạm tắt tác vụ `ProductPlanner Clone` trong Task Scheduler, bật lịch bên mới; kiểm clone ở mốc kế tiếp trong Lịch sử Product Planner.
- [ ] Chuyển hai chiều qua dropdown, kiểm bộ lọc, card, nội dung đang nhập, canvas và run đang chạy.
- [ ] Kiểm `/flowdeck/` và API `flow_*` trả 403 qua Tailscale.

## Theo dõi một tuần

| Ngày | Các lịch đã chạy đủ | Run lỗi ngoài dự kiến | Xử lý / bằng chứng |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |

Chỉ sau khi đủ hai lần chạy mỗi workflow và một tuần ổn định: xóa tác vụ `ProductPlanner Clone`
trong Task Scheduler; tắt tự khởi động FlowDeck
cũ, thoát và gỡ cài đặt; chuyển thư mục source cũ vào `Product Agentic/to_delete/`.
Giữ `%APPDATA%\FlowDeck` thêm một tháng. Chưa thực hiện các thao tác này trong đợt triển khai.

## Quay lại bản cũ

Tắt các lịch bên mới trước; chọn Product Planner trong dropdown và tắt tự khởi động của
app mới. Dùng lại exe cũ và dữ liệu FlowDeck cũ đã giữ. `flow.db` độc lập với bốn DB nghiệp vụ;
không xóa nó. Chỉ bật lại lịch bên cũ sau khi chắc chắn bên mới đã dừng.
