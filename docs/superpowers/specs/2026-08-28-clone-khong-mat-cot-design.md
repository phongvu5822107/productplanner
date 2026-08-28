# Clone không mất cột

Ngày 28/08/2026

Tám cột dữ liệu lợi nhuận đang bị mất im lặng ở mỗi lần clone, và mười sáu cột
khác đang rỗng hoàn toàn. Cả hai bắt nguồn từ cùng một chỗ: cách `columns.py`
định vị cột theo chữ cột ghi cứng.

---

## 1. Triệu chứng

Đo trên `data/productplanner.db` sau lần clone thứ 20 (28/08/2026 17:00), đối
chiếu với `Product Master Database.xlsx` cùng ngày.

**Mười sáu cột lợi nhuận phân quyền rỗng trên toàn bộ danh mục:**

```
profit_panel_tbp        có giá trị: 0/2451
profit_panel_buh        có giá trị: 0/2451
...
pct_profit_dealer_tgd   có giá trị: 0/2451
```

**Tám cột mất dữ liệu hẳn.** `schema_log` ghi nhận 26 cột rơi vào `extra`,
nhưng `products.extra` chỉ giữ được 16 khoá:

| | Số |
|---|---|
| Cột được ghi nhận `EXTRA` | 26 |
| Tên duy nhất trong số đó | 18 |
| Khoá thực tế trong `extra` | 16 |

Tám tên bị lặp: `TBP`, `BUH`, `GDKD`, `TGD`, `% TBP`, `% BUH`, `% GDKD`,
`% TGD`. Mỗi tên xuất hiện hai lần — một cho khối Tủ Bảng, một cho khối Đại Lý.
`extra` là một dict khoá theo tên, nên khối sau ghi đè khối trước.

**Khối Tủ Bảng không tồn tại ở đâu trong DB.** Không trong cột riêng (rỗng),
không trong `extra` (bị đè). Tám giá trị đó có trong Excel và không có trong
tool.

---

## 2. Nguyên nhân

Excel đã tăng từ 55 lên 59 cột. Hai cột mới `Stock bán được MN` và
`Stock bán được MB` được chèn vào vị trí T–U, đẩy mọi thứ sau đó sang phải hai
cột.

`columns.py` định vị 16 cột phân quyền bằng chữ cột ghi cứng. Nó phải làm vậy
vì Excel dùng lặp đúng bốn tiêu đề `TBP`/`BUH`/`GDKD`/`TGD` cho hai khối khác
nhau — so theo tên thì không phân biệt được khối nào.

| | `columns.py` tìm ở | Excel thực tế |
|---|---|---|
| Khối Tủ Bảng | AN–AU | **AP–AW** |
| Khối Đại Lý | AV–BC | **AX–BE** |

Ở AN thực tế là `Thưởng Quý (chỉ Đại Lý)`. Vòng khớp theo vị trí trong
`map_headers()` có kiểm tra tên trước khi nhận, thấy không khớp thì bỏ qua và
ghi `None`.

**Cơ chế đã dừng đúng cách.** Nó không ghi bừa giá trị `Thưởng Quý` vào cột
`profit_panel_tbp` — đó là hành vi phòng thủ tốt và nó đã bảo vệ dữ liệu. Vấn
đề không nằm ở phản ứng khi sai, mà ở chỗ vị trí tuyệt đối chắc chắn sẽ sai.

**Lỗi đã được báo, không ai đọc.** `schema_log` của run 20 có đúng 16 dòng
`MISSING_CORE` cho 16 cột này. Nhưng `REQUIRED_KEYS` chỉ gồm `brand` và
`model`, nên clone vẫn hoàn tất và vẫn báo trạng thái "Xong". Không có gì trên
giao diện nói rằng 16 cột vừa bị bỏ.

Hệ quả kéo dài bao lâu thì chưa xác định được — `schema_log` giữ 822 dòng qua
20 lần chạy, đủ để truy nhưng chưa cần cho việc sửa.

---

## 3. Bất biến

Thiết kế này đặt một bất biến duy nhất, thay cho việc liệt kê các trường hợp
sai:

> Mọi cột có tiêu đề trong Excel phải tới được đúng một chỗ trong DB. Không cột
> nào đè cột nào.

Bất biến này đo được bằng một phép cộng:

```
số cột có tiêu đề  ==  số cột MAPPED  +  số khoá extra duy nhất
```

Với Excel ngày 28/08/2026 sau khi sửa: `57 = 47 + 10`.

Hôm nay phép cộng đó không cân: `57 ≠ 31 + 16`.

---

## 4. Thiết kế

### 4.1 Dò khối theo mẫu tên

Bỏ chữ cột ghi cứng. Thay bằng việc tìm mẫu tám tên liên tiếp trong hàng tiêu
đề.

```python
PERM_SLOTS = ["tbp", "buh", "gdkd", "tgd",
              "% tbp", "% buh", "% gdkd", "% tgd"]

def find_permission_blocks(header_row, block_title_row=None):
    """Trả về {"panel": chỉ_số_đầu, "dealer": chỉ_số_đầu} hoặc {}."""
```

Quy tắc:

1. Chuẩn hoá hàng tiêu đề bằng `norm_header` đã có
2. Quét mọi đoạn tám cột liên tiếp khớp đúng `PERM_SLOTS`
3. **Phải tìm thấy đúng hai đoạn.** Thấy 0, 1, hoặc 3 trở lên thì trả về `{}`
4. Phân biệt hai khối: tìm trong hàng 1, trong khoảng cột của mỗi đoạn, chuỗi
   chứa `tủ bảng` hoặc `đại lý`. Không thấy tiêu đề nào thì dùng thứ tự xuất
   hiện — khối trước là Tủ Bảng

Điểm 3 giữ lại tính phòng thủ của cơ chế cũ. Khi cấu trúc mơ hồ, 16 cột rơi vào
`missing` như hiện nay chứ không map bừa. Thà rỗng còn hơn sai.

Điểm 4 cần hàng 1, mà `clone.py` hiện chỉ giữ hàng 2 và hàng 3. Phải giữ thêm
hàng 1 và truyền vào.

`block_title_row` để mặc định `None` nên mọi lời gọi `map_headers(header_row)`
cũ vẫn chạy.

**Vì sao mẫu tên đáng tin hơn vị trí:** một khối tám cột mang đúng tám tên đó
theo đúng thứ tự đó là một cấu trúc đặc thù, không trùng ngẫu nhiên với gì
khác trong sheet. Chèn thêm cột ở bất kỳ đâu cũng không phá được nó. Đổi tên
cột thì phá — nhưng lúc đó cột đã thực sự khác và dừng lại là đúng.

### 4.2 Khoá `extra` chống va chạm

Khi hai cột cùng tên cùng rơi vào `extra`, cột đầu giữ tên gốc, cột sau thêm
chữ cột:

```
"TBP"          ← cột đầu tiên mang tên này
"TBP (AX)"     ← cột thứ hai
```

Sau khi 4.1 xong, tám tên trùng hiện nay rời khỏi `extra` và va chạm biến mất.
**Phần này không sửa gì cho Excel hôm nay.**

Nó tồn tại vì bất biến ở mục 3 phải còn đúng khi Excel đổi lần sau. Excel đã đi
từ 29 lên 55 lên 59 cột trong vài tháng và sẽ còn đổi. Ngày nào đó có người
thêm một khối `TBP/BUH` thứ ba, hoặc một cột `Ghi chú` thứ hai — không có phần
này thì cột mới lặng lẽ đè cột cũ, đúng như hôm nay, và lại không ai biết.

### 4.3 Test canh bất biến

Một test đọc thẳng file Excel thật và kiểm phép cộng ở mục 3.

Đây là loại lỗi mà không test hành vi nào bắt được: clone vẫn chạy, vẫn báo
"Xong", tra cứu vẫn ra kết quả, giao diện vẫn hiển thị bình thường. Chỉ là 16
cột rỗng và 8 cột không tồn tại. Phải đếm mới thấy.

---

## 5. Ngoài phạm vi

Bốn thứ được cân nhắc và loại bỏ:

| Không làm | Vì sao |
|---|---|
| Cảnh báo trên giao diện khi thiếu cột CORE | Kêu cả khi người dùng chủ đích xoá cột thì thành tiếng ồn, mà tiếng ồn thì bị tắt. Cần một cơ chế "chỉ kêu khi khác lần trước" — đó là việc riêng |
| Bỏ cơ chế "Không đổi" theo mã băm | Đang chạy đúng, không liên quan |
| Đổi đường dẫn Excel thành thư mục | Đang chạy đúng, không liên quan |
| DB thành ảnh chiếu động của Excel | Đã cân nhắc và loại. Sắp xếp và tìm kiếm cần cột có kiểu dữ liệu. Yêu cầu thật là "không mất cột nào", không phải "schema động" |

---

## 6. Thay đổi cụ thể

| File | Sửa gì |
|---|---|
| `app/columns.py` | 16 dòng `_CORE` bỏ chữ cột cứng. Thêm `find_permission_blocks()`. `map_headers()` nhận thêm `block_title_row`, vòng khớp theo vị trí lấy chỉ số từ hàm dò. Sinh khoá `extra` chống trùng |
| `app/clone.py` | Giữ thêm hàng 1 khi đọc sheet, truyền vào `map_headers()` |
| `tests/test_clone.py` | Bảy test mới |

Không đụng `db.py`, `search.py`, `overview.py`, `api.py`, `server.py`, hay bất
kỳ file nào trong `frontend/`. Schema bảng `products` không đổi — 16 cột đã tồn
tại sẵn, chỉ là chưa bao giờ có giá trị.

---

## 7. Test

Viết trước, theo TDD.

| # | Test | Bắt lỗi gì |
|---|---|---|
| 1 | Layout 59 cột hôm nay → panel ở AP–AW, dealer ở AX–BE | Lỗi đang có |
| 2 | Layout 55 cột cũ → panel ở AN–AU, dealer ở AV–BC | Chứng minh không còn phụ thuộc vị trí tuyệt đối |
| 3 | Chèn ba cột bất kỳ vào đầu sheet → vẫn đúng | Chống lỗi tái diễn |
| 4 | Chỉ có một khối → 16 cột vào `missing`, không map bừa | Giữ tính phòng thủ |
| 5 | Có ba khối → mơ hồ, vào `missing` | Giữ tính phòng thủ |
| 6 | Đảo thứ tự hai khối trong Excel → vẫn phân biệt đúng nhờ tiêu đề hàng 1 | Không dựa mù vào thứ tự |
| 7 | Bất biến `số tiêu đề == MAPPED + khoá extra duy nhất` trên file Excel thật | Bắt mọi cột rơi trong tương lai |

Test 7 đọc file Excel thật ở đường dẫn trong `settings`. Không tìm thấy file thì
`skipTest` — không làm đỏ bộ test trên máy khác.

---

## 8. Sau khi sửa

Phải clone lại bằng `force=True`. Mã băm file Excel không đổi nên clone thường
sẽ báo "Không đổi" và bỏ qua.

Lần clone đó sinh khoảng **39.000 dòng `cell_changes`** — 16 cột × 2.451 SKU.
Đó là dữ liệu được điền lần đầu vào các cột đang `NULL`, không đè mất gì.

Xong thì DB chứa đủ mọi giá trị Excel có. Đây là điều kiện để "bản clone cũng
là bản backup" đúng theo nghĩa đã thống nhất — hiện tại chưa đúng vì thiếu tám
cột.

---

## 9. Rủi ro

| Rủi ro | Mức | Xử lý |
|---|---|---|
| Dò khối nhận nhầm một đoạn tám cột khác | Thấp | Mẫu tám tên theo đúng thứ tự không trùng ngẫu nhiên. Test 5 canh trường hợp nhiều đoạn |
| Excel đổi tên cột trong khối | Trung bình | Không dò được → 16 cột vào `missing`, giữ nguyên hành vi hôm nay. Không tệ hơn hiện tại |
| Clone lại làm phình `cell_changes` | Thấp | Bảng đã có 168.389 dòng, thêm 39.000 là 23%. DB 37MB lên khoảng 45MB |
| Mất dữ liệu khi clone lại | Không | 16 cột đang `NULL` toàn bộ. Không có gì để mất |
