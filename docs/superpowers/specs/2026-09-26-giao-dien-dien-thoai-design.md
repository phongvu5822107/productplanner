# Giao diện điện thoại (responsive) — Design

Ngày: 2026-09-26 · Trạng thái: đã duyệt trong chat (phương án A, hướng responsive)

## Mục tiêu

Trên điện thoại làm được MỌI việc như máy tính, trừ Xuất file. Luôn vừa màn
hình, không cuộn ngang, chữ đọc được, nút bấm trúng bằng ngón tay.

## Hiện trạng đo ở 390px

Header tràn (ô tìm kiếm co về 0px, Clone bị cắt); trống 3D làm trang rộng
2.549px nên card chi tiết mở ra ngoài màn hình; nút chỉnh đè thanh chuyển
khung; bảng Tồn kho 5 cột chật; 6 ô lọc chiếm ~¼ màn.

## Nguyên tắc

- **Responsive, không scale cả giao diện.** Bố cục sắp xếp lại, chữ và nút giữ
  cỡ thật.
- **Một bộ giao diện.** Cùng component; chế độ phẳng = nhánh nhỏ trong JS +
  CSS theo điểm ngắt.
- **Điểm ngắt duy nhất: bề ngang khung nhìn ≤ 700px** (`useNarrow()` đọc
  `matchMedia('(max-width: 700px)')`, CSS dùng cùng con số). Theo bề ngang,
  không dò loại máy: cửa sổ máy tính kéo hẹp cũng chuyển phẳng.

## Thiết kế (≤ 700px)

1. **Thanh trên hai hàng.** Hàng 1: logo, nút tra nhiều mã, (công tắc Từ xa —
   bỏ chữ, tự ẩn khi xem từ xa), đổi nền, Clone chỉ icon (aria-label giữ
   "Clone ngay"/"Đang clone…"). Hàng 2: ô tìm kiếm rộng hết màn.
2. **Chế độ phẳng.** Drum ép chế độ bung (đã có sẵn): mặt trước phẳng, lấp kín,
   các mặt khác `inert`; sân khấu `overflow: hidden`. Không còn cuộn ngang.
   Không render SizeDial (hình học 3D vô nghĩa khi phẳng). Bấm nút của khung
   đang mở không làm gì (không có "bung/thu" khi đã phẳng).
3. **Tab dưới đáy.** 4 nút chia đều bề ngang, cao 44px, chừa thanh home iPhone
   (`env(safe-area-inset-bottom)`; `viewport-fit=cover` trong index.html).
4. **Ô lọc gom sau nút "Lọc · n"** (n = số bộ lọc đang bật, không tính Sắp).
   Bấm → tấm trượt từ dưới lên (`role="dialog"`) chứa đủ 6 ô, một cột, nút Xong.
   Áp cho Kết quả và Tồn kho.
5. **Card chi tiết** thành tấm toàn màn trượt từ dưới, nút đóng 40px.
6. **Nút Back của điện thoại** đóng tấm đang mở (card, tấm Lọc) thay vì rời
   trang: `useBackClose(open, onClose)` đẩy một mục history khi mở, nghe
   `popstate`; đóng bằng nút thì tự `history.back()` mục đó. Chỉ ở chế độ hẹp.
7. **Tồn kho:** bảng thành dòng card bằng CSS (giữ nguyên markup `<table>`):
   Model đậm + hãng ở dưới, bên phải MB · MN · **Tổng**; ẩn hàng tiêu đề cột
   (sắp xếp qua ô Sắp trong tấm Lọc). Ô lọc chữ xuống hàng riêng, rộng hết.
8. **Kết quả / Tra nhiều mã:** không có nút Xuất, không có ô tick, không có
   "Chọn tất cả" (tick chỉ phục vụ xuất). Nút Xoá giữ.
9. **Tổng quan:** giữ bento 2 cột; biểu đồ Trạng thái dùng bản hẹp đã có.
10. **Chạm & chữ:** nút/dòng ≥ 44px; ô nhập chữ 16px (iPhone không tự phóng).

Trên 700px: **không đổi gì** — mọi test hiện có phải xanh nguyên trạng.

## Kiểm thử

- Vitest (giả lập hẹp bằng `matchMedia`): chế độ phẳng không có SizeDial, mặt
  không-trước `inert`; tab bấm được; nút Lọc mở tấm với đủ 6 ô, đếm n; không có
  Xuất/tick; Back (`popstate`) đóng card và tấm Lọc; đóng bằng nút gọi
  `history.back`.
- Quét nguồn (Python): `viewport-fit=cover`; điểm ngắt 700px ở CSS khớp
  `useNarrow`; ô nhập 16px trong khối hẹp.
- Ảnh chụp tự động 390px và 360px, sáng/tối, cả 4 khung + card: `scrollWidth`
  không vượt bề ngang, card nằm trọn trong màn.

## Ngoài phạm vi

Co giãn liên tục trống 3D cho tablet/màn lớn; tải file xuất về điện thoại; cử
chỉ vuốt đổi khung.
