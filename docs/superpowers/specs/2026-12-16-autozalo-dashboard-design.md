# AutoZalo — dashboard thống kê (thiết kế lại giao diện)

Ngày: 2026-12-16 (cập nhật lần 2 cùng ngày: gộp tin trùng, nút ngắt, chỉ đếm tin nhận, bảng tên nhóm)
· Mẫu duyệt: artifact "AutoZalo dashboard" (<https://claude.ai/artifact/RynnKB44Mk6fNozT56Nz4g>): artboard `Main`
(sáng), `Dark` (tối). Thay cho mẫu cũ `2026-12-04-autozalo-mau-giao-dien.html`.

## Vì sao

Từ nay AutoZalo dùng chủ yếu để:

1. luôn nghe và ghi sự kiện Zalo vào `autozalo.db`;
2. xem thống kê tin nhắn theo cá nhân và nhóm trên một dashboard;
3. (sau này) cho một agent đọc DB để trả lời yêu cầu/câu hỏi khi bật nhóm hàm gửi tin.

Giao diện hiện tại là bàn thử hàm zca-js: ba cột (danh sách hàm, form, kết quả/nhật ký), dải sự kiện dưới, và
nút **Kết nối** nhỏ ngang hàng năm nút khác trên thanh trên. Thiết kế mới đặt trạng thái nghe và nút Kết nối ở
giữa, thống kê xung quanh, còn bàn thử hàm lùi vào nút **Hàm zca-js**. Cùng đợt này, DB tự gộp tin trùng để số
thống kê và dữ liệu cho agent sau này không bị lặp.

## Mục tiêu

1. Dashboard bento theo mẫu: hàng trên ba cột, hàng dưới bảng Sự kiện trực tiếp rộng hết trang.
2. Ô **Kết nối** ở giữa, nút tròn lớn:
   - nhãn và hành động đổi theo trạng thái nghe, luôn rõ bước tiếp theo;
   - khi đang nghe, bấm nút để **ngắt**, và ngắt thì đóng tab Zalo.
3. Số liệu đúng:
   - chỉ đếm **tin nhận** (không gồm tin tài khoản tự gửi);
   - tính theo **giờ gửi thật** (`data.ts`).
4. DB **tự gộp tin trùng**: hai dòng tin cùng nội dung, cùng giờ gửi, cùng người gửi chỉ giữ một. Áp dụng cho tin
   mới và cả dữ liệu đang có.
5. Tên nhóm hiện trên dashboard lấy từ một **bảng tên nhóm** (groupID → tên) trong Cài đặt. Bảng có nút tự lấy tên
   bằng `getGroupInfo`. DB sự kiện vẫn chỉ lưu groupID.
6. Phong cách Soft UI, ba lớp vẽ: nền động (three.js) / thông tin / lớp phủ kim loại (three.js).
7. Có bản sáng và bản tối.
8. Chuyển app bằng icon AutoZalo, giống Product Planner và FlowDeck (đã làm ngày 16/12).
9. Mọi chức năng đang có vẫn dùng được:
   - thử hàm, nhật ký gọi;
   - cài đặt và mở khoá, cập nhật zca-js;
   - dữ liệu đồng bộ;
   - lọc sự kiện, xem JSON sự kiện.

## Không làm

- **Agent trả lời** (mục 3 ở trên): đặc tả riêng sau. Ô Agent trong các mẫu đầu đã bỏ.
- Không tự mở Chrome, không tự kết nối khi mở app (giữ luật 15/12: chỉ khi bấm Kết nối/Đăng nhập).
- Không đổi thời hạn giữ dữ liệu (30 ngày / 50.000 sự kiện, `kho::don_dep`).
- Không lưu tên nhóm hay tên người vào `autozalo.db`.
- Không sửa tên nhóm bằng tay trong bảng tên nhóm, chỉ lấy tự động (anh chỉ yêu cầu nút lấy tự động).
- Không đưa dữ liệu đồng bộ từ điện thoại (`dong_bo_tin`) vào thống kê.
- Không gộp các loại sự kiện khác ngoài `message`. `undo` và `reaction` giữ cách chống trùng hiện có.
- Không đổi Product Planner, FlowDeck.

## Phản mục tiêu

- Gộp nhầm hai tin thật khác nhau (ví dụ hai lần nhắn "ok" liền nhau).
- Gộp mà không có bản sao lưu DB để khôi phục.
- Bấm nhầm một lần vào nút đang nghe là mất nghe.
- Lớp nền hoặc lớp kim loại làm chậm app, che chữ hoặc chặn bấm vào nội dung.
- Số trên dashboard lệch số trong DB: đếm trùng, đếm cả tin tự gửi, hoặc lấy giờ ghi làm giờ gửi.
- Mất một chức năng đang có (danh sách ở mục tiêu 9).
- AutoZalo tự gọi Zalo mà không do anh bấm (tên nhóm chỉ lấy khi bấm nút).

## Hiện trạng dữ liệu (đo trên `data/autozalo.db` ngày 15/12)

- 1.862 dòng `message` nhưng chỉ **1.487 tin thật**. 375 dòng trùng đều ghi lúc 11:46 ngày 14/12 (lần chạy bù tin
  lỡ, đã gỡ), trước khi có bảng chống trùng `da_thay`.
- Gộp theo khoá mới (người gửi `data.uidFrom` + giờ gửi `data.ts` + nội dung `data.content`) cũng ra đúng 1.487
  nhóm, trùng khớp với cách đếm theo `msgId`. Không có nhóm nào cùng khoá mà khác `msgId`, tức là trên dữ liệu
  hiện có không gộp nhầm. Ba trường này có ở mọi dòng `message`.
- `data.content` có ba kiểu: chuỗi (1.476 dòng), đối tượng (377, tệp/ảnh/sticker…), mảng (9).
- Trong 1.487 tin, 796 tin do chính tài khoản gửi (`isSelf = true`, `uidFrom` là uid của tài khoản).
  **Tin nhận: 691**, trong 32 hội thoại (23 cá nhân, 9 nhóm). Ngày 15/12 có 65 tin nhận. Top 3 nhóm theo tin
  nhận: 45, 17, 10.
- `data.ts` (giờ gửi, ms, kiểu chuỗi) có ở mọi `message`, `reaction`, `typing`, `undo`. Không có ở
  `delivered_messages`, `seen_messages`, `closed`, `connected`, `old_messages`… 1.233 tin ghi trễ hơn 10 phút.
- Tin đến có `data.dName` (tên người gửi). DB không có tên nhóm.
- Số trong mẫu artifact là số thô ngày 15/12. Giao diện thật lấy số từ API ở mục 10.

## Các cách đã cân nhắc

**Lấy số thống kê**

1. **Tính thẳng bằng SQL trên `az.su_kien` mỗi lần cần**, dùng `json_extract` lấy `ts`, `isSelf`, `msgId`.
   Không thêm cột. Tối đa 50.000 dòng nên một lần tính cỡ vài chục ms. **Chọn** (tôi quyết).
2. Thêm cột `msg_id`, `ts_gui`, `tu_toi` vào `su_kien`, có index. Nhanh hơn nhưng cần sửa đường ghi và điền ngược.
   Đáng làm khi agent cần giữ dữ liệu lâu hơn 30 ngày.
3. Bảng tổng hợp theo ngày cập nhật dần: nhanh nhất nhưng dễ lệch khi `don_dep` xoá dữ liệu cũ.

**Gộp tin trùng**

1. **Chặn lúc ghi bằng khoá trong `da_thay`, cộng một lần gộp dữ liệu cũ khi nâng schema.** Dùng đúng cơ chế
   chống trùng đang có (`kho::khoa_trung` / `ghi_lo`). **Chọn** (tôi quyết).
2. Ghi hết rồi định kỳ quét và xoá trùng: đơn giản hơn lúc ghi, nhưng dashboard và poll vẫn thấy dòng trùng
   trong khoảng giữa hai lần quét.
3. Unique index trên khoá tính sẵn: cần thêm cột khoá vào `su_kien` (đổi bảng), và lỗi ràng buộc làm hỏng cả lô ghi.

**Vẽ ba lớp**: anh đã chọn three.js. Phương án chỉ dùng CSS (gradient, box-shadow) có sẵn trong mẫu, dùng làm
đường lui khi máy không có WebGL.

## Phần anh đã quyết (16/12)

- **Bố cục**:
  - hàng trên: cột trái (2 ô số + **Sự kiện đã ghi**), giữa (**Kết nối**), phải (**Tin theo ngày** gộp
    **Top 3 nhóm nhiều tin nhất**);
  - hàng dưới: **Sự kiện trực tiếp** rộng hết trang;
  - đã bỏ: ô Agent, ô Hoạt động theo giờ, ô Cá nhân/Nhóm (số tin), tab Cá nhân trong bảng hội thoại.
- **Thời gian** dùng giờ gửi thật của tin.
- **Số tin** trên dashboard không gồm tin anh tự gửi.
- **Gộp tin trùng tự động** trong DB khi trùng cả nội dung, ngày giờ gửi và người gửi.
- **Ngắt**:
  - bỏ dòng chữ "Bấm để ngắt";
  - nút vẫn ngắt được khi cần, và ngắt thì AutoZalo đóng tab Zalo đang mở;
  - quyết định này thay dòng "Không thêm nút bật/tắt AutoZalo" của spec 15/12.
- **Tên nhóm**:
  - DB chỉ lưu groupID;
  - giao diện có bảng groupID → tên nhóm, chỉ hiện trong Cài đặt;
  - bảng có nút bấm để AutoZalo chạy `getGroupInfo` và tự điền tên;
  - dashboard hiện tên nhóm, chưa có tên thì hiện groupID.
- **Giao diện**:
  - Soft UI, ba lớp: nền / thông tin và biểu đồ / lớp phủ kim loại; dùng three.js;
  - có bản tối (artboard `Dark`);
  - thanh trên: icon AutoZalo (bấm để chuyển app), tên app; bên phải **Đồng bộ**, **Hàm zca-js**, **Cài đặt**;
    không còn nút "Đổi app".

## Thiết kế

### 1. Khung và ba lớp

- **Lớp 1 — nền**: `<canvas>` `position: fixed; inset: 0; z-index: 0`. three.js: `OrthographicCamera`, một
  `PlaneGeometry` phủ màn, `ShaderMaterial`. Nền chuyển màu dọc và ba vệt sáng mờ trôi chậm. Shader mẫu là
  `FS_BG` trong `project/Main.dc.html` (sáng) và `project/Dark.dc.html` (tối) của artifact.
- **Lớp 2 — nội dung** (16/12, sau review: khung cuộn đặt `inset: 22px` — mép trong của dải kim loại — với
  `padding: 14px` và bo 18px, vì `padding` không đẩy được thanh cuộn ra khỏi dải): DOM React, `z-index: 1`, nằm trong một khung cuộn `inset: 0` có `padding: 36px` để nội
  dung và thanh cuộn không bao giờ nằm dưới dải kim loại.
- **Lớp 3 — kim loại**: `<canvas>` `position: fixed; inset: 0; z-index: 2; pointer-events: none`. Viền kim loại
  xước dày 16px quanh cửa sổ (cách mép 6px, bo 30px), có gờ sáng/tối theo hướng sáng trên trái, vệt sáng chạy
  qua, và bóng đổ vào trong. Shader mẫu là `FS_METAL` trong artifact. Độ đậm là hằng trong code (mặc định 1).
- Khung gắn theo cửa sổ (`fixed`), không cuộn theo trang (tôi quyết). Trong mẫu, khung bao cả trang vì
  artboard không có cửa sổ.
- **Hiệu năng**:
  - DPR tối đa 2.
  - Dừng vòng vẽ khi `document.hidden`.
  - Khi `prefers-reduced-motion: reduce`, chỉ vẽ một khung tĩnh.
  - Đổi cỡ theo `ResizeObserver`.
  - Không tạo được WebGL thì bỏ hai canvas, giữ nền CSS gradient, không báo lỗi.
- **three.js**: thêm `three` (và `@types/three`) vào `frontend-autozalo`, chỉ import những lớp cần dùng.

### 2. Bố cục bento

- Lưới 12 cột, khoảng cách 22px, rộng tối đa 1360px, căn giữa.
- **Thanh trên** (12 cột, nổi):
  - Trái: nút chuyển app (mục 13), chữ "AutoZalo", dòng phụ "Ghi sự kiện Zalo · thống kê" (bỏ chữ "agent" cho
    đến khi có agent — tôi quyết).
  - Phải: **Đồng bộ**, **Hàm zca-js** (kèm số file zca-js lệch khi `cap_nhat.so_file > 0`), **Cài đặt**.
- **Hàng trên**, mỗi ô 4 cột:
  - Trái: lưới 2 ô số ở trên, **Sự kiện đã ghi** ở dưới, giãn cho bằng chiều cao hàng.
  - Giữa: **Kết nối**.
  - Phải: **Tin theo ngày + Top 3 nhóm**.
- **Hàng dưới**: **Sự kiện trực tiếp**, 12 cột.
- **Cửa sổ hẹp**:
  - Dưới 1100px: 2 cột. Kết nối chiếm cả hàng đầu, rồi cột trái | cột phải, rồi Sự kiện trực tiếp.
  - Dưới 760px: 1 cột, Kết nối đứng đầu.

### 3. Ô Kết nối

Nút tròn 184px nằm trong một vòng lõm 236px. Nhãn và hành động đổi theo `TrangThaiAz`
(`autozalo_trang_thai`, cập nhật như hiện nay qua poll):

| Trạng thái (theo thứ tự xét) | Nút | Bấm gọi |
|---|---|---|
| đang chờ lời gọi trước | "Đang kết nối…" (hoặc "Đang ngắt…"), khoá | — |
| `nghe = dang_ket_noi` | "Đang kết nối…", khoá | — |
| `!chrome` hoặc `nghe = mat_chrome` | **Kết nối** | `az.ketNoi` |
| `chrome && !tab` (tab đóng, kể cả sau khi ngắt) | **Kết nối** | `az.ketNoi` |
| `nghe = bi_da` | **Kết nối** + dòng "Zalo Web đang mở ở nơi khác" | `az.ketNoi` |
| `!dang_nhap` | **Đăng nhập** (đưa tab Zalo lên để quét mã) | `az.dangNhap` |
| `nghe = can_kich_hoat` | **Kích hoạt** + dòng "Bấm Kích hoạt trong tab Zalo" | `az.dangNhap` |
| `nghe = thieu_khoa` | **Bắt đầu nhận tin** (tải lại tab Zalo) | `az.batDauNghe` |
| `nghe = dang_nghe` | **Đang nghe**: màu xanh, vòng sáng lan | hỏi xác nhận, rồi `az.ngat` (mục 6) |
| `nghe = tat` (còn lại) | **Kết nối** | `az.ketNoi` |

- **Ngắt khi đang nghe**:
  - Không có dòng chữ "Bấm để ngắt".
  - Nút vẫn có `cursor: pointer` và đổi sắc khi rê chuột hoặc focus, kèm tooltip "Ngắt và đóng tab Zalo".
    `aria-label`: "Đang nghe. Bấm để ngắt và đóng tab Zalo".
  - Bấm vào mở một hộp xác nhận nhỏ ngay dưới nút: "Ngắt nghe và đóng tab Zalo?" với hai nút **Ngắt** và
    **Huỷ** (Esc = Huỷ, focus mặc định ở Huỷ). Hộp này để tránh bấm nhầm (tôi quyết).
- Ba dòng trạng thái dưới nút:
  - Chrome (cổng `{cong}`) — đã nối / chưa nối.
  - Đăng nhập Zalo — `{ten ?? 'uid ' + uid}` / chưa / tab đóng.
  - Nhận tin — chữ theo bảng `NGHE` đang có trong `ThanhTrangThai.tsx`.
  - Chấm xanh khi xong, xám khi chưa.
- Dòng ghi chú dưới nút: đang nghe thì "Đã ghi {N} sự kiện vào autozalo.db" (N = tổng dòng `su_kien`), còn lại
  là gợi ý của trạng thái.
- Khi đã có tab Zalo nhưng **chưa** ở trạng thái Đang nghe, có thêm hai nút chữ nhỏ (tôi quyết):
  - **Mở tab Zalo** (`az.dangNhap`): thay cho nút Đăng nhập cũ.
  - **Ngắt** (`az.ngat`, cùng hộp xác nhận): để đóng tab khi bị kẹt ở Kích hoạt, Thiếu khoá…
- Lỗi của lần bấm gần nhất hiện ngay dưới nút (`role="alert"`) và tự xoá khi chuyển sang Đang nghe (giữ cách làm
  hiện tại trong `App.tsx`).
- Nếu cài đặt `luu_su_kien = false`: hiện cảnh báo "Đang tắt lưu sự kiện — mở trong Cài đặt".
- Trạng thái đặt trong vùng `role="status" aria-live="polite"`.

### 4. Hai ô số

Chỉ đếm **tin nhận**: `loai = 'message'` và `isSelf = false`. Mỗi tin một lần.

- **Tin hôm nay · DD/MM**: số tin nhận có giờ gửi trong ngày hôm nay, theo giờ máy.
  Dòng phụ: "Tổng {tổng tin nhận} tin nhận từ {DD/MM của tin cũ nhất}".
- **Hội thoại có tin**: số hội thoại có ít nhất một tin nhận. Dòng phụ: "{cá nhân} cá nhân · {nhóm} nhóm".

### 5. Sự kiện đã ghi

- Ô này nói về những gì DB đã ghi, nên **đếm mọi sự kiện**, kể cả tin tự gửi (tôi quyết). Dòng phụ của ô
  `message` ghi rõ "gồm cả tin gửi đi" để không lẫn với số tin nhận ở mục 4.
- Sáu ô lõm: 5 loại sự kiện nhiều nhất và ô "khác ({n} loại)". Đếm theo dòng (sau khi gộp, mỗi tin là một dòng).
- Chân ô:
  - Dung lượng `autozalo.db` (cộng file `-wal` nếu có).
  - "Ghi gần nhất HH:MM DD/MM" (`max(luc)`).
- DB trống: "Chưa có sự kiện".

### 6. Ngắt (backend)

- Route mới `autozalo_ngat` (POST `{}`):
  1. Đóng tab Zalo riêng của AutoZalo bằng `Target.closeTarget`, giống lúc app thoát
     (`app.autozalo.dong_tab_rieng` trong `nen.rs`, hạn `HET_GIO_DONG_TAB`, lỗi bỏ qua).
  2. Bỏ ngữ cảnh và bộ nghe (`mat_tab`), giống hệt khi tab bị đóng hiện nay.
  3. **Giữ** kết nối CDP tới Chrome, để bấm Kết nối mở lại tab được ngay.
  4. Trả về `TrangThaiAz` mới (`chrome: true, tab: false`).
- Sau khi ngắt, vòng nền **không** tự mở lại tab. Phải bấm Kết nối, đúng luật 15/12 "tab đóng thì không tự mở
  lại". Người build cần kiểm cờ `tu_mo` trong `thu_noi` để vòng nền không coi lần ngắt là "chưa có tab riêng".
- Thêm `az.ngat` vào `services/api.ts` và route vào `rust/tests/quet_nguon.rs`.

### 7. Lưu sự kiện: gộp tin trùng

**Luật**: hai dòng `message` là trùng khi giống nhau cả ba thứ:

> **16/12, sau review cuối (anh duyệt):** thêm thứ tư là **cùng hội thoại** (`threadId`). Một tin được chuyển tiếp
> vào nhiều hội thoại cùng lúc có thể cùng người gửi, giờ gửi, nội dung; nếu không xét hội thoại, bản ở các hội thoại
> sau bị bỏ và Top nhóm đếm thiếu. Zalo giao lại một tin thì luôn cùng hội thoại, nên không đổi kết quả gộp: đo trên
> `autozalo.db` thật lúc 16/12, 1.921 dòng tin còn 1.546 dù có hay không xét hội thoại (gộp 375). Khoá thành
> `noi_dung:{threadId}:{uidFrom}:{ts}:{sha256(content chuẩn hoá)}`.

- người gửi `data.uidFrom`;
- giờ gửi `data.ts`, so **đúng đến mili giây** (tôi quyết). Nếu so đến phút thì hai lần nhắn "ok" trong cùng
  một phút sẽ bị gộp nhầm.
- nội dung `data.content`: chuỗi so nguyên văn; đối tượng hoặc mảng (tệp, ảnh, sticker) so theo JSON đã chuẩn
  hoá (khoá sắp xếp).

Khi trùng, **giữ dòng ghi đầu tiên** (id nhỏ nhất), bỏ các dòng sau. Luật chống trùng theo `msgId` hiện có vẫn
giữ: tin bị bỏ nếu trùng **một trong hai** khoá.

**Lúc ghi** (`kho::khoa_trung`, `kho::ghi_lo`):

- `khoa_trung` trả về danh sách khoá thay vì một khoá. Với `message`: `tin:{msgId}` và
  `noi_dung:{uidFrom}:{ts}:{sha256(content chuẩn hoá)}`.
- Có khoá nào đã có trong `az.da_thay` thì bỏ sự kiện (không ghi, không phát lên poll). Nếu không, ghi sự kiện và
  thêm mọi khoá của nó vào `da_thay`.
- `da_thay` vẫn dọn sau 30 ngày, cùng hạn với `su_kien`.

**Dữ liệu đang có**: chạy một lần khi nâng `SCHEMA_VERSION` 2 → 3, lúc mở app:

1. **Sao lưu trước**: chép `data/autozalo.db` sang `data/_backup/autozalo-YYYYMMDD-HHMMSS.db` (cùng kiểu bản
   `flow-…db` đang có). Sao lưu lỗi thì **không gộp**: giữ schema 2, ghi log, lần mở sau thử lại.
2. Trong một giao dịch: với mỗi nhóm dòng `message` cùng khoá nội dung, xoá các dòng có id lớn hơn id nhỏ nhất.
3. Điền khoá `noi_dung:…` (và `tin:…` nếu thiếu) của các tin còn lại vào `da_thay`.
4. Ghi log số dòng đã gộp. Trên dữ liệu 15/12 dự kiến gộp **375** dòng, còn 1.487 tin.

### 8. Tin theo ngày + Top 3 nhóm

- **Biểu đồ**: 14 ngày gần nhất tính đến hôm nay, cả ngày có 0 tin. Mỗi cột là số **tin nhận** theo ngày gửi, có
  số trên đầu cột, nhãn DD/MM ở dưới. Tiêu đề phụ: "tin nhận theo giờ gửi · {từ}–{đến}".
- **Top 3 nhóm**: `<table>` thật gồm các cột #, Nhóm, Số tin, Tỷ trọng.
  - Số tin nhận trong nhóm, đếm trên toàn bộ dữ liệu đang giữ (30 ngày).
  - Cột Nhóm lấy tên từ bảng tên nhóm (mục 9); chưa có tên thì hiện groupID.
  - Thanh tỷ trọng so với nhóm đứng đầu.
  - Tiêu đề phụ: "{số nhóm} nhóm · {tổng tin nhận trong nhóm} tin".
- Chưa có nhóm nào: "Chưa có tin nhóm".

### 9. Bảng tên nhóm (trong Cài đặt)

- **Nơi lưu**: một map `{ groupID: { ten, luc } }` trong cài đặt giao diện `ui_settings`, khoá `autozalo.ten_nhom`
  (cùng chỗ với `ui.theme`, `ui.app`). Không ghi vào `autozalo.db`.
  Đây là tôi quyết: anh nói "DB chỉ lưu groupID", nên tôi hiểu là không đưa tên vào DB sự kiện. Nếu anh muốn map
  chỉ nằm trong trình duyệt của app (`localStorage`) thì cũng làm được, nhưng sẽ mất khi xoá dữ liệu WebView.
- **Trong Cài đặt**, mục mới "Tên nhóm" gồm một bảng `<table>`:

  | Group ID | Tên nhóm | Tin nhận | Lấy lúc |
  |---|---|---|---|

  - Dòng là mọi nhóm có trong dữ liệu (`nhom` của API mục 10), nhiều tin nhất ở trên.
  - Chưa có tên thì ô Tên nhóm để trống, chữ mờ "chưa có".
- **Nút "Lấy tên nhóm từ Zalo"**:
  - Gọi `az.goi({ham: 'getGroupInfo', tham_so: {groupId: [các groupID chưa có tên]}})`. Đây là API thử hàm đang
    có; hàm thuộc nhóm Đọc nên không cần mở khoá. Lời gọi đi qua giới hạn tần suất và nhật ký gọi như mọi lời gọi
    khác.
  - Lấy `gridInfoMap[groupID].name` điền vào map, ghi `luc`, lưu lại `ui_settings`.
  - Nhiều nhóm thì chia lô (cỡ lô do người build quyết theo giới hạn của zca-js).
  - Xong thì báo "Đã điền {n}/{m} tên". Nhóm Zalo không trả về (đã rời, bị xoá) thì giữ trống.
  - Cần đang đăng nhập Zalo: chưa đăng nhập thì nút khoá, kèm dòng "Cần kết nối và đăng nhập Zalo".
- Nút thứ hai **"Lấy lại tất cả"**: gọi cho mọi nhóm, kể cả nhóm đã có tên, để cập nhật nhóm đổi tên (tôi quyết).
- **Nơi dùng map**: dashboard (Top 3 nhóm) và cột Hội thoại của Sự kiện trực tiếp.

### 10. API mới: `autozalo_thong_ke`

`POST /api/autozalo_thong_ke` với body `{}`, trả về:

```json
{
  "hom_nay": {"ngay": "2026-12-16", "so_tin": 0},
  "tong": {"so_tin": 691, "tu_ngay": "2026-12-07", "hoi_thoai_ca_nhan": 23, "hoi_thoai_nhom": 9},
  "theo_ngay": [{"ngay": "2026-12-03", "so_tin": 0}],
  "nhom": [{"thread_id": "…", "so_tin": 45}],
  "su_kien": [{"loai": "message", "so": 1487}],
  "so_dong_su_kien": 2936,
  "db": {"kich_thuoc": 3244032, "ghi_gan_nhat": 1797327381974}
}
```

- `so_tin`, `theo_ngay`, `nhom` chỉ tính tin nhận (`isSelf = false`), mỗi tin một lần.
- `nhom` gồm mọi nhóm, sắp theo số tin giảm dần. Dashboard lấy 3 dòng đầu, Cài đặt lấy hết. Tên nhóm không nằm
  trong API.
- Ngày tính theo múi giờ của máy (backend và giao diện chạy cùng máy). Tin thiếu `data.ts` thì dùng `luc`.
- **Giao diện gọi khi**:
  - mở trang;
  - poll trả về sự kiện `message` mới (gộp lại, tối đa một lần mỗi 5 giây);
  - mỗi 60 giây, để qua nửa đêm thì đổi ngày.
- Thêm route vào bảng route của server, vào `az` trong `services/api.ts`, và vào `rust/tests/quet_nguon.rs`.

### 11. Sự kiện trực tiếp

- Giữ logic của `SuKien.tsx`:
  - Nhận qua poll, giữ 500 dòng trên giao diện, mới nhất ở trên.
  - Bấm một dòng mở hộp JSON.
  - Lọc theo loại sự kiện và "Tin của tôi", lưu trong `sessionStorage`.
- Các cột:
  - **Giờ gửi**: lấy `du_lieu.data.ts` nếu có, không có thì lấy `luc`. Khi là giờ ghi thì chữ nghiêng, kèm
    tooltip "giờ ghi".
  - **Loại**.
  - **Hội thoại**:
    - nhóm: tên trong bảng tên nhóm, chưa có thì groupID;
    - cá nhân: `data.dName` của chính sự kiện nếu là tin đến, còn lại hiện uid (không lưu thêm gì).
  - **Tóm tắt**.
- Dải chip lọc thu vào một nút **Lọc** trên đầu ô (popover chứa các chip như hiện nay). Ô cao tối thiểu đủ 11
  dòng, cuộn bên trong (tôi quyết).

### 12. Hàm zca-js, Đồng bộ, Cài đặt

- **Hàm zca-js**: nút trên thanh trên mở một lớp phủ trong khung (dưới lớp kim loại). Lớp phủ chứa nguyên ba cột
  hiện có: `DanhSachHam` | `ChiTietHam` + `FormThamSo` | `KetQua` / `NhatKy`.
  - Đầu lớp phủ có mốc zca-js (`phien_ban`, tooltip commit), nút **Cập nhật zca-js** (kèm số file lệch, mở hộp
    `CapNhatZca` như cũ), nút **Đóng** (Esc cũng đóng).
  - Giữ trạng thái trong `sessionStorage` và ô tệp chỉ trong bộ nhớ, như hiện nay.
- **Đồng bộ**: giữ hộp thoại `DongBo` và logic, chỉ đổi style.
- **Cài đặt**: giữ hộp thoại `CaiDat` và logic, đổi style, thêm mục **Tên nhóm** (mục 9).

### 13. Chuyển app

- Chép `AppSwitch.tsx`, `AppIcon.tsx`, `appswitch.css` theo bản Product Planner/FlowDeck (16/12), dùng
  `az.uiSettingsSet`.
- Icon AutoZalo là bong bóng chat có tia sét, màu `#0068FF`. Bấm vào mở menu 3 app có icon và mô tả.
- Từ xa (không phải tại máy) chỉ hiện icon, không bấm được.

### 14. Màu, sáng/tối

- Sáng/tối theo `ui.theme` của Product Planner (`apDungNen`, như hiện nay). Không thêm nút đổi riêng (tôi quyết).
- Token lấy từ mẫu:

| Token | Sáng | Tối |
|---|---|---|
| nền trang | `#e8ece7 → #dbe1dc` | `#1c2026 → #121418` |
| bề mặt nổi | `#eef1ed → #e1e5e0`, bóng `9px 9px 20px rgba(150,162,152,.45)` và `-9px -9px 20px rgba(255,255,255,.85)` | `#262a31 → #1d2127`, bóng `rgba(0,0,0,.55)` và `rgba(255,255,255,.035)`, viền `rgba(255,255,255,.04)` |
| bề mặt lõm | `#e3e7e2`, bóng trong cùng cặp màu | `#191c21`, bóng trong `rgba(0,0,0,.6)` |
| chữ / chữ phụ | `#23303f` / `#56616d` | `#e6e9ee` / `#9aa4b2` |
| nhấn (nút, cột biểu đồ) | navy `#44597a → #1f2d43` | lavender `#c9d8ff → #7d97e0`, chữ trên nút `#0f1726` |
| đang nghe | `#2f7d57` | `#4cc38a` |

- Font: Segoe UI có sẵn trên Windows, không tải font ngoài (mẫu dùng Inter; tôi quyết để không cần mạng).
- Chữ phải đạt tương phản 4.5:1 ở cả hai bản.

## Kiểm thử

- **Rust**:
  - **Gộp tin**:
    - gộp khi trùng cả ba trường;
    - **không** gộp khi chỉ trùng nội dung + người gửi mà khác giờ gửi 1 ms;
    - không gộp khi khác người gửi;
    - nội dung đối tượng có thứ tự khoá khác vẫn coi là trùng;
    - vẫn chặn trùng `msgId`;
    - sự kiện bị bỏ thì không phát lên poll.
  - **Migration v2 → v3**:
    - tạo bản sao lưu trước;
    - sao lưu lỗi thì không gộp và giữ v2;
    - gộp đúng số dòng, giữ id nhỏ nhất;
    - điền `da_thay`;
    - chạy lại lần hai không đổi gì.
  - **Ngắt**:
    - đóng đúng tab riêng;
    - không tự mở lại tab;
    - Kết nối sau đó mở tab mới;
    - giữ CDP.
  - **`thong_ke`**:
    - chỉ đếm tin nhận;
    - chia ngày theo giờ gửi và múi giờ máy;
    - có ngày 0 trong 14 ngày;
    - nhóm sắp đúng thứ tự;
    - đếm sự kiện theo loại.
- **Frontend (vitest)**:
  - Nhãn và lời gọi của nút Kết nối theo từng dòng của bảng mục 3.
  - Hộp xác nhận ngắt: Huỷ không gọi gì, Ngắt gọi `az.ngat`.
  - Các ô render từ dữ liệu `thong_ke` giả; tên nhóm lấy từ map, thiếu thì hiện groupID.
  - Bảng tên nhóm: nút gọi `getGroupInfo` với đúng danh sách ID, điền map, lưu `ui_settings`, báo n/m; khoá khi
    chưa đăng nhập.
  - Cột Giờ gửi dùng `data.ts`, quay về `luc` khi không có.
  - Lọc sự kiện và hộp JSON.
  - Mở/đóng Hàm zca-js giữ trạng thái.
  - AppSwitch.
  - Không có WebGL (jsdom) thì không lỗi.
  - Sửa các test cũ của `ThanhTrangThai`/`App` theo bố cục mới.
- **Kiểm tay trên app thật**:
  - lần mở đầu sau khi nâng cấp: có file sao lưu, log báo số dòng gộp, dashboard ra 691 tin nhận (số ngày 15/12);
  - ngắt rồi kết nối lại;
  - lấy tên nhóm;
  - sáng/tối;
  - cửa sổ 1440px, 1000px, 700px;
  - để yên 1 phút, CPU của tab dưới 5%;
  - lớp kim loại không chặn bấm.

## Tài liệu

- Cập nhật README:
  - mục AutoZalo: dashboard, ngắt, gộp tin trùng, bảng tên nhóm;
  - bảng công nghệ: thêm three.js;
  - đoạn "Hiện trạng".
- Thêm một dòng vào spec 15/12, mục "Không làm", trỏ sang spec này: nút ngắt đã được duyệt ngày 16/12.
- Ghi ở đầu mẫu cũ `2026-12-04-autozalo-mau-giao-dien.html` rằng mẫu này đã được thay bằng mẫu artifact nêu trên.

## Để người build tự quyết

- Cách chia component, tên file và class.
- Tham số shader chi tiết, miễn nhìn giống mẫu.
- Hiệu ứng hover/press.
- Cách gộp lời gọi `thong_ke`.
- Viết SQL bằng CTE hay truy vấn con.
- Cỡ lô `getGroupInfo`.
- Cách chuẩn hoá JSON nội dung (miễn ổn định với thứ tự khoá).
