# AutoZalo — gắn cứng tab Zalo, bỏ bù tin lỡ (thiết kế ngắn)

Ngày: 2026-12-15 · Thay hướng P5 "bù tin lỡ" (phiếu nghiệm thu P5 mục 4.4 trượt).

## Vì sao

Cổng 2.5 (`bu_thu_510.json`) cho thấy hàng đợi 510 là hàng đợi *giao*: tin 1-1 đã giao cho tab Zalo Web đang mở thì
bị `evict`, không lấy lại được. Bù chủ động từ mốc vì vậy không bù được trường hợp chính (app tắt, tab vẫn mở).
Hướng mới: **không để tab Zalo sống khi AutoZalo không nghe** — khi đó không có tin lỡ. Tin dồn trong lúc không có
tab nào nằm nguyên trong hàng đợi; tab mới mở thì chính Zalo Web kéo về, AutoZalo nghe được nếu gắn vào tab trước
khi trang tải.

## Mục tiêu

1. AutoZalo tắt (app Thoát hẳn, Windows tắt máy) → đóng tab Zalo **trước**, rồi mới ngắt CDP.
2. Tab Zalo đóng (người dùng, Chrome tắt) → AutoZalo ngắt như hiện tại, **không tự mở lại**; chờ bấm Kết nối.
3. Tab Zalo chỉ do AutoZalo mở: không gắn vào tab người dùng tự mở; đóng các tab `chat.zalo.me` / `id.zalo.me`
   khác (sót sau crash, người dùng mở thêm) khi AutoZalo mở tab và trong lúc AutoZalo đang giữ tab.
4. Gỡ hẳn tính năng bù tin lỡ (`bu_tin.rs`, công tắc `bu.bat`, mốc `bu.moc.*`, dòng "bù" trên khay và thanh trạng
   thái, test, cổng P5 về mốc/bù, tài liệu).

## Không làm

- Không thêm nút bật/tắt AutoZalo mới. (16/12: đã duyệt nút ngắt — xem `2026-12-16-autozalo-dashboard-design.md`)
- Không mở Chrome tự động (giữ luật cũ: chỉ mở khi bấm Kết nối/Đăng nhập).
- Không đọc IndexedDB của tab, không dùng `syncMessages` để bù.
- Không xoá dữ liệu cũ trong DB: khoá `bu.bat`, `bu.moc.*` còn sót thì bỏ qua.

## Phản mục tiêu

- Đóng tab Zalo mà người dùng đang dùng ngoài lúc AutoZalo mở/giữ tab của nó.
- Tự mở lại tab sau khi người dùng chủ động đóng.
- Thoát app bị treo vì chờ Chrome (đóng tab có hạn ngắn, lỗi thì bỏ qua).

## Các cách đã cân nhắc

1. **Gắn tab với vòng đời AutoZalo + nghe từ trước khi trang tải (chọn).** Không cần mốc, không gửi khung lạ; tin
   dồn lúc không có tab được Zalo Web tự kéo về và AutoZalo bắt được từ câu trả lời 510/511/610/611.
2. Đọc IndexedDB của tab khi nối lại: bù được cả lúc app tắt mà tab mở, nhưng phụ thuộc lược đồ nội bộ của Zalo Web.
3. `syncMessages` từ điện thoại: nặng, cần điện thoại xác nhận.

Chọn 1 (người dùng duyệt 2026-12-15).

## Thiết kế

**Tab riêng.** `Trong.tab` chỉ nhận tab AutoZalo tự tạo. Mở tab: `Target.createTarget about:blank` (nền) → gắn
(flatten) → `Page.enable`, `Network.enable` → `Page.navigate https://chat.zalo.me/`. Trước khi mở, đóng mọi target
`page` ở `chat.zalo.me` hoặc `id.zalo.me` khác (`Target.closeTarget`). Bỏ đường gắn vào tab có sẵn (`tim_tab`).

**Đệm khung trước khi có ngữ cảnh.** Sự kiện `Network.webSocket*` của phiên tab đến khi chưa có `BoNghe` được giữ
trong bộ đệm (tối đa 5000); dựng xong ngữ cảnh thì cho bộ nghe xử lý bộ đệm trước rồi mới tới khung sống. Nhờ vậy bắt
được khung khoá đầu tiên và câu trả lời hàng đợi Zalo Web tự xin lúc mở. Mất tab / rời chat thì bỏ bộ đệm. Tự tải lại
khi thiếu khoá giữ làm dự phòng.

**Câu trả lời 510/511/610/611.** App luôn tách thành sự kiện `message`/`undo`/`reaction` từng cái (chống trùng như
mọi sự kiện), đánh dấu `du_lieu.tin_cu = true`, tóm tắt tiền tố `Tin cũ: ` (`BoNghe::dat_tach_tin_cu(true)`; mặc định
của `BoNghe` vẫn phát `old_messages`/`old_reactions` như zca-js để giữ test đối chiếu). Bỏ mọi theo dõi mốc. Hàm port
`requestOldMessages`/`requestOldReactions` giữ nguyên (đồng bộ với zca-js), nhãn đổi "Tin cũ (…)".

**Khi nào mở tab.**
- Vòng nền: mỗi lần chạy app được tự mở **một lần** (khi Chrome Automating đang chạy; không mở Chrome). Mở được rồi thì
  hết quyền tự mở cho tới lần chạy app sau.
- Kết nối / Đăng nhập: chưa có tab riêng → đóng tab Zalo khác, mở tab riêng (mở Chrome nếu cần, như cũ).
  *Sửa 15/12/2026 sau nghiệm thu 8.6:* Kết nối vừa mở Chrome thì chạy Zalo trên tab trống Chrome mở sẵn (`about:blank`,
  `chrome://newtab/`…), không có thì mở tab mới ở phía trước (`mo_tab_tren_tab_trong`) — tab nền tải Zalo Web khi tab
  đang hiện không phải Zalo bị đòi "Kích hoạt". Chrome đã chạy sẵn thì giữ tab nền.
- *Thêm 15/12/2026:* tab có ngữ cảnh mà chưa có socket Zalo → trạng thái `dang_ket_noi` (trước đây báo nhầm "đang
  nghe"). Vòng nền dò hộp Kích hoạt 5 s một lần khi chưa có socket (`.zl-modal` đang hiện, nút
  `.zl-modal__footer__button` "Kích hoạt", lời "Tab khác"/"quá lâu"; soi trên Zalo Web thật 15/12) → `can_kich_hoat`.
  App không tự bấm.
- Mất tab (đóng tay, Chrome tắt): ngắt, trạng thái "chưa kết nối", không tự mở lại.

**Giữ độc quyền.** Đang giữ tab riêng mà có target `page` khác vào `chat.zalo.me`/`id.zalo.me`
(`Target.targetCreated`/`targetInfoChanged`) → đóng target đó.

**Tắt.** `TrangThaiAutoZalo::dong_tab_rieng()`: `Target.closeTarget` tab riêng, hạn 2 s, lỗi bỏ qua. Gọi trong
`server::stop` trước `dong_ket_noi`, và trong `khi_tat_may` (WM_ENDSESSION) trước các bước khác. Crash: tab sót bị
đóng ở lần mở tab tiếp theo.

## Để người làm quyết

Tên hàm, cách tổ chức test, câu chữ trạng thái/tài liệu, việc cập nhật phiếu nghiệm thu và spec P5.
