# Mẫu P0 AutoZalo (đã che)

Sinh bởi `outputs/autozalo-p0/p0.py` v4 (08/12/2026 08:16, Chrome 158, Zalo Web apiVersion 699), người dùng đã xem
trước khi commit. Che theo danh sách trắng khoá cấu trúc: tên, nội dung → `<che>`; URL → `https://zalo.test/<che>`;
uid, msgId, số điện thoại → số giả cùng số chữ số (cùng id thật → cùng id giả trong cả lần chạy); trường `key` của khung
`(1,1,1)` bị bỏ. Bản rõ, không mã hoá: khung được mã hoá lại bằng khoá giả khi sinh vector (Task 7).

- `getLoginInfo_khoa.json`: chỉ khoá trường của phản hồi `getLoginInfo` (giá trị `<che>`). Sửa tay khi commit: khoá id
  trong `support_pages` (19 chữ số, bộ che P0 không che khoá ở tệp này) → `1000000000000000001`.
- `caidat_socket.json`, `caidat_sharefile.json`: `setttings.features.socket` / `.sharefile` (chỉ thay URL).
- `khung_<v>_<cmd>_<sub>.json`: một khung đã giải mã cho mỗi cmd gặp được (`tieu_de`, `goi` bên ngoài, `du_lieu`).
  Có cả cmd zca-js chưa xử lý: 515, 517, 518, 532, 537, 564, 603, 621.
- `getAllGroups.json`, `getUserInfo.json`, `getStickers.json`: `data` đã giải mã của 3 hàm đọc.
