# Product Planner

Clone sheet `Master_Data` của file Excel đã chọn sang SQLite, ghi lại model
thêm/xoá và thay đổi ở các cột quan trọng, tra cứu nhanh toàn bộ danh mục — kèm các khung
Tồn kho, Việc, BOM và Review (tra nhiều mã + P&L + Đặt hàng trên một bảng nhập).

**Hiện trạng (30/12/2026).** App dùng backend Rust và giao diện React. Chọn file Excel nguồn và
bấm Clone ngay trên thanh trên cùng; không còn clone định kỳ. Review và P&L giữ đúng thứ tự dòng
nhập, không gộp mã trùng. **Cài đặt** có bảy thiết kế: Kính hoa, Hoàng hôn, Vàng kim, Ánh trăng,
Tinh vân, Lam tinh và Cơ bản (đen trắng, nền lưới). Số tồn kho lấy từ **MISA CRM** từ 04/12/2026 (xem *Nguồn số tồn* ở mục Clone dữ liệu).
Đã chuyển hẳn từ bản Python ngày 10/11/2026, kiểm trên dữ liệu thật. **Mã Python cũ đã gỡ khỏi project, không
còn chạy được và không dùng tiếp** — chỉ còn trong lịch sử git (commit `7543b32` trở về trước).
**16/12/2026:** chuyển giữa Product Planner, FlowDeck và AutoZalo bằng icon góc trái (bỏ dropdown tên ứng dụng);
AutoZalo thành dashboard thống kê tin nhận (xem mục AutoZalo).
**18/12/2026:** hiệu ứng chuyển app giữa ba ứng dụng, cả khi mở exe và F5 (xem mục Chuyển app); icon Product Planner
vẽ lại bằng nét SVG như hai app kia, nút icon góc thành hình tròn.
**30/12/2026:** sửa lỗi đổi app ra màn hình trắng: cache của cửa sổ dời từ `%TEMP%` sang `%LOCALAPPDATA%`, và trang tự tải
lại khi JS/CSS hỏng (xem mục Chuyển app). Cơ bản thành đen và trắng tuyệt đối, thêm **Tinh vân** và **Lam tinh** (nhóm
Thiên hà), chọn thiết kế bằng một ô chọn, nền tối mở ra không còn nháy sáng (xem mục Thiết kế giao diện). Đã build và kiểm
trên máy thật: thiết kế đạt, cache nằm đúng chỗ mới. Lỗi trắng màn cũ chỉ lộ sau hơn 7 ngày không build lại, nên còn theo dõi
tới 07/01/2027.

| Phần | Công nghệ | Chỗ |
|---|---|---|
| Backend | Rust — một file chạy `ProductPlanner.exe`: cửa sổ WebView2 + icon khay + server HTTP `127.0.0.1:8760` | `rust/` |
| Giao diện Product Planner | React + TypeScript (Vite) | `frontend/` → `web/` |
| Giao diện FlowDeck | React 18 + ReactFlow 11 + TypeScript (Vite) | `frontend-flowdeck/` → `web-flowdeck/`, đường dẫn `/flowdeck/` |
| Giao diện AutoZalo | React 19 + TypeScript (Vite), three.js (lớp nền và viền kim loại) | `frontend-autozalo/` → `web-autozalo/`, đường dẫn `/autozalo/` |
| Mã dùng chung ba giao diện | TypeScript, Web Animations, không thư viện | `frontend-chung/` (hiệu ứng chuyển app, canh trang tải lỗi) |
| Dữ liệu | SQLite + file xuất — chỉ nằm trên máy, không vào git | `data/`, `outputs/` |

- **File Excel là dữ liệu gốc. Tool chỉ đọc, không bao giờ ghi vào nó.**
- Chạy hoàn toàn trên máy, không gửi dữ liệu đi đâu — **trừ khung BOM khi bấm Bốc BOM có bật
  "Dùng Claude"**: dòng BOM, ứng viên (mã, thông số, tồn, giá List) và ảnh/PDF được gửi lên
  Claude bằng tài khoản Claude đã đăng nhập trên máy. Node Claude Code trong FlowDeck cũng
  gửi prompt và dữ liệu mà workflow cung cấp cho Claude; node Python/App/AHK chạy lệnh đã cấu hình.
  **AutoZalo** gọi Zalo qua tab `chat.zalo.me` của Chrome Automating khi bấm **Chạy** một hàm, và đọc
  sự kiện từ WebSocket của tab đó; không có yêu cầu nào tới Zalo đi ra ngoài Chrome.

---

## Chạy

Double-click **`ProductPlanner.exe`**. Cần WebView2 Runtime (Windows 10/11 có sẵn); không cần
cài Python hay Node.

- **Bấm X = thu về khay**, không tắt: server và Tailscale chạy tiếp, giao diện giữ nguyên chỗ
  đang làm. Bấm icon khay, hoặc mở exe lần nữa → cửa sổ cũ hiện lại (không có cửa sổ thứ hai).
- **Tắt thật: chuột phải icon khay → Thoát hẳn.** Windows tắt máy thì app tắt theo. Không dựng
  được icon khay thì X là tắt hẳn.
- `ProductPlanner.exe --debug`: thêm cửa sổ console và DevTools (F12).
- Cache của cửa sổ và lựa chọn hiển thị của FlowDeck nằm ở `%LOCALAPPDATA%\ProductPlanner\WebView2`. Không đặt trong
  `%TEMP%`: Windows dọn mất file cache là đổi app ra trang trắng. Hồ sơ cũ `%TEMP%\ProductPlanner.WebView2` không dùng
  nữa, xoá được.
- Lối tắt Desktop: chuột phải `ProductPlanner.exe` → Send to → Desktop (create shortcut).
- Cổng 8760 cố định; bị chương trình khác chiếm thì app báo rồi thoát.

## Build

```powershell
.\build.bat
```

Cần [Rust](https://rustup.rs) (toolchain ≥ 1.97) và Visual Studio C++ Build Tools. Kết quả:
`ProductPlanner.exe` ở gốc thư mục (không vào git). **Thoát hẳn app trước khi build** —
Windows không ghi đè được exe đang chạy.

Build lại khi `rust/` đổi (ví dụ sau `git pull`). `web/`, `web-flowdeck/`, `web-autozalo/` và `assets/`
được đọc từ đĩa lúc chạy; ba giao diện có lệnh build riêng ở mục Phát triển.

## FlowDeck

Bấm icon ở góc trên bên trái để chuyển giữa **Product Planner**, **FlowDeck** và **AutoZalo**.
FlowDeck tự lưu workflow trước khi chuyển; mỗi giao diện khôi phục phần đang làm từ phiên
cửa sổ. Engine, lịch và lịch sử chạy nằm trong cùng tiến trình nên chuyển trang không dừng workflow.
FlowDeck và mọi API `flow_*` chỉ truy cập tại máy, không mở qua Tailscale.

Kéo node từ Palette, nối cạnh và cấu hình trong Inspector. Có Python, AutoHotkey, ứng dụng,
Claude Code, chờ, điều kiện, thông báo và năm node Product Planner. Trong bảng Workflow,
bật **chạy nền** để nhận các sự kiện clone hoặc việc đến hạn; node Bắt đầu chọn sự kiện ở
**Chạy khi**. Nhắc việc quá hạn/đến hạn kiểm lần đầu từ 08:00 mỗi ngày. Lịch sử giữ 200 run
gần nhất, mỗi run tối đa 20.000 dòng log (log quá lớn được cắt có thông báo).

**Nhập FlowDeck cũ:** thoát hẳn ProductPlanner, sao lưu `data/` và `%APPDATA%\FlowDeck\data`,
rồi chạy `ProductPlanner.exe nhap-flowdeck`. Có thể thêm đường dẫn thư mục data cũ làm
tham số. Lệnh chỉ ghi `flow.db`, không sửa dữ liệu nguồn hay các DB nghiệp vụ khác. Chạy lại bỏ
qua các ID đã nhập. Node Codex/Macro hiện “Không còn hỗ trợ”; sửa các workflow trong danh
sách `can_sua` trước khi dùng. Kênh email và thiết lập SMTP không được chuyển sang.

**Cắt chuyển từng workflow:** tắt các lịch vừa nhập ở app mới, tắt lịch tương ứng bên cũ rồi
mới bật bên mới. Theo dõi hai lần chạy và so log. Dùng ổn định một tuần trước khi gỡ
FlowDeck cũ; giữ bản dữ liệu cũ ít nhất một tháng. Kết quả kiểm chứng và cắt chuyển (hoàn tất 18/11/2026): mục cuối của
[`docs/superpowers/plans/2026-11-13-flowdeck-rust.md`](docs/superpowers/plans/2026-11-13-flowdeck-rust.md).

**Workflow tồn kho MISA — `Clone định kỳ` (chạy tự động từ 04/12/2026 16:00).** Tên có chữ "Clone" nhưng không phải
nút Clone của Product Planner: workflow chạy máy bơm tồn kho (`fetch_misa_stock.py` → `sync_spreadsheets.py` rồi
`sync_database.py`, thư mục `Product Agentic\Auto\automation_erp\`), lịch `Clone 8h–16h`: T2–T6 lúc 8, 10, 12, 14,
16 giờ; mỗi bước có thông báo Đã / Chưa cập nhật. Sau khi chạy vẫn bấm **Clone** để Product Planner lấy số mới.
Cấu hình, điều kiện để chạy đúng (đăng nhập MISA trước 8h, master đóng trong Excel) và cách engine xử lý node lỗi:
README của `automation_erp`, mục 5.

---

## AutoZalo

Ứng dụng thứ ba của menu chuyển app (bấm icon góc trái; chỉ tại máy). Trang chính là **dashboard**: luôn nghe và
ghi sự kiện Zalo, thống kê tin nhận theo cá nhân / nhóm. Lớp phủ **Hàm zca-js** là bàn thử **173 hàm**: 171 hàm của zca-js 2.4.0
(commit mốc `7d514b9`; zca-js có 174 hàm, bỏ `getCloseFriends`, `getFriendOnlines`, `getGroupChatHistory` vì
Zalo Web đã gỡ endpoint, trả 404; lịch sử chat nhóm dùng `getCloudMessage`) cộng 2 hàm gọi tay của listener
(`requestOldMessages`, `requestOldReactions`). Chạy hàm qua **Zalo Web trong tab `chat.zalo.me` của Chrome Automating**
(CDP cổng 9222, như workflow MISA), và hiện **sự kiện trực tiếp** đọc từ WebSocket của tab. AutoZalo
không tự đăng nhập, không nối thẳng tới Zalo, không giữ cookie; khoá phiên (`zpw_enk`), imei và khoá
giải mã sự kiện chỉ nằm trong bộ nhớ.

- **Dashboard** (16/12/2026): lưới bento Soft UI ba lớp (nền và viền kim loại vẽ bằng three.js, tối đa 15 / 30 khung/giây, dừng khi
  trang ẩn; máy không có WebGL hoặc chỉ có WebGL chạy bằng phần mềm thì chỉ còn nền CSS), sáng/tối theo `ui.theme`. Thanh trên: icon chuyển app, nút **Đồng bộ**, **Hàm zca-js** (kèm số file
  zca-js lệch), **Cài đặt**. Ô trái: **Tin hôm nay** và **Hội thoại có tin** (chỉ tin nhận, không tính tin tự gửi, theo
  giờ gửi thật `data.ts`, ngày theo giờ máy), **Sự kiện đã ghi** (mọi dòng kể cả tin gửi đi: 5 loại nhiều nhất và "khác",
  cỡ `autozalo.db`, giờ ghi gần nhất). Giữa: nút **Kết nối** lớn, nhãn đổi theo trạng thái (Kết nối / Đăng nhập / Kích
  hoạt / Bắt đầu nhận tin / Đang nghe), ba dòng Chrome · Đăng nhập Zalo · Nhận tin. Phải: **Tin theo ngày** (14 ngày) và
  **Top 3 nhóm** (số tin, thanh tỷ trọng so với nhóm đầu). Dưới: **Sự kiện trực tiếp** (cột Giờ gửi — giờ ghi in nghiêng khi sự kiện không có giờ gửi —, Loại,
  Hội thoại theo tên, Tóm tắt; nút **Lọc**). Số liệu lấy từ route `autozalo_thong_ke`: khi mở trang, khi có tin mới
  (chậm nhất 5 s) và mỗi 60 s. Cửa sổ dưới 1100px còn 2 cột, dưới 760px còn 1 cột.
- **Ngắt**: đang nghe thì bấm nút lớn → hộp "Ngắt nghe và đóng tab Zalo?" (focus ở Huỷ, Esc = Huỷ) → **Ngắt**: đóng tab
  Zalo riêng, giữ kết nối Chrome, vòng nền không tự mở lại; bấm Kết nối để nghe lại (route `autozalo_ngat`). Có tab mà
  chưa nghe (kẹt Kích hoạt, thiếu khoá…) thì có thêm hai nút chữ **Mở tab Zalo** và **Ngắt**.
- **Gộp tin trùng**: tin trùng cả nội dung + giờ gửi + người gửi trong cùng hội thoại chỉ ghi một lần (khoá `noi_dung:`
  trong `da_thay`, bên cạnh luật `msgId` cũ; tin chuyển tiếp vào nhiều hội thoại vẫn giữ đủ). `autozalo.db` lên schema 3: lần mở đầu sau nâng cấp sao lưu
  `data/_backup/autozalo-YYYYMMDD-HHMMSS.db` rồi gộp các dòng trùng đã có (giữ dòng cũ nhất); sao lưu lỗi (vd. đầy đĩa) thì không gộp, không để lại tệp
  sao lưu dở, app vẫn chạy và thử lại ở lần mở sau.
- **Tên nhóm**: DB chỉ lưu groupID. **Cài đặt → Tên nhóm** liệt kê mọi nhóm có tin nhận; **Lấy tên nhóm từ Zalo** gọi
  `getGroupInfo` (lô 50 nhóm, qua giới hạn tần suất và nhật ký như mọi lời gọi; cần đang đăng nhập) cho nhóm chưa có tên,
  **Lấy lại tất cả** cho mọi nhóm. Map lưu ở `ui_settings` (khoá `ui.azTenNhom`), dùng cho Top 3 nhóm và cột Hội thoại.
- **Tab Zalo gắn với AutoZalo** (15/12/2026): tab `chat.zalo.me` chỉ do AutoZalo mở (tab nền riêng; mở `about:blank`,
  bật nghe rồi mới vào Zalo nên bắt được từ khung đầu tiên). Mở tab riêng thì đóng mọi tab Zalo khác (sót sau crash,
  tự mở tay); đang giữ tab mà có tab Zalo khác mở ra thì đóng ngay (hai tab Zalo Web đá nhau). Thoát hẳn app hoặc
  Windows tắt máy → đóng tab Zalo trước (chờ tối đa 2 s). Người dùng đóng tab (hoặc Chrome tắt) → AutoZalo ngắt, không
  tự mở lại; bấm Kết nối để mở lại. Không còn tab nào nhận tin khi AutoZalo không nghe, nên không có tin lỡ: tin tới
  lúc app tắt nằm trong hàng đợi Zalo, tab mới mở thì Zalo Web tự xin về và AutoZalo lưu từng tin với dấu "Tin cũ:"
  (không ghi trùng). Bù tin lỡ theo mốc (P5) đã gỡ.
- **Kết nối**: mở Chrome Automating nếu chưa mở (shortcut trong Cài đặt), mở tab Zalo riêng nếu chưa có. Chrome vừa
  được Kết nối mở thì Zalo chạy ngay trên tab trống Chrome mở sẵn (tab đang hiện; Zalo Web tải trong tab nền khi tab
  hiện không phải Zalo thì đòi "Kích hoạt"); không có tab trống thì mở tab mới ở phía trước. Chrome đã chạy sẵn thì mở
  tab nền. Tab Zalo chưa có socket thì dòng Nhận tin ghi "đang kết nối Zalo Web"; trang hiện hộp "Bạn đang mở Zalo trên
  một Tab khác hoặc không sử dụng Zalo quá lâu" (app dò 5 s một lần, chỉ đọc, không bấm) thì "cần kích hoạt": bấm
  Kích hoạt trong tab (nút lớn thành **Kích hoạt**, bấm thì đưa tab lên trước), app tự nhận khoá và chuyển "đang nghe". Mỗi lần chạy
  app, vòng nền tự mở tab riêng một lần khi Chrome Automating đang chạy (không tự mở Chrome). Chưa đăng nhập thì nút lớn thành **Đăng nhập**: đưa tab
  lên trước để quét QR. Thiếu khoá thì nút thành **Bắt đầu nhận tin**: tải lại tab một lần để bắt
  khung khoá đầu tiên. App đang chạy thì
  tự nối lại 30 s một lần (không tự mở Chrome); tab đang ẩn mà thiếu khoá thì tự tải lại tab một lần
  mỗi lần nối (tab đang hiện thì chờ người bấm, không tải lại khi đang dùng). Tab Zalo đang ở trang lỗi mạng của
  Chrome (vd. máy vừa ngủ dậy chưa có mạng) thì Kết nối tự tải lại tab; tab đang tải thì app tự nối khi tải xong.
  Dòng lỗi dưới nút tự xoá khi chuyển sang Đang nghe.
- **Khoá theo nhóm (mức B)**: Đọc 70 hàm luôn mở và đều chạy được (nghiệm thu cổng đọc P3, 09/12/2026; hàm ra
  lỗi nghiệp vụ của Zalo, vd. tài khoản thường không có catalog, vẫn tính là chạy); Gửi tin/file 9, Ghi riêng tư 17, Ghi công khai 51, Phá huỷ 18, Phiên 2, Nâng cao 1
  mở trong **Cài đặt** bằng cách gõ đúng tên nhóm (so theo NFC, bộ gõ kiểu tổ hợp cũng khớp; Phá huỷ còn hỏi lại tên
  hàm mỗi lần chạy). Gửi tin/file hết khoá cứng từ R11 (10/12/2026), mặc định vẫn khoá như các nhóm khác; 3 hàm
  Chrome đảm nhiệm (`listen`, `login`, `loginQR`). Đã port 170/173 hàm (mọi hàm trừ 3 hàm Chrome đảm nhiệm); hàm ghi
  vẫn khoá tới khi mở nhóm. Hàm khoá không gửi gì tới Zalo. Hàm ghi đứt giữa chừng (mất tab, hết giờ, huỷ) báo kèm "chưa rõ Zalo đã
  thực hiện hay chưa" và không tự thử lại; huỷ hay hết giờ thì lời gọi dừng ở bước đang chạy, không gửi tiếp các bước
  còn lại (vd. `logout` có 3 bước).
- **Ô chọn tệp**: tham số kiểu tệp (`AttachmentSource`: ảnh đại diện, ảnh nhóm, ảnh sản phẩm, `uploadAttachment`)
  hiện ô chọn tệp. Tệp được đọc trong trang và chỉ giữ trong bộ nhớ (không lưu); quá 10 MB thì báo ngay. Server
  kiểm lại theo giới hạn `sharefile` của phiên Zalo; tệp thường chờ sự kiện `file_done` của tab tối đa 60 s. Lời gọi
  có tệp được chờ 30 s cộng 60 s mỗi tệp. `sendMessage` gửi tin chữ trước mà phần tệp hỏng thì lỗi ghi rõ "tin chữ
  đã gửi (msgId …)" để không gửi lại cả tin.
- **Giới hạn tần suất** (Cài đặt): 1 lời gọi/giây, dồn tối đa 3; tra số điện thoại (`findUser`,
  `findUserByUsername`, `getMultiUsersByPhones`) tối đa 10 lần/giờ. Mỗi khung AutoZalo gửi lên WebSocket và mỗi lần
  `decryptGlobalID` bên trong `syncMessages` cũng xin một lượt (không có lượt thì đợi).
- **Kênh gửi WebSocket (P5)**: AutoZalo gửi khung lên chính WebSocket của tab Zalo (tìm socket bằng
  `Runtime.queryObjects`, gửi bằng `Runtime.callFunctionOn`), không mở kết nối riêng tới Zalo. Chỉ 7 lệnh được gửi:
  510/511/610/611 (xin tin / bày tỏ cũ) và 590/591/592 (phiên đồng bộ); lệnh khác bị chặn. Id yêu cầu có tiền tố `az_`;
  câu trả lời khớp theo id, chờ tối đa 10 s.
- `requestOldMessages`, `requestOldReactions` (nhóm Phiên, nhãn "Tin cũ") gọi tay được; tin trả về lưu với dấu "Tin cũ:".
- **Đồng bộ từ điện thoại** (`syncMessages`, nhóm Phiên): Nhận tin phải đang xanh và điện thoại phải online (có thể
  phải bấm xác nhận trên điện thoại, máy hiện tên `deviceName`, mặc định "Chrome - Windows"). Tham số `options`:
  `from` (mặc định 0 giờ 14 ngày trước), `messages` (mặc định có lấy tin), `confirmTimeout`, `batchTimeout`. Khung Kết
  quả hiện tiến trình (vd. "Hãy xác nhận trên điện thoại", "12 hội thoại", "340 tin (12/12 hội thoại)"); bấm Huỷ thì
  báo huỷ cho điện thoại. Giải mã chạy bằng libzproto của Zalo Web ngay trong tab: khoá riêng không rời tab. Kết quả lưu
  vào `autozalo.db` (đồng bộ lại thì ghi đè, không nhân đôi), route chỉ trả bản tóm tắt; xem lại bằng nút **Đồng bộ**
  trên thanh trên (hội thoại → tin), xoá bằng **Xoá dữ liệu đồng bộ** trong Cài đặt (bấm hai lần). Mỗi lúc một lần đồng
  bộ, hạn tổng 30 phút.
- **Cập nhật zca-js** (nút ở đầu lớp phủ Hàm zca-js): so `main` của zca-js với mốc đã port bằng `curl` (tối đa 3 lời gọi GitHub
  và 1 lời gọi npm, không token), liệt kê commit mới và file nguồn lệch kèm module Rust cần port lại (file lõi ưu tiên).
  Tự kiểm mỗi ngày: lần đầu vòng nền chạy sau 08:00 mà hôm nay chưa kiểm được; lỗi thì thử lại sau 1 giờ; nút
  **Kiểm tra ngay** chạy lúc nào cũng được. Khay báo một lần cho mỗi commit mới có file nguồn đổi; nút Cập nhật zca-js và nút Hàm zca-js (thanh trên) hiện số file
  lệch. **Lập phiếu port** ghi `outputs/autozalo_port_<YYMMDD>.md` (commit, link so sánh, bảng file, diff). Port xong
  thì sửa `MOC`, `PHIEN_BAN` trong `rust/cong-cu/autozalo/gen_danh_muc.py` rồi sinh lại `danh_muc.json`; test
  `moc_khop_gen_danh_muc` giữ hai nơi khớp nhau. Bộ thử GitHub thật: `cargo test --test autozalo_cap_nhat_that -- --ignored`.
- **Dữ liệu** `data/autozalo.db`: sự kiện (giữ 30 ngày / 50.000 dòng, tin trùng tự gộp, tắt lưu được trong Cài đặt),
  nhật ký gọi 2.000 dòng gần nhất (chỉ tên tham số và độ dài, không có số điện thoại hay nội dung), lần kiểm zca-js có
  thay đổi (100 dòng gần nhất), dữ liệu đồng bộ từ điện thoại (`dong_bo`, `dong_bo_hoi_thoai`,
  `dong_bo_tin`; giữ tới khi xoá), cài đặt.
- `/autozalo/` và mọi route `autozalo_*` chỉ truy cập tại máy (403 qua Tailscale).
- **Kiểm thử**:
  - `cargo test` đối chiếu request của từng hàm (URL, phương thức, tham số trước mã hoá, kết quả) với zca-js thật. Fixture nằm ở `rust/tests/fixtures/autozalo/yeu_cau/`, sinh bằng `rust/cong-cu/autozalo/oracle/`.
  - P5 đối chiếu khung gửi, giải protobuf/zstd, một phiên đồng bộ và trọn `syncMessages` với zca-js (fixture `rust/tests/fixtures/autozalo/p5/`, sinh bằng `sinh_p5.mjs khung_gui|proto|phien|tron`); libzproto của Zalo không có trong repo nên giải mã thật chỉ kiểm khi nghiệm thu.
  - Bộ thử Chrome thật phát lại mọi fixture qua Chrome headless và một Zalo giả (165 hàm: 170 hàm đã port trừ `getContext`, `getCookie` — không gửi request — và 3 hàm P5 đi qua WebSocket), và gửi khung 510/590 lên WebSocket của trang Zalo giả: `cargo test --test autozalo_chrome_that -- --ignored --nocapture`. Cần Chrome, Python 3 và openssl; không tự tìm thấy thì đặt `AUTOZALO_CHROME`, `AUTOZALO_PYTHON`, `AUTOZALO_OPENSSL`. Thiếu công cụ thì bộ thử in "bỏ qua".

Thiết kế và lộ trình: `docs/superpowers/specs/2026-12-04-autozalo-design.md`,
`docs/superpowers/plans/2026-12-05-autozalo-p0-p2.md`, `docs/superpowers/plans/2026-12-08-autozalo-p3.md`
(P3: 167/171 hàm đã port; chưa port `listen`, `login`, `loginQR` do Chrome đảm nhiệm, và `syncMessages`),
`docs/superpowers/plans/2026-12-10-autozalo-p4.md` (P4: kiểm cập nhật zca-js), `docs/superpowers/plans/2026-12-11-autozalo-p5.md`
(P5: kênh gửi WebSocket, `syncMessages`; tiến độ và kết quả nghiệm thu ở hai mục cuối plan),
`docs/superpowers/specs/2026-12-15-autozalo-gan-tab-design.md` (gắn tab Zalo, bỏ bù tin lỡ),
`docs/superpowers/specs/2026-12-16-autozalo-dashboard-design.md` và `docs/superpowers/plans/2026-12-16-autozalo-dashboard.md`
(dashboard, ngắt, gộp tin trùng, tên nhóm).

## Chuyển app

Bấm icon góc trái rồi chọn app. Cả lượt không quá **3 giây**:

1. **Cảnh out** (trang đang mở, 1,3 s): nội dung mờ và thu về skeleton (các khối xám theo bố cục app), mã model đảo
   ký tự, icon bay từ góc ra giữa và to dần, nét icon thu về còn khung tròn, skeleton biến dạng sang bố cục app mới.
2. Trang app mới tải. Script đầu `<body>` vẽ ngay đúng khung đó (skeleton + khung tròn), khối nhấp nháy tới khi app có
   dữ liệu: không thấy chỗ nối giữa hai trang.
3. **Cảnh in** (tối đa 1,55 s, rút ngắn nếu app tải chậm, còn dưới 0,62 s thì bỏ): nét icon app mới vẽ ra trên khung
   tròn, icon bay về góc, skeleton tan thành nội dung thật; số chạy từ 0, ngày giờ lăn số, mã model đảo ký tự rồi chốt,
   thanh và cột mọc lên. Hết hiệu ứng, mọi chữ và số đúng y như app vẽ.

Mở exe và F5 chỉ có cảnh in. **Không có hiệu ứng** khi: mở từ khay, mở exe lần nữa (cửa sổ cũ hiện lại), khởi động ẩn
(`--hidden`; server báo `__vfxAn` trong `window.__ppSettings`), cửa sổ ≤ 700px (bố cục điện thoại), Windows tắt
"Hiệu ứng hoạt hình" (giảm chuyển động). Lỗi trong hiệu ứng: lớp hiệu ứng tự gỡ, app vẫn chuyển và hiện bình thường;
lớp hiệu ứng tự gỡ ở giây 3,5. App chưa vẽ gì thì lớp này ở lại tới khi có nội dung: gỡ ra chỉ còn trang trắng.

**Trang không tải được.** Một script trong `<head>` canh các file JS/CSS của app. File hỏng (cache trên đĩa mất, đứt mạng
lúc xem từ xa) thì nó lấy lại từ server rồi tự tải lại trang đúng một lần. Vẫn hỏng, hoặc sau 10 s app chưa vẽ gì, thì
hiện thông báo có nút **Tải lại**; app lên muộn thì thông báo tự mất.

Mã ở `frontend-chung/chuyen-app/`, ba app cùng dùng (alias `@chung`; plugin Vite `chuyenAppHtml` chèn script canh tải vào
đầu `<head>`, script vẽ khung nối vào đầu `<body>`). App chỉ đánh dấu, không tự chạy hiệu ứng:

| Thuộc tính | Nghĩa |
|---|---|
| `data-vfx="so"` · `"ngay"` · `"ma"` | số chạy từ 0 · ngày giờ lăn số · mã model đảo ký tự (phần tử chứa đúng một đoạn chữ) |
| `data-vfx-thanh="x"` · `"y"` | thanh mọc ngang · cột mọc dọc |
| `data-vfx-tinh` | vùng tĩnh: không chạy chữ (bảng nhập, mặt bên của trống, sự kiện trực tiếp AutoZalo) |
| `data-vfx-khoi="0"`–`"5"` · `"trong"`, `data-vfx-khoi-con="n"`, `data-vfx-khoi-bo` | vai trò khối skeleton (thanh trên, trái, giữa, phải, dưới, tiêu đề; khối trong); lấy n con đầu làm khối trong; vùng không góp khối trong |
| `data-vfx-icon-goc` | icon góc mà icon bay đáp vào |

Màu skeleton là biến `--vfx-nen`, `--vfx-khoi`, `--vfx-khoi-trong` của từng app (Product Planner: `tokens.css`,
FlowDeck: `global.css`, AutoZalo: `app.css`). Skeleton thật của mỗi app được đo và lưu (localStorage) mỗi lần app vẽ
xong, để lần sau app khác biến dạng tới đúng bố cục. Console: `pp-vfx xong sau N ms`, `pp-vfx bỏ qua: <lý do>`.
Spec: `docs/superpowers/specs/2026-12-18-chuyen-app-vfx-design.md`, plan: `docs/superpowers/plans/2026-12-18-chuyen-app-vfx.md`.
Phần trang không tải được: `docs/superpowers/specs/2026-12-30-trang-man-va-thiet-ke-design.md` (nguyên nhân, cách sửa),
`docs/superpowers/plans/2026-12-30-trang-man-va-thiet-ke.md`.

## Clone dữ liệu

Bấm ngăn **Excel** cạnh nút **Clone** để chọn file nguồn `.xlsx` hoặc `.xlsm` ngay trên máy.
File có thể mang tên bất kỳ và phải có sheet `Master_Data` với hai cột bắt buộc `Model`, `Hãng`.
App kiểm tra file trước khi lưu đường dẫn. Nếu huỷ hoặc file sai cấu trúc, nguồn cũ được giữ lại.
Bấm **Clone** khi muốn cập nhật dữ liệu. Có thể để file đang mở trong Excel.

| Trạng thái | Nghĩa |
|---|---|
| **Xong** | Đã đọc và ghi xong |
| **Không đổi** | Nội dung file y hệt lần trước (so bằng mã băm, không theo giờ sửa) — không làm gì |
| **Cần xem lại** | Cột `Model` hoặc `Hãng` bị đổi tên — **không ghi gì**, chờ xử lý |
| **Lỗi** | Không đọc được file hoặc hỏng giữa lúc ghi — không có gì bị ghi dở |

Thêm cột mới / đổi tên cột phụ: clone vẫn chạy, cột lạ hiện ở cuối card chi tiết. Dòng bị
xoá khỏi Excel: SKU không bị xoá khỏi DB, chỉ ẩn khỏi mọi tra cứu và file xuất; đưa lại thì
tự hiện. Hai dòng cùng mã: dòng trên thắng, dòng dưới bị bỏ qua kèm cảnh báo.

**Nguồn số tồn.** Ba cột `Miền Bắc` · `Miền Nam` · `Tổng tồn kho` của `Master_Data` là công thức đọc pivot của sheet
`Stockuptodate` trong file Excel nguồn. Từ 04/12/2026 sheet này do máy bơm tồn kho **MISA CRM** ghi
(`Product Agentic\Auto\automation_erp\sync_database.py`); trước đó là ERP Odoo (đã ngừng 26/11/2026). App không tự clone:
số mới vào app sau khi máy bơm chạy xong **và** bấm Clone.

Kết quả từng lần clone nằm trong khung **Lịch sử**. Khi nâng cấp, app sao lưu FlowDeck
vào `data/_backup/flow-<yyyymmdd-HHMMSS>.db` trước khi gỡ workflow clone mặc định.
Workflow tự tạo còn dùng node clone được tắt để bạn có thể mở và chỉnh sửa.
Nếu máy từng cài tác vụ **ProductPlanner Clone** trong Windows Task Scheduler, gỡ tác vụ bằng lệnh sau.

```powershell
schtasks /Delete /TN "ProductPlanner Clone" /F
```

---

## Một màn hình, bảy khung

Không có menu: bảy khung nằm trên một "trống xoay". Chuyển khung bằng cách bấm khung bên
cạnh, bấm nút ở thanh đáy, phím `←` `→`, hoặc **lăn chuột** trên thanh đáy, hai khung bên hay
khoảng nền (lăn trong khung đang mở thì cuộn danh sách như thường; Ctrl + lăn vẫn là phóng to);
bấm nút của khung đang mở để bung nó ra kín màn hình. Trống tự xoay theo việc đang làm: gõ tìm kiếm → sang Kết quả, xoá hết từ khoá → về
Tổng quan.

Thanh trên cùng có ô tìm kiếm, công tắc **Từ xa** (Tailscale), nền sáng/tối và nút **Excel|Clone** (chỉ tại máy).
Thanh đáy: nút chọn khung (có icon, nút đang mở sáng như đèn ngủ) · nút **Cài đặt** (thiết kế,
tốc độ lăn, hình học trống, độ trong, làm mờ — xem mục Thiết kế giao diện).

| Khung | Làm gì |
|---|---|
| **Tổng quan** | Mở app là ở đây: giá trị tồn kho (Giá NK × tổng SL tồn) chung và theo hãng (bấm card hãng → Tồn kho lọc đúng hãng đó), số Việc cần xử lý, cảnh báo *Chưa có Giá List* / *Trùng mã*, biểu đồ Trạng thái tồn kho, lần clone gần nhất |
| **Kết quả** | Danh sách mã + tên · thông số · Giá List; sáu ô lọc (hãng, nhóm, series, trạng thái, ô trống, sắp xếp); bấm dòng mở card chi tiết (giá, đóng gói, lịch sử, việc liên quan, icon copy từng mục). **Xuất** `.xlsx` có bảng chọn cột |
| **Lịch sử** | Mọi lần clone và sự kiện của từng lần: thêm / xoá model, đổi giá trị ở **bảy cột theo dõi** (FOB, % chi phí nhập khẩu, bốn cột % chi phí bán hàng, hệ số giá List), đổi tham số ở dòng 2 (tỷ giá, % chiết khấu) |
| **Tồn kho** | SKU đang có tồn: Hãng · Model · MB · MN · Tổng; ô lọc chữ và lọc theo hãng, nhóm… Đang lọc thì số trên tiêu đề là số mã đã lọc (vd. *Tengen: 40 mã có ô tồn*). Thay đổi tồn ghi vào bảng riêng, xem trong card của từng SKU |
| **Việc** | Việc có trạng thái, ưu tiên, hạn chót, ngày nhắc, nhật ký tiến độ, mã gắn kèm. Nhắc chỉ trong app: Quá hạn · Đến hạn · Sắp hạn (≤ 3 ngày) · Lâu không đụng (≥ 14 ngày). Xoá là xoá thật |
| **BOM** | BOM của khách (Excel, CSV, dán chữ; ảnh/PDF cần Claude; ≤ 20 MB) → bốc mã Tengen tương ứng → `BOM_*.xlsx` có giá và tồn. Luật trong code + **bài học đã duyệt** làm phần chính; bật **Dùng Claude** thì Claude chấm lại dòng chưa chắc và đề xuất bài học chờ duyệt |
| **Review** | Một bảng nhập Model · SL · Giá đang báo (dán từ Excel) cho ba nút; SL trống = 1. **Review** (tra nhiều mã): tối đa 500 dòng, giữ đúng thứ tự, mã không thấy vẫn nằm đúng chỗ, mã trùng **không gộp** (mỗi dòng nhập một dòng kết quả với SL của chính dòng đó; file Xuất mỗi mã một dòng); cột Giá List, Tồn MB / MN / Tổng, SL; bấm dòng mở card; **Xuất** `.xlsx` có bảng chọn cột. **P&L**: Giá trống lấy Giá List → thành tiền, giá vốn, VAT 8%, profit; mã trùng không gộp, giữ thứ tự; xuất `PL_*.xlsx` bằng công thức, không lưu gì. **Đặt hàng** theo sale plan (mã trùng gộp lại, cộng SL): tồn, đang về, KD giữ, bán 3 tháng; mức cần = Plan + 10% bảo hành (làm tròn lên), đèn Đủ khi khả dụng ≥ mức cần, SL đề xuất = mức cần − khả dụng (mã mới = mức cần) → xuất phiếu Đề nghị mua hàng TRÌNH CHIẾU + TRÌNH KÝ, và `check_ERP` khi có mã mới. Ở cả ba kết quả, nút **Xuất** nằm cạnh **Xoá review** ngay đầu bảng |

**Tìm kiếm** không phân biệt dấu, hoa/thường; dấu câu coi như dấu cách — dán nguyên tên mã từ
catalogue là ra. **BOM chỉ có trên máy tính; trong Review, nút P&L, Đặt hàng (và Plan tháng,
Người đề nghị) chỉ có tại máy, cửa sổ không hẹp.**

**Khung BOM với Claude** (không bắt buộc): cài Claude Code ≥ 2.1.259, đăng nhập bằng tài khoản
Claude (`claude auth login`, không dùng API key), rồi bấm **Kiểm tra** trong khung.

**Phím tắt:** `/` nhảy vào ô tìm kiếm · `←` `→` hoặc lăn chuột: xoay trống · `Esc` đóng lớp đang mở.

## Thiết kế giao diện

Nút **Cài đặt** (góc phải thanh đáy) có ô chọn một trong bảy thiết kế, mỗi cái có đủ nền sáng và tối:

| Nhóm | Thiết kế | Nền | Điểm nhận ra |
|---|---|---|---|
| Sakura | **Kính hoa** (mặc định) | vườn anh đào | cành hoa góc panel, cánh hoa chạy quanh viền panel đang mở, đèn nút thở chậm |
| Sakura | **Hoàng hôn** | vườn anh đào | tông cam hoàng hôn (chữ nhấn, đèn nút, vệt sáng đều cam), cánh hoa rơi, vệt sáng chạy quanh viền |
| Steampunk | **Vàng kim** | xưởng đồng thau | tông vàng kim: khung vàng có đinh tán, bánh răng quay, nút chính và đèn nút vàng, đèn thở chậm, chữ tiêu đề Playfair Display |
| Steampunk | **Ánh trăng** | xưởng đồng thau | khung bạc, vòng thiên văn, vệt sáng chạy quanh viền, chữ tiêu đề Playfair Display |
| Thiên hà | **Tinh vân** | dải thiên hà | tông tím: thiên hà xoay và hành tinh có vành ở góc panel, vệt sáng chạy quanh viền, đèn thở chậm, icon hai tông |
| Thiên hà | **Lam tinh** | dải thiên hà | tông xanh biển: hành tinh có hai vệ tinh ở góc panel, bốn ngôi sao trôi quanh viền |
| | **Cơ bản** | lưới 24 px và 120 px | đen và trắng tuyệt đối: nền, panel, card cùng một màu, tách nhau bằng viền; nút và icon panel theo màu chữ, chỉ màu có nghĩa (trạng thái, hãng, card Việc) giữ nguyên |

Id của thiết kế (giá trị `ui.design`, tên file trong `public/designs/`): `kinh`, `hoanghon`,
`dongthau`, `anhtrang`, `tinhvan`, `lamtinh`, `coban`. **Vàng kim** dùng id `dongthau` của tên cũ *Đồng thau* (đổi tên
ngày 23/11/2026) để thiết kế đã lưu không bị mất.

Cùng trong Cài đặt: **Lăn chuột đổi tab** 5 mức (Chậm · Vừa · Nhanh · **Rất nhanh** (mặc định) ·
Tức thì; ẩn trên điện thoại), bốn thanh hình học trống, Trong suốt, Làm mờ. **Mặc định** đưa về
Kính hoa, mức 4, đục, không mờ, hình học mặc định (trên điện thoại không đụng hình học và tốc độ
lăn — đó là cấu hình của máy tính). Thiết kế và mức lăn lưu như mọi setting giao diện
(`ui.design`, `ui.wheelSpeed`), máy khác mở qua Tailscale thấy cùng thiết kế. Máy bật *giảm chuyển
động* thì mọi chuyển động mới đứng yên.

**Nơi đặt file:**

- `frontend/src/design/designs.ts` — danh sách thiết kế: tên, nhóm, file CSS, ảnh nền, hoạ tiết,
  kiểu chuyển động, có khung kim loại không, kiểu icon. Phần không phải màu nằm hết ở đây.
- `frontend/public/designs/<id>.css` — toàn bộ màu của một thiết kế: chỉ ĐỊNH NGHĨA LẠI token
  của `styles/tokens.css`, kẹp dưới `:root[data-design="<id>"]` (và `[data-theme="dark"]` cho
  nền tối). App chỉ tải file của thiết kế đang chọn; file hỏng hay tải quá 1,5 s thì báo lỗi và
  giữ thiết kế cũ (lúc mở app thì vẽ bằng Cơ bản).
- Cơ bản không có file: màu của nó là khối `:root[data-design="coban"]` ở cuối `styles/tokens.css`, nằm trong CSS chính
  nên luôn có sẵn để rơi về. Bảng ở đầu `tokens.css` là phần mọi thiết kế kế thừa.
- Cơ chế (đèn nút, hoạ tiết, khung, lớp chuyển động) nằm trong CSS gốc, chạy theo token:
  `cockpit/drum.css` (đèn), `components/khung.css` + `KhungTrangTri.tsx` (hoạ tiết, khung kim
  loại), `cockpit/chuyendong.css` + `LopChuyenDong.tsx` (viền chuyển động), `design/icons.tsx`
  (icon bảy khung).
- Ảnh nền ở `frontend/public/bg/` (`sakura.webp`, `steampunk.webp`, `thienha.webp`); phông Playfair Display ở
  `frontend/public/fonts/` (giấy phép OFL kèm theo).
- Nền sáng/tối đặt bằng một script ngắn trong `<head>` của `frontend/index.html` và `frontend-autozalo/index.html`, ngay sau
  chỗ server nhúng setting. Đừng dời vào JS của app: trình duyệt vẽ khung hình đầu khi CSS vừa về, muộn hơn là nền tối
  nháy sáng. Cửa sổ exe cũng tô đen khi đang dùng nền tối (`nen_toi` trong `rust/src/desktop/mod.rs`).

**Thêm một thiết kế:** thêm một dòng vào `DESIGNS`, id vào `DESIGN_IDS` và `NHOM_CAI_DAT` (để hiện trong ô chọn)
→ tạo `public/designs/<id>.css` định nghĩa lại token cho nền sáng và tối (ảnh nền tối thì đặt cả `--mark-tx`,
`--mark-tx-2` thành chữ sáng — chữ thương hiệu góc trên trái nằm thẳng trên ảnh) → thêm ô màu xem trước: ba token
`--sw-<id>-a/-b/-line` trong `tokens.css`, lớp `.swt--<id>` trong `cockpit/sizedial.css` → thêm id vào
danh sách `ui.design` của server (`rust/src/ui_settings.rs`, rồi `build.bat`; thiếu thì chọn
thiết kế đó không lưu được) → `npm test` và `cargo test`: test kiểm file có đủ khối, chỉ đè token
đã khai báo, chữ đạt tương phản 4,5:1, không gọi mạng, server nhận đủ id.

Spec: `docs/superpowers/specs/2026-11-21-thiet-ke-giao-dien-design.md` (cơ chế, Sakura, Steampunk),
`docs/superpowers/specs/2026-12-30-trang-man-va-thiet-ke-design.md` (Cơ bản đen trắng, ô chọn, Thiên hà).

## Từ xa và điện thoại

Công tắc **Từ xa** chạy `tailscale up` + `tailscale serve --bg 8760`; nút copy bên cạnh chép
link `https://<tên-máy>.<mạng>.ts.net` để mở trên máy/điện thoại đã bật Tailscale cùng tài
khoản. Cần cài và đăng nhập Tailscale trước, bật MagicDNS + HTTPS trong trang quản trị.
**Tắt công tắc (hoặc Thoát hẳn khi đang chia sẻ) là `tailscale down`** — Tailscale trên máy
này ngắt hẳn.

Màn hình ≤ 700px tự chuyển bố cục điện thoại: một khung lấp màn; nút chọn khung ở đáy mở danh
sách khung bật lên phía trên; không có lăn chuột đổi khung và lớp chuyển động; Cài đặt chỉ còn
Thiết kế, Trong suốt, Làm mờ. Từ xa dùng được tra cứu, Lịch sử, Tồn kho, Việc, nút Review của
khung Review. Nút **Excel|Clone**, Xuất file, BOM, P&L, Đặt hàng và công tắc Từ xa chỉ hiện tại máy.

---

## Dữ liệu và sao lưu

| Thứ | Chỗ | Dựng lại được? |
|---|---|---|
| Danh mục, lịch sử thay đổi, setting giao diện (`ui.*`) | `data/productplanner.db` | Danh mục: có (clone lại). Lịch sử, setting: không |
| Việc và nhật ký | `data/todo.db` | **Không** |
| Lần bốc BOM, bài học | `data/bom.db` | **Không** |
| Lần xuất phiếu đặt hàng | `data/dat_hang.db` | **Không** |
| Workflow, lịch, lịch sử chạy và cài đặt FlowDeck | `data/flow.db` | **Không** |
| Sự kiện, nhật ký gọi và cài đặt AutoZalo | `data/autozalo.db` | **Không** (sự kiện chỉ giữ 30 ngày) |
| Dữ liệu đồng bộ từ điện thoại của AutoZalo (`syncMessages`) | `data/autozalo.db` (bảng `dong_bo*`) | **Không** (điện thoại không còn tin thì không lấy lại được) |
| Bản sao `autozalo.db` trước khi gộp tin trùng (tạo một lần khi lên schema 3) | `data/_backup/autozalo-<yyyymmdd-HHMMSS>.db` | Chỉ để khôi phục; xoá được khi dashboard đã chạy ổn |
| Bản sao `flow.db` trước khi gỡ clone định kỳ (tạo một lần khi nâng cấp) | `data/_backup/flow-<yyyymmdd-HHMMSS>.db` | Chỉ để khôi phục; xoá được khi FlowDeck đã chạy ổn |
| Cache của cửa sổ, lựa chọn hiển thị của FlowDeck (nền, độ rộng hai cột, khung console) | `%LOCALAPPDATA%\ProductPlanner\WebView2`, ngoài thư mục project | Có: app tự tạo lại, FlowDeck về hiển thị mặc định |
| File đã xuất | `outputs/`: `ketqua-`, `BOM_<tên>_`, `DNMH_TrinhChieu_`, `DNMH_TrinhKy_`, `check_ERP_`, `PL_` + `YYMMDD.xlsx` (trùng tên thì thêm `-2`, `-3`, không ghi đè) | — |

**Sao lưu:** chuột phải icon khay → **Thoát hẳn**, rồi copy cả thư mục `data/` đi chỗ khác.
Lúc app còn chạy, phần ghi gần nhất nằm trong file `-wal` — copy riêng file `.db` là thiếu.
**Khôi phục:** thoát hẳn rồi chép đè trở lại.

Bản này chỉ mở `productplanner.db` phiên bản 6 (bản hiện tại). DB sao lưu từ phiên bản cũ
hơn không mở được nữa (trước đây nâng cấp bằng bản Python, nay đã gỡ).

---

## Cấu trúc thư mục

```
productplanner/
├── ProductPlanner.exe   bản chạy — build.bat tạo ra, không vào git
├── build.bat            build exe
├── assets/              file app đọc lúc chạy: mẫu phiếu Đặt hàng, lời dặn Claude cho BOM
│                        + icon.ico: icon của exe (nhúng lúc build; đổi icon thì thay file rồi build lại)
├── rust/                backend
│   ├── src/             mã nguồn
│   └── tests/           test + dữ liệu mẫu (fixtures/)
├── frontend/            mã nguồn giao diện (thiết kế: xem "Thiết kế giao diện")
├── web/                 giao diện đã build — exe phục vụ thư mục này
├── frontend-flowdeck/   mã nguồn FlowDeck (bộ phụ thuộc riêng)
├── web-flowdeck/        giao diện FlowDeck đã build
├── frontend-autozalo/   mã nguồn AutoZalo (bộ phụ thuộc riêng)
├── frontend-chung/      mã dùng chung ba giao diện: hiệu ứng chuyển app, canh trang tải lỗi (bộ phụ thuộc riêng, chỉ để test)
├── web-autozalo/        giao diện AutoZalo đã build
├── data/                DB — không vào git
├── outputs/             file đã xuất — không vào git
└── to_delete/           file chờ xoá — không vào git
```

`ProductPlanner.exe` lấy thư mục chứa nó làm gốc: `data/`, `outputs/`, `web/`, `assets/` phải
nằm cạnh exe. File `TodoList.txt` cạnh thư mục `productplanner/` (nếu có) được nhập vào khung
Việc đúng một lần, lúc `todo.db` được tạo lần đầu.

## Dòng lệnh

```
ProductPlanner.exe                    mở cửa sổ app
ProductPlanner.exe --hidden          khởi động ẩn ở khay
ProductPlanner.exe nhap-flowdeck ["<thư mục data cũ>"]
                                      nhập workflow, lịch, lịch sử từ FlowDeck cũ
ProductPlanner.exe server             chỉ chạy server, không cửa sổ
ProductPlanner.exe thu-claude-bom     thử gọi Claude thật cho khung BOM, ghi kết quả vào outputs/
ProductPlanner.exe lam-sach-mau "<mẫu TRÌNH CHIẾU>.xlsx" "<mẫu TRÌNH KÝ>.xlsx"
                                      tạo lại hai file mẫu trong assets/ khi phòng ban đổi mẫu phiếu
```

Các tuỳ chọn chung gồm `--debug`, `--data <thư mục>`, `--out <thư mục>` và `--port <cổng>`.

---

## Phát triển

```bash
cd rust && cargo test                  # backend
cd frontend && npm ci && npm test      # giao diện (Node 20+)
cd frontend && npm run build           # build giao diện → web/ (commit cả web/)
cd frontend && npm run dev             # cổng 5199; /api chuyển về app đang chạy ở cổng 8760
cd frontend-flowdeck && npm ci && npm test
cd frontend-flowdeck && npm run build   # → web-flowdeck/ (commit cả bản build)
cd frontend-flowdeck && npm run dev     # cổng 5198; /api → 8760
cd frontend-autozalo && npm ci && npm test
cd frontend-autozalo && npm run build   # → web-autozalo/ (commit cả bản build)
cd frontend-autozalo && npm run dev     # cổng 5197; /api → 8760
cd frontend-chung && npm ci && npm test   # mã dùng chung; sửa ở đây thì build lại cả ba giao diện
```

AutoZalo đối chiếu với chính zca-js @7d514b9: `rust/cong-cu/autozalo/oracle/` dựng zca-js
(`./dung_zca.sh /tmp/zca && npm ci`) rồi sinh fixture trong `rust/tests/fixtures/autozalo/`
(`ZCA_DIST=/tmp/zca/dist node sinh_vector.mjs`, `sinh_khung.mjs`, `sinh_yeu_cau.mjs a` / `b`, `sinh_p5.mjs <phần>`). Mẫu danh
mục của giao diện (`frontend-autozalo/src/test/danh_muc.json`) là đầu ra thật của route; port thêm hàm
thì ghi lại bằng `CAP_NHAT_MAU=1 cargo test --test autozalo_api mau_danh_muc`.

Không sửa tay file trong `web/` — lần build sau ghi đè hết. Bộ test backend chạy trên Linux
(môi trường phát triển); phần chỉ có trên Windows (cửa sổ, khay) được kiểm biên dịch bằng
`rust/kiem-windows.sh`. Hai bài test tính lại công thức Excel tự bỏ qua khi máy không có
LibreOffice.

| Muốn sửa | Mở |
|---|---|
| Cột đọc từ Excel, cột theo dõi lịch sử, tên cũ của cột | `rust/src/columns.rs` |
| Chọn và kiểm file nguồn, clone, so sánh thay đổi | `rust/src/clone.rs` (route `source_pick` ở `api.rs`); nút **Excel\|Clone**: `frontend/src/components/NutClone.tsx` |
| Route API (`POST /api/<tên>`), route chỉ-tại-máy | `rust/src/api.rs` |
| Server, kiểm Host / Origin / Content-Type, phục vụ `web/` | `rust/src/server.rs` |
| Cấu trúc DB | `rust/src/db.rs`, `rust/src/sql/schema_v6.sql` |
| Tìm kiếm, tra nhiều mã (nút Review) · Lịch sử · Tồn kho · Tổng quan | `rust/src/search.rs`, `history.rs`, `stock.rs`, `overview.rs` |
| Đọc / ghi Excel, nút Xuất | `rust/src/excel/`, `rust/src/export.rs` |
| Khung Việc (ngưỡng nhắc, phân nhóm) | `rust/src/todo.rs` |
| Khung BOM: khớp mã · gọi Claude · bài học cài sẵn | `rust/src/bom/khop.rs`, `claude.rs`, `bai_hoc_san.json`; lời dặn: `assets/bom/loi_dan/` |
| Khung Review: Đặt hàng · P&L | `rust/src/dat_hang/`, `rust/src/pl.rs`; mẫu phiếu: `assets/dat_hang/mau/`; giao diện: `frontend/src/features/review/` |
| Cửa sổ, khay, một-bản-chạy | `rust/src/desktop/` |
| Tailscale | `rust/src/tailscale.rs` |
| AutoZalo: route, khoá, giới hạn, nối Chrome, nghe sự kiện, `autozalo.db` | `rust/src/autozalo/` (`api.rs`, `khoa.rs`, `gioi_han.rs`, `chrome.rs`, `nghe.rs`, `kho.rs`) |
| AutoZalo: kênh gửi WebSocket · tab Zalo riêng · đồng bộ từ điện thoại | `rust/src/autozalo/kenh_ws.rs` · `chrome.rs`, `nen.rs` · `ham/dong_bo.rs`, `dong_bo_tab.rs` + `js/zproto.js` (libzproto trong tab), `dong_bo_proto.rs` (zstd, protobuf) |
| AutoZalo: các hàm zca-js đã port · danh mục 173 hàm | `rust/src/autozalo/ham/` · `rust/src/autozalo/danh_muc.json` |
| Giao diện AutoZalo | `frontend-autozalo/src/` |
| Hiệu ứng chuyển app: nhịp, skeleton, số chạy, icon bay | `frontend-chung/chuyen-app/` (`nhip.ts` mốc thời gian, `canhOut.ts`, `canhIn.ts`); đánh dấu ở component từng app, `frontend/src/components/Vfx.tsx` |
| Trang không tải được: tự tải lại, thông báo · chỗ đặt hồ sơ WebView2 | `frontend-chung/chuyen-app/canhTai.ts` · `ho_so_webview2` trong `rust/src/paths.rs` |
| Setting giao diện được lưu (`ui.*`: khoá nào, giá trị nào hợp lệ) | `rust/src/ui_settings.rs` |
| Thiết kế giao diện: danh sách · màu từng thiết kế · token gốc | `frontend/src/design/`, `frontend/public/designs/`, `frontend/src/styles/tokens.css` |
| Trống xoay, thanh chọn, lăn chuột, Cài đặt | `frontend/src/cockpit/` |
| Giao diện | `frontend/src/` (xem `frontend/README.md`) |

Backend được viết lại 1-1 từ bản Python (11/2026) và đã đối chiếu trên dữ liệu thật trước
khi chuyển. Module `rust/src/py/` giữ các quy tắc định dạng số/chữ của bản cũ để dữ liệu cũ
(mã băm dòng, nhật ký thay đổi) vẫn khớp — đừng "dọn" nó. Chú thích trong mã nhắc `app/…py`,
`tests/test_…py`, `rust/parity/…` là file của bản
cũ — không còn trong project, chỉ xem được trong lịch sử git.
