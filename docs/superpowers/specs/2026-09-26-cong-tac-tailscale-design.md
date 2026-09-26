# Công tắc Tailscale — Design

Ngày: 2026-09-26 · Trạng thái: đã duyệt trong chat

## Mục tiêu

Một công tắc trên thanh trên cùng vừa hiện trạng thái, vừa bật/tắt truy cập từ
xa qua Tailscale. Bên cạnh là nút copy link. Không mở cửa sổ đen nào.

## Hành vi (đã chốt)

| Thao tác | Lệnh chạy ngầm | Kết quả |
|---|---|---|
| Bật | `tailscale status --json` → (Stopped) `tailscale up` → `tailscale serve --bg 8760` → kiểm lại | Công tắc bật, nút copy sáng, link `https://<DNSName>` |
| Bật mà không kết nối được | — | Công tắc về tắt + popup **"Tailscale không kết nối"** kèm lý do |
| Tắt | `tailscale serve reset` → `tailscale down` | Công tắc tắt, nút copy tối, không copy được |
| Đóng cửa sổ | nếu đang chia sẻ cổng 8760: như Tắt | trước `server.stop()` |
| Dò trạng thái | mỗi 15 giây + khi cửa sổ được focus | Công tắc phản ánh trạng thái THẬT |

Lý do popup (tiếng Việt, một dòng):

- Không có lệnh `tailscale` (chưa cài / không có trong PATH) — **không tự tìm
  hay tự mở `tailscale.exe`** (người dùng yêu cầu).
- **Tailscale chưa mở** (dịch vụ không chạy) → "Hãy mở app Tailscale rồi bật lại".
- Chưa đăng nhập (NeedsLogin / NeedsMachineAuth) → "Mở app Tailscale để đăng nhập".
- Chưa bật HTTPS/Serve cho mạng → kèm link bật nếu Tailscale in ra.
- Quá thời gian chờ / lỗi khác → câu lỗi Tailscale in ra.

Popup khi dò trạng thái: chỉ khi công tắc ĐANG BẬT mà lần dò thấy đã rơi xuống
(ví dụ tắt Tailscale ở khay, hoặc thoát app Tailscale) — kể cả lý do "Tailscale
chưa mở". Công tắc đang tắt thì dò không bao giờ popup: mở app lên mà Tailscale
chưa chạy không phải lỗi.

## Kiến trúc

- **Không có module riêng** (người dùng yêu cầu bỏ `tunnel.py`). Hàm Tailscale
  nằm trong `app/api.py`, mục "Tailscale", ba route trong `ROUTES`:
  `tailscale_status`, `tailscale_on`, `tailscale_off`. Gọi `tailscale` qua
  `subprocess.run` với `CREATE_NO_WINDOW`, có timeout; một biến `_ts_run` để test
  thay được.
- `api.LOCAL_ONLY` = ba route trên. `server.py`:
  - request mang header `Tailscale-User-Login` hoặc `X-Forwarded-For` (đi qua
    `tailscale serve`) → ba route này trả **403** "Chỉ dùng trên máy chạy tool".
  - chạy NGOÀI `_LOCK` (không đụng DB, có thể mất vài giây).
- `api.tailscale_close()` cho `desktop.py` gọi sau khi cửa sổ đóng: nếu đang
  chia sẻ cổng thì gỡ + ngắt; mọi lỗi nuốt im (đang thoát).
- Trạng thái "bật" = BackendState `Running` **và** serve đang proxy tới cổng
  8760. `url` = `https://` + `Self.DNSName` bỏ dấu chấm cuối.
- `tailscale up` báo "requires mentioning all non-default flags" → chạy lại một
  lần đúng dòng `tailscale up ...` Tailscale gợi ý.

## Giao diện

- `TailscaleSwitch` trên thanh trên, trước nút đổi nền: `role="switch"`,
  `aria-checked`, nhãn "Truy cập từ xa"; trạng thái "đang kết nối…" khoá nút.
- Nút copy (icon Copy): tắt → `disabled`, mờ; bật → sáng, copy link, toast
  "Đã copy link".
- Popup `role="alertdialog"` tiêu đề "Tailscale không kết nối", thân = lý do,
  nút Đóng, Esc đóng.
- Xem từ xa: `tailscale_status` trả 403 → component không render gì.

## Kiểm thử

Python (giả lập `_ts_run`): mọi nhánh lý do, retry cờ gợi ý, parse link bật
serve, tắt, close chỉ chạy khi đang chia sẻ, server chặn header từ xa + không
giữ khoá. Vitest: bật/tắt, popup, copy disabled/enabled + clipboard, ẩn khi 403,
dò thấy rơi xuống thì popup. Tailscale thật: người dùng thử tay theo checklist.

## Ngoài phạm vi

Tải file xuất về điện thoại; chạy server không cửa sổ; tự tìm/tự mở Tailscale.
