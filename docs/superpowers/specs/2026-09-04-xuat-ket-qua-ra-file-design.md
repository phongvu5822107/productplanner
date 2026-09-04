# Xuất kết quả ra file Excel

Ngày 04/09/2026

## Vấn đề

Tra cứu xong không lấy dữ liệu ra được. Dán 200 mã từ một yêu cầu báo giá,
tool trả về đủ giá — rồi phải chép tay từng dòng, hoặc mở lại chính file Excel
mà tool sinh ra để tránh phải mở.

README gọi đây là thiếu sót lớn nhất còn lại. Nó phá đúng lý do tồn tại của
tool: rút ngắn quãng đường từ "có danh sách mã" tới "có bảng giá gửi đi".

## Phạm vi

**Làm:**

- Nút **Xuất** ở khung Kết quả, cả hai chế độ tra một mã và tra nhiều mã
- Tick chọn từng dòng, có chọn tất cả
- Mã không tìm thấy thành dòng bình thường nằm cuối bảng, không còn là một
  khối riêng đứng đầu panel
- Ghi `.xlsx` thẳng vào `outputs/` bằng Python
- Hộp thoại ba trạng thái, xong thì bấm một cái mở Explorer và highlight file

**Không làm:**

- Chọn cột lúc xuất. Bốn cột cố định; muốn đủ 47 cột thì mở file Excel gốc.
- Chọn thư mục lưu. Luôn là `outputs/`.
- Xuất CSV. Excel đọc CSV UTF-8 sai dấu tiếng Việt trên máy Windows tiếng Việt,
  và tự biến `1-4T0.75` thành ngày tháng. Cả hai bệnh đó `.xlsx` không có.
- Xuất từ khung Thiếu giá và Trùng mã. Hai khung đó là danh sách việc phải
  sửa trong Excel, không phải dữ liệu gửi đi.

Xuất chỉ có ở **khung Kết quả** — cả hai chế độ của nó, tra một mã và tra nhiều
mã, vì đó là cùng một khung ở cùng một vị trí trên trống.

## Bốn cột

| Cột trong file | Khoá | Độ phủ hiện tại |
|---|---|---|
| Hãng | `brand` | 2.488/2.490 |
| Nhóm sản phẩm | `category` | 1.900/2.490 |
| Model | `model` | 2.490/2.490 |
| Giá List | `list_price` | 2.420/2.490 |

Cột `product_name` bị loại có chủ đích: nó chỉ có dữ liệu ở 577/2.490 dòng,
tức bốn phần năm số dòng sẽ là một cột trống trong file gửi đi.

`category` trống ở 590 dòng. Chấp nhận — ô trống là ô trống, không điền
"(chưa phân nhóm)" vào đó. Bịa dữ liệu để bảng trông đầy là cách chắc chắn
nhất khiến người nhận tin vào thứ không có.

### Ô trống và `N/A` là hai thứ khác nhau

| Hiện tượng | Ghi gì | Nghĩa |
|---|---|---|
| SKU có trong danh mục, cột đó chưa ai điền | **để trống** | Có mặt hàng, chưa có dữ liệu |
| Mã dán vào không có trong danh mục | **`N/A`** | Không có mặt hàng này |

Phân biệt này không phải chuyện trình bày. Ô trống ở cột Giá List nghĩa là
"cần đi hỏi giá"; `N/A` nghĩa là "mã này sai, hoặc chưa được nhập vào Excel".
Hai việc phải làm khác nhau, nên hai ký hiệu khác nhau.

Hệ quả kỹ thuật: cột Giá List trở thành cột **trộn kiểu** — số ở dòng tìm thấy,
chuỗi `N/A` ở dòng không tìm thấy. Excel chấp nhận, và `SUM` bỏ qua ô chuỗi.
Đó là hành vi đúng: không thể cộng một cái giá không tồn tại.

## Xuất cái gì

Hai chế độ, phân biệt bằng việc có tick hay không:

| Trạng thái | Xuất |
|---|---|
| Chưa tick dòng nào | **Toàn bộ** kết quả khớp truy vấn |
| Đã tick ít nhất một dòng | Đúng những dòng đã tick |

**"Toàn bộ" nghĩa là chạy lại truy vấn không giới hạn, không phải 60 dòng đang
hiện.** Panel Kết quả tải 60 dòng mỗi lượt; tìm `TGM` ra 400 kết quả mà mới
tải 60. Xuất 60 dòng và gọi nó là "kết quả" là một cái bẫy im lặng — file
trông đúng, không báo lỗi gì, và thiếu 340 dòng.

Thứ tự trong file **giữ nguyên thứ tự trên màn hình**: cùng `order`/`direction`
người dùng đang chọn. Riêng khung Tra nhiều mã thì giữ đúng thứ tự đã dán, để
dò ngược lại được từng dòng của yêu cầu báo giá.

### Mã không tìm thấy — một bảng, nằm cuối

Trước đây mã không tìm thấy được tách ra một khối riêng **đứng đầu** panel, với
lý do "đó là phần bạn phải đi xử lý". Thiết kế mới **đảo lại**: chúng là những
dòng bình thường trong cùng danh sách, xếp **sau** các dòng tìm thấy, và ba cột
còn lại ghi "không tìm thấy" trên màn hình, `N/A` trong file.

Đổi vì mục đích của panel đã đổi. Nó không còn chỉ để nhìn — nó là **bản xem
trước của file sắp xuất**. Một bảng duy nhất, cùng thứ tự, dò ngược lại được
từng dòng của yêu cầu báo giá. Hai khối tách rời trên màn mà hợp nhất trong
file là hai thứ khác nhau đội cùng một cái tên.

**Cái mất:** dán 200 mã, 3 mã hỏng, người dùng phải cuộn xuống cuối mới thấy.
**Bù lại:** đầu panel giữ một dòng tóm tắt `3 mã không tìm thấy` **bấm được**
để cuộn thẳng xuống dòng không tìm thấy đầu tiên. Con số vẫn đập vào mắt ngay,
chỉ có chi tiết là phải đi tới.

Không có sheet thứ hai. Một sheet, một bảng.

## Kiến trúc

### `app/export.py` — module mới

```
build(conn, *, sku_ids=None, query=None, filters=None,
      order=None, direction=None, models=None) -> dict
```

Một hàm công khai. Ba đường vào loại trừ nhau:

- `sku_ids` — danh sách đã tick
- `query` + `filters` + `order` + `direction` — chạy lại tìm kiếm không giới hạn
- `models` — danh sách mã đã dán, giữ nguyên thứ tự

Trả về `{"file": "...xlsx", "rows": 412, "missing": 3}`. `rows` đếm **cả** dòng
không tìm thấy, vì đó là số dòng thật trong file.

Module **không** biết gì về HTTP, không nhận đường dẫn từ ngoài, và không đọc
file Excel gốc. Nó đọc SQLite, ghi `.xlsx`, hết.

### Endpoint

| Tên | Nhận | Trả |
|---|---|---|
| `export` | như tham số của `build` | `{file, rows, missing}` |
| `open_export` | `{file: "<tên file>"}` | `{ok: true}` |

### Định dạng file

- Một sheet duy nhất tên `Ket qua`. Hàng 1 là tiêu đề, in đậm, đóng băng
  (`freeze_panes`).
- `AutoFilter` trên vùng dữ liệu.
- Bề rộng cột đặt cứng: 16 / 20 / 42 / 14. Model là cột dài nhất
  (`BH(SDH)-0.66 100 1000/5 Class 0.5` — 33 ký tự).
- **Giá List ghi bằng kiểu số**, định dạng `#,##0`. Ghi bằng chuỗi thì Excel
  không cộng được, không sắp xếp được, và người nhận phải tự sửa cả cột.
- **Giá trống để trống**, không ghi 0. Đây là cùng nguyên tắc mà khung Thiếu
  giá đã theo: ô chưa ai điền khác hẳn ô đã điền giá bằng 0.
- **Dòng không tìm thấy ghi `N/A`** ở cả ba cột Hãng, Nhóm sản phẩm, Giá List.
  Cột Model giữ nguyên văn người dùng đã dán, không chuẩn hoá — để dò lại đúng
  ký tự đã gõ sai.
- **Model ghi bằng kiểu chuỗi tường minh.** Đây là lý do chọn `.xlsx` chứ
  không phải CSV: openpyxl ghi ô kiểu `s`, Excel tôn trọng và không tự diễn
  giải lại.

### Đặt tên và thư mục

```
outputs/ketqua-260904.xlsx        ← lần đầu trong ngày
outputs/ketqua-260904-2.xlsx      ← lần thứ hai
outputs/ketqua-260904-3.xlsx
```

`YYMMDD`, không có giờ. Tên này xuất hiện trong email của người nhận, nên nó
ngắn và đọc được, không phải một dấu thời gian đầy đủ.

**Số thứ tự chỉ xuất hiện khi cần.** Xuất một lần trong ngày thì tên sạch;
xuất lần thứ hai thì mới có `-2`. Nhét giờ phút giây vào mọi tên để tránh một
va chạm hiếm là bắt mọi file gánh cái xấu của trường hợp xấu nhất.

**Tìm số trống phải nguyên tử.** Server là `ThreadingHTTPServer`; hai request
cùng lúc mà cùng đọc "chưa có ketqua-260904.xlsx" rồi cùng ghi thì một file
biến mất không dấu vết. Dùng `open(path, "xb")` — cờ `x` thất bại nếu file đã
tồn tại, và phép kiểm-rồi-tạo đó do hệ điều hành làm trong một bước. Đụng thì
tăng số và thử lại, tối đa 999 lần.

Không hỏi tên, không bao giờ ghi đè.

`outputs/` vào `.gitignore`, cùng lý do với `data/`: nó là kết quả sinh ra, và
là file `.xlsx` binary đổi mỗi lần chạy.

Thư mục được tạo lúc cần, không tạo sẵn lúc khởi động.

## Mở thư mục — chỗ duy nhất API sinh ra tiến trình

`open_export` chạy `explorer /select,"<đường dẫn>"`. Đây là thứ duy nhất trong
dự án khiến một request HTTP khởi chạy một process, nên nó phải được canh chặt
hơn mọi endpoint khác.

**Ba lớp chặn, không lớp nào bỏ được:**

1. **Client không bao giờ gửi đường dẫn.** Nó gửi *tên file*. Server tự ghép
   với `OUT_DIR`.
2. **Tên file phải khớp đúng mẫu** `^ketqua-\d{6}(-\d{1,3})?\.xlsx$`. Mẫu này
   không chứa `/`, `\`, `..` hay dấu hai chấm, nên mọi phép vượt thư mục chết
   ngay ở bước so khớp, trước khi có bất kỳ thao tác đường dẫn nào.
3. **Kiểm lại sau khi `resolve()`**: đường dẫn cuối phải nằm trong `OUT_DIR`.
   Lớp này thừa nếu lớp 2 đúng — và nó ở đó chính vì lớp 2 có thể bị nới ra
   một ngày nào đó mà người sửa không nghĩ tới hệ quả.

Ngoài Windows thì trả lỗi có nội dung, không im lặng và không thử đoán
`xdg-open`. Tool này chạy trên Windows; giả vờ đa nền tảng mà không có ai chạy
thử trên nền khác là một lời hứa không kiểm chứng được.

## Giao diện

### Tick chọn

Ô tick ở đầu mỗi dòng trong khung Kết quả và Tra nhiều mã. Trên đầu danh sách
có một dòng điều khiển: `[ ] Chọn tất cả` và, khi đã tick, `Đã chọn 12 · Bỏ chọn`.

Tick là state của riêng panel, không đẩy lên store — cùng lý do đã ghi trong
`store.tsx`: mỗi cú tick mà làm render lại cả app thì kéo theo cả trống 3D.

Đổi từ khoá hoặc đổi bộ lọc thì **xoá sạch tick**. Giữ lại tick của một tập
kết quả cũ là cách tạo ra một file chứa những dòng người dùng không còn nhìn
thấy.

### Nút Xuất

Nằm cạnh nút **Xoá** trong đầu panel. Nhãn đổi theo trạng thái tick:

- chưa tick → `Xuất 412` (tổng số khớp)
- đã tick → `Xuất 12`

Không có kết quả thì nút không hiện, giống nút Xoá.

### Hộp thoại

Ba trạng thái, không có phần trăm:

| Trạng thái | Nội dung |
|---|---|
| Đang tạo | Spinner, "Đang tạo file…" |
| Xong | Tên file · số dòng · số mã không tìm thấy (nếu có) · nút **Mở thư mục** · nút Đóng |
| Lỗi | Nội dung lỗi · nút Thử lại · nút Đóng |

**Cố tình không có thanh tiến trình.** 2.490 SKU × 4 cột, openpyxl ghi xong
dưới 200ms — thanh chạy được một frame rồi biến mất, trông như hỏng. Trạng
thái "đang tạo" hầu như không kịp thấy, và đó là kết quả đúng.

Đóng bằng nút, phím `Esc`, hoặc bấm ra nền — cùng ba đường như card chi tiết.

## Lỗi

| Tình huống | Xử lý |
|---|---|
| Không có dòng nào để xuất | Nút không hiện, không tới được endpoint |
| `outputs/` không ghi được | Trạng thái Lỗi, nói rõ đường dẫn |
| Đĩa đầy giữa chừng | openpyxl ném, endpoint trả lỗi, **file dở bị xoá** |
| `explorer` không chạy được | File vẫn đã tạo xong — hộp thoại giữ nguyên trạng thái Xong, chỉ báo không mở được thư mục |

Điều cuối quan trọng: mở thư mục thất bại **không** làm việc xuất thành thất
bại. Hai việc khác nhau, và file đã nằm trên đĩa rồi.

## Kiểm thử

**Python** — `tests/test_xuat_file.py`:

- Ba đường vào (`sku_ids`, truy vấn, `models`) ra đúng số dòng
- Truy vấn xuất **toàn bộ** khớp, không phải một trang
- `models` giữ nguyên thứ tự đã dán
- Mã không tìm thấy nằm **cuối** bảng, không phải đầu
- Dòng không tìm thấy ghi `N/A` ở ba cột, giữ nguyên văn mã đã dán ở cột Model
- Ô giá là **kiểu số**, không phải chuỗi
- Giá trống để **trống**, không phải 0 — và khác hẳn `N/A`
- Chỉ có một sheet
- Ô model là kiểu chuỗi
- Tên file khớp mẫu; lần đầu trong ngày không có số thứ tự
- Gọi ba lần trong cùng một ngày ra ba file, **không** file nào bị ghi đè
- Tạo file dùng cờ `x`, không phải kiểm-tồn-tại-rồi-ghi
- `open_export` từ chối: `..`, dấu phân cách đường dẫn, tên không khớp mẫu,
  file không tồn tại
- `outputs/` nằm trong `.gitignore`

**Vitest**:

- Nút Xuất chỉ hiện khi có kết quả
- Nhãn nút đổi theo số đã tick
- Đổi từ khoá thì tick bị xoá
- Chưa tick thì gửi truy vấn; đã tick thì gửi danh sách id
- Hộp thoại đi đúng ba trạng thái
- Lỗi mở thư mục không làm mất trạng thái Xong
- Dòng không tìm thấy hiện "không tìm thấy" ở ba cột và nằm cuối danh sách
- Bấm dòng tóm tắt `N mã không tìm thấy` cuộn tới dòng hỏng đầu tiên

## Thứ tự làm

1. `app/export.py` + test Python (chưa có endpoint, chưa có UI)
2. Hai endpoint + test định tuyến và test chặn đường dẫn
3. Tick chọn ở hai panel + test Vitest
4. Nút Xuất và hộp thoại + test Vitest
5. README, build lại `web/`
