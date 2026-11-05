# Phụ lục — Danh mục Python phải clone sang Rust

Đi kèm `2026-11-05-viet-lai-bang-rust-design.md`. **Sinh tự động** từ mã nguồn ở commit
hiện tại bằng phân tích cú pháp (AST), không viết tay — để không sót. Mỗi dòng ở mục A
là một hàm Python phải có chỗ tương ứng trong bản Rust (cùng module, cùng tên, hoặc ghi
rõ trong plan là gộp/tách vào đâu). Cột *Việc* là dòng đầu docstring; `—` = hàm không có
docstring, đọc code để biết việc.

## A. Hàm (theo module)

### `ProductPlanner.pyw` — 0 hàm

> Điểm khởi chạy Product Planner.

(không có hàm — điểm vào hoặc hằng số)

### `app/__init__.py` — 0 hàm

> Product Planner — clone sheet Master Data sang SQLite, tra cứu, theo dõi thay đổi.

(không có hàm — điểm vào hoặc hằng số)

### `app/api.py` — 77 hàm

> Định tuyến JSON. Mọi endpoint nhận POST, trả dict.

| Hàm | Dòng | Việc |
|---|---|---|
| `meta` | 23 | — |
| `status` | 35 | — |
| `do_search` | 39 | — |
| `do_lookup_many` | 49 | — |
| `do_facets` | 53 | — |
| `_hom_nay` | 57 | Một chỗ duy nhất đọc đồng hồ cho khung Việc — test vá hàm này. |
| `_tom_tat_viec` | 62 | Số liệu khung Việc cho Tổng quan, hoặc None. Việc hỏng không được làm hỏng cả Tổng quan: todo.db là phần phụ, products mới là phần chính. |
| `do_overview` | 73 | — |
| `do_missing_price` | 79 | — |
| `do_duplicates` | 83 | — |
| `do_stock` | 87 | — |
| `product` | 93 | — |
| `runs` | 102 | — |
| `run_detail` | 106 | — |
| `clone_now` | 111 | — |
| `set_source` | 120 | — |
| `do_export` | 126 | — |
| `_do_export` | 136 | — |
| `do_open_export` | 149 | — |
| `do_ui_settings` | 159 | — |
| `do_ui_settings_set` | 163 | — |
| `class _TsLoi` | 220 | Lỗi đã dịch sẵn ra câu cho người dùng. |
| `_chu` | 224 | — |
| `_ts_run` | 230 | Chạy 'tailscale <args>'. Trả (mã thoát, stdout, stderr). Ném FileNotFoundError (không có lệnh) hoặc subprocess.TimeoutExpired. |
| `_goi` | 238 | _ts_run nhưng dịch lỗi hạ tầng ra _TsLoi. Timeout để người gọi tự xử khi cần đọc output một phần (xem tailscale_on). |
| `_co_proxy_toi_cong` | 250 | Tìm trong JSON của 'serve status' một Proxy trỏ tới cổng của tool. |
| `_trang_thai` | 263 | (BackendState, url hoặc None, đang chia sẻ cổng?). Ném _TsLoi. |
| `_ly_do` | 288 | — |
| `tailscale_status` | 298 | — |
| `_up` | 307 | 'tailscale up'. Tailscale đòi nhắc lại mọi cờ không mặc định (thường là --unattended bật từ app) thì chạy lại ĐÚNG dòng nó gợi ý, một lần. |
| `tailscale_on` | 323 | — |
| `tailscale_off` | 356 | — |
| `tailscale_close` | 375 | Cho desktop.py gọi sau khi cửa sổ đóng: đang chia sẻ thì gỡ + ngắt. Đang thoát — mọi lỗi nuốt im, không được làm hỏng hay treo việc thoát. Bật cờ _DANG_DONG để … |
| `_can_todo` | 393 | — |
| `_can_todo.route` | 394 | — |
| `do_todo_list` | 406 | — |
| `do_todo_get` | 417 | — |
| `do_todo_save` | 422 | — |
| `do_todo_delete` | 427 | — |
| `do_todo_log_add` | 432 | — |
| `do_todo_log_edit` | 437 | — |
| `do_todo_log_delete` | 442 | — |
| `do_todo_for_sku` | 447 | — |
| `do_todo_summary` | 452 | — |
| `_can_bom` | 458 | — |
| `_can_bom.route` | 459 | — |
| `do_bom_check` | 467 | — |
| `do_bom_claude_login` | 471 | — |
| `do_bom_start` | 477 | — |
| `do_bom_status` | 498 | — |
| `do_bom_cancel` | 502 | — |
| `_ten_ma` | 506 | — |
| `_bai_day_du` | 513 | Thêm tên mã (bài ghi_nho) và bài cũ (khi là "sửa bài cũ") để khung hiện cũ → mới. |
| `do_bom_lessons` | 526 | — |
| `do_bom_lesson_decide` | 531 | — |
| `do_bom_lesson_toggle` | 537 | — |
| `do_bom_history` | 543 | — |
| `_b64` | 547 | — |
| `do_bom_history_delete` | 555 | — |
| `do_bom_lesson_delete` | 562 | — |
| `do_bom_lesson_add` | 567 | — |
| `do_bom_learn` | 578 | — |
| `do_bom_codes` | 594 | — |
| `do_bom_open` | 601 | — |
| `_can_dh` | 625 | — |
| `_can_dh.route` | 626 | — |
| `_dh_review` | 634 | (dòng đã tách, kết quả review, lỗi nhập) — hoặc ValueError khi tham số sai. |
| `do_dat_hang_review` | 649 | — |
| `_dh_ap_sua` | 661 | Áp chỉnh sửa của người dùng lên một dòng review (có trong Master). Chỉ ba khoá được nhận: tick, sl_dat, ly_do — mọi khoá khác bị bỏ qua. |
| `do_dat_hang_xuat` | 685 | — |
| `do_dat_hang_lich_su` | 723 | — |
| `do_dat_hang_xoa_lan` | 728 | Xoá hẳn một lần xuất ('id') hoặc tất cả ('tat_ca') khỏi dat_hang.db — cả các dòng, nên "Đặt lần trước" cũng không còn số của lần đó. File Excel trong outputs/ g… |
| `do_dat_hang_mo` | 742 | — |
| `_pl_dong` | 752 | [{ma, sl, gia}] từ payload, chỉ giữ ba khoá — hoặc ValueError khi sai kiểu. |
| `do_pl_tinh` | 772 | — |
| `do_pl_xuat` | 781 | — |
| `do_pl_mo` | 791 | — |
| `handle` | 853 | — |

### `app/bom/__init__.py` — 0 hàm

> Khung BOM: bốc BOM bằng luật, Claude chấm dòng chưa chắc, bài học chờ duyệt.

(không có hàm — điểm vào hoặc hằng số)

### `app/bom/cham.py` — 9 hàm

> Chấm: gửi Claude các dòng script chưa chắc, kiểm kết quả trả về, chia lô, điểm.

| Hàm | Dòng | Việc |
|---|---|---|
| `class KetQuaCham` | 20 | — |
| `can_cham` | 31 | — |
| `_model` | 35 | — |
| `loi_nhan` | 40 | JSON gửi Claude: BOM rút gọn (ngữ cảnh) + các dòng cần chấm kèm ứng viên. |
| `_bai_hoc_hop_le` | 57 | — |
| `_cung_loai` | 86 | — |
| `kiem_bai_hoc` | 96 | None nếu bài học ({loai, khoa, gia_tri}) dùng được, ngược lại câu lý do. |
| `ap_dung` | 101 | 'loai_dong': {stt: loại bộ khớp đọc từ dòng BOM} — để biết Claude có đổi sang loại khác không cả khi script không chọn được mã nào. |
| `cham` | 166 | Chia lô LO dòng, gọi tuần tự, gộp. Lô lỗi: dòng giữ nguyên, ghi vào 'loi'. Lỗi có 'ma == "huy"' (người dùng bấm Huỷ) thì ném tiếp, không nuốt. |
| `diem` | 200 | % dòng script có mã mà Claude giữ nguyên. Có lô lỗi → không có điểm (thiếu dữ liệu). |

### `app/bom/chay.py` — 13 hàm

> Điều phối một lần bốc BOM chạy nền: đọc → khớp → chấm → ghi (spec *Luồng một lần chạy*).

| Hàm | Dòng | Việc |
|---|---|---|
| `class DangChay` | 29 | Đang có một lần chạy khác. |
| `class _Huy` | 33 | — |
| `class _Loi` | 37 | Lỗi đã viết sẵn thành câu cho người dùng. |
| `_dat` | 48 | — |
| `trang_thai` | 53 | — |
| `huy` | 61 | — |
| `dung_khi_thoat` | 69 | Thoát hẳn app: huỷ lần đang chạy (cả cây tiến trình Claude) và chờ ≤ 5 s. |
| `_python` | 77 | — |
| `bat_dau` | 84 | — |
| `bo_lan` | 130 | Trước khi xoá lần chạy 'ids' (None = tất cả): đang chạy thì huỷ và chờ luồng dừng hẳn (≤ 10 s); kết quả đang hiện của lần bị xoá cũng quên đi. |
| `_kiem_huy` | 145 | — |
| `_chay` | 150 | — |
| `_ket_thuc` | 169 | — |
| `_goi_claude` | 177 | — |
| `_doc` | 186 | → (dòng, {stt: [cảnh báo đọc]}). |
| `_cac_buoc` | 215 | — |

### `app/bom/claude.py` — 10 hàm

> Gọi Claude Code CLI ('claude -p') ẩn cho khung BOM.

| Hàm | Dòng | Việc |
|---|---|---|
| `class ClaudeLoi` | 29 | 'ma': chua_cai · ban_cu · chua_dang_nhap · het_gio · huy · sai_khuon · loi. |
| `ClaudeLoi.__init__` | 32 | — |
| `tim_claude` | 37 | — |
| `_co` | 47 | — |
| `_chay_ngan` | 51 | — |
| `kiem_tra` | 60 | — |
| `mo_dang_nhap` | 94 | Nút "Đăng nhập Claude" của khung BOM: mở một cửa sổ dòng lệnh mới chạy 'claude auth login' — lệnh này cần terminal thật (in link, mở trình duyệt, chờ người dùng… |
| `_giet` | 112 | Dừng cả cây tiến trình (claude + server MCP + mọi thứ nó gọi). |
| `_dich` | 130 | — |
| `chay` | 142 | — |
| `chay.doc` | 170 | — |

### `app/bom/doc.py` — 13 hàm

> Đầu vào khung BOM → danh sách dòng.

| Hàm | Dòng | Việc |
|---|---|---|
| `class DongVao` | 29 | — |
| `loai_dau_vao` | 40 | — |
| `_phang` | 47 | — |
| `_chu` | 53 | — |
| `_so_luong` | 57 | Số từ ô SL: 104, 104.0, "1,478", "10 cái". Không có số → None. |
| `dau_nhom` | 81 | Mở đầu như tiêu đề nhóm (Tủ/Phần/Hạng mục/…/số La Mã) — khác "chỉ viết hoa". |
| `_la_nhom` | 86 | Tiêu đề nhóm giữa BOM ("TỦ ĐIỆN MSB", "II. TỦ PHÂN PHỐI"). |
| `_tieu_de` | 99 | Hàng tiêu đề trong 15 hàng đầu → ({cột: chỉ số}, hàng dữ liệu đầu), hoặc None. |
| `_tim_cot` | 116 | — |
| `_tu_hang` | 128 | — |
| `_tu_hang.g` | 132 | — |
| `doc_bang` | 146 | — |
| `doc_chu` | 166 | Chữ dán (thường copy từ Excel: cột cách nhau bằng tab). |
| `tu_json` | 201 | — |

### `app/bom/hoc.py` — 2 hàm

> Học từ file Excel kết quả đã sửa tay: dòng nào người dùng đổi cột "Mã Tengen" thì thành một bài 'ghi_nho' chờ duyệt (nguồn "tay").

| Hàm | Dòng | Việc |
|---|---|---|
| `_lan_chay` | 14 | — |
| `hoc_tu_file` | 26 | — |

### `app/bom/kho.py` — 21 hàm

> 'data/bom.db': lịch sử các lần bốc BOM, từng dòng, và bài học.

| Hàm | Dòng | Việc |
|---|---|---|
| `_bay_gio` | 90 | — |
| `_da_attach` | 94 | — |
| `attach` | 98 | ATTACH bom.db và dựng bảng. Không ném: lỗi → {"error": …} và gỡ schema. |
| `duong_dan` | 135 | — |
| `available` | 139 | — |
| `ket_noi_rieng` | 146 | Kết nối mới cho luồng nền: productplanner.db + bom.db attach. |
| `_dict` | 155 | — |
| `danh_sach` | 162 | — |
| `_mot` | 169 | — |
| `de_xuat` | 174 | Đề xuất một bài học chờ duyệt (Claude, hoặc "tay" khi học từ Excel đã sửa). Xem vòng đời ở spec mục *Bài học*. |
| `quyet` | 202 | — |
| `them_tay` | 215 | Bài học người dùng tự nhập (đã kiểm hợp lệ ở tầng trên): duyệt luôn. Trùng khoá với bài đang dùng mà khác giá trị → bài cũ tắt. Trùng cả giá trị → bật lại bài đ… |
| `xoa_bai_hoc` | 238 | Xoá hẳn một bài học (mọi trạng thái, kể cả nạp sẵn). |
| `bat_tat` | 248 | — |
| `tao_run` | 259 | — |
| `cap_nhat_run` | 268 | — |
| `luu_dong` | 279 | — |
| `xoa_run` | 289 | Xoá lần chạy (và dòng của nó). ids=None: xoá tất cả. → số lần đã xoá. File Excel trong outputs/ không đụng tới. |
| `lich_su` | 304 | — |
| `_luong_tu_long` | 308 | Có nhóm bị lặp mà bên trong cũng có phép lặp — '(\w+)+', '(a*)*': dạng gây quay lui hàm mũ (ReDoS) làm treo luồng bốc BOM. |
| `kiem_regex` | 332 | Regex của bài 'giai_ma' dùng được không: biên dịch được, ≤ 200 ký tự, không lặp lồng lặp (chạy trên ≤ 60 ký tự đầu của mã gốc). |

### `app/bom/khop.py` — 20 hàm

> Bộ khớp mã khung BOM: dòng BOM → mã Tengen, bằng luật + bài học đã duyệt.

| Hàm | Dòng | Việc |
|---|---|---|
| `so` | 26 | — |
| `chuan` | 31 | Khoá so khớp: NFC, chữ hoa, gộp khoảng trắng. |
| `thong_so` | 36 | — |
| `class SP` | 46 | — |
| `class DanhMuc` | 69 | — |
| `DanhMuc.__init__` | 70 | — |
| `DanhMuc.tu_db` | 75 | — |
| `DanhMuc.theo_id` | 98 | — |
| `class BaiHoc` | 102 | Bài học 'da_duyet' đã dựng sẵn để tra nhanh. |
| `BaiHoc.__init__` | 105 | — |
| `BaiHoc.tu_ds` | 109 | — |
| `gia_tri_hop_le` | 136 | Giá trị 'v' dùng được cho thông số 'ts' không — bài học sai kiểu bị loại từ lúc đề xuất. |
| `_giai` | 150 | Giá trị bài 'giai_ma': "$1" = nhóm bắt 1 (số → int); khung_hang luôn là list. "$x", "$9" khi regex không có nhóm đó → bỏ qua thông số, không ném. |
| `tach` | 167 | Thông số của một dòng BOM. Lấy từ cột tên trước, thiếu mới lấy từ mã gốc. |
| `class KetQua` | 230 | — |
| `_dai` | 241 | — |
| `_dong_cat` | 246 | → (trạng thái, ứng viên đã xếp, ghi chú, có giả định?) |
| `_cuon_cat` | 302 | Cuộn cắt lắp cho MCCB ở dòng ngay phía trên → khung của mã Tengen đã chọn cho dòng đó. Không có MCCB phía trên thì lấy khung giải mã từ mã hãng. |
| `_xep` | 332 | — |
| `_phu` | 336 | Thiết bị phụ trong tủ: lọc theo một hai thông số chính, còn lại xếp tồn → giá. Ghi chú = giả định (khung BOM gửi Claude những dòng có ghi chú). |
| `_lech` | 388 | Thông số dòng BOM ghi (không tính giá trị mặc định) mà mã 'p' không đáp ứng. |
| `_khop_dong` | 402 | → (KetQua, MCCB dòng trên mới). |
| `khop_bom` | 452 | Khớp cả BOM theo thứ tự (cuộn cắt cần biết MCCB ở dòng trên). Một dòng lỗi (bài học hỏng đã lỡ duyệt) chỉ làm hỏng dòng đó, không làm hỏng cả lần chạy. |
| `mo_ta_bai_hoc` | 466 | Một dòng chữ cho bài học (giao diện/ghi chú). |

### `app/bom/khuon.py` — 0 hàm

> Khuôn JSON (JSON Schema) Claude phải trả về — đưa vào 'claude -p --json-schema'.

(không có hàm — điểm vào hoặc hằng số)

### `app/bom/mcp_tra.py` — 4 hàm

> Bộ công cụ tra cứu cho Claude khi chấm BOM — server MCP qua stdio, CHỈ ĐỌC.

| Hàm | Dòng | Việc |
|---|---|---|
| `_mo` | 35 | — |
| `_goi` | 42 | — |
| `main` | 59 | — |
| `main.gui` | 72 | — |

### `app/bom/ung_vien.py` — 6 hàm

> Ứng viên gửi Claude cho dòng chưa chắc, và 'tim_ma' dùng chung với bộ công cụ MCP.

| Hàm | Dòng | Việc |
|---|---|---|
| `mo_ta` | 10 | — |
| `_cung_loai` | 15 | — |
| `_hop` | 23 | — |
| `_xep` | 39 | — |
| `tim_ma` | 43 | — |
| `ung_vien` | 59 | Nới dần: đủ thông số → bỏ kA → bỏ In → chỉ cùng loại (+ cực). Không trùng. |

### `app/bom/xuat.py` — 4 hàm

> Ghi kết quả bốc BOM ra Excel trong outputs/ (cùng chỗ, cùng quy tắc tên với nút Xuất).

| Hàm | Dòng | Việc |
|---|---|---|
| `slug` | 19 | — |
| `_o` | 29 | Ghi một ô. Chữ mở đầu "=" (của khách, của Claude) giữ là CHỮ — openpyxl sẽ coi nó là công thức, và một công thức lạ đặt cạnh cột giá đại lý là lỗ rò. |
| `_hang` | 42 | — |
| `ghi` | 64 | — |

### `app/clone.py` — 27 hàm

> Clone sheet Master Data từ Excel sang SQLite.

| Hàm | Dòng | Việc |
|---|---|---|
| `now` | 29 | — |
| `sha256_file` | 33 | — |
| `to_text` | 48 | Chuỗi dùng để so sánh và lưu vào change log. |
| `row_hash` | 58 | — |
| `class ExcelUnavailable` | 67 | — |
| `_open_readonly` | 71 | — |
| `read_sheet` | 87 | Đọc Master Data. Trả về (header_map, danh sách dòng, tham số dòng 2). |
| `_doc_giu` | 99 | {model_norm: tổng "Số lượng đã giữ" mọi kho}, hoặc None khi thiếu sheet/cột. |
| `read_workbook` | 128 | read_sheet + KD giữ hàng: (header_map, dòng, tham số, giu \| None). |
| `_start_run` | 167 | — |
| `_finish_run` | 178 | — |
| `_log_schema` | 195 | — |
| `_header_changed` | 210 | Header lần này có khác lần chạy OK gần nhất không. |
| `_warn` | 227 | — |
| `_log` | 237 | — |
| `_so_stock` | 245 | Chuỗi to_text của một ô tồn kho → số để lưu vào cột REAL. None giữ None. |
| `_stock_doi` | 250 | Ba cột tồn kho có ô nào khác giữa DB và Excel không. |
| `_log_stock` | 259 | Một dòng stock_changes chứa đủ ba cặp cũ→mới. |
| `_co_ton` | 276 | — |
| `run` | 284 | Chạy một lần clone. Trả về dict của dòng sync_runs. |
| `_apply` | 351 | — |
| `_apply.cell` | 360 | — |
| `_ghi_giu` | 459 | products.reserved_qty từ sheet Stockuptodate. Không đụng row_hash / updated_at: KD giữ hàng đổi hằng ngày, không phải "sửa" một SKU. |
| `_typed` | 476 | Chuyển chuỗi so sánh về đúng kiểu để lưu vào cột SQLite. |
| `_insert` | 492 | — |
| `_update` | 504 | — |
| `_save_params` | 514 | Dòng 2 chứa tỷ giá và các mức % chiết khấu. Lưu riêng, không vào products. Ô nào khác lần trước thì ghi một dòng PARAM cấp lần chạy — một dòng, không phải 2.400… |
| `_save_params._chuan` | 523 | Chuẩn hoá một giá trị dòng 2 về chuỗi để so hai lần clone. |

### `app/columns.py` — 16 hàm

> Ánh xạ header của sheet Master Data sang tên kỹ thuật ổn định.

| Hàm | Dòng | Việc |
|---|---|---|
| `norm_header` | 29 | Chuẩn hoá tiêu đề cột để so khớp: gộp mọi khoảng trắng, bỏ hai đầu, thường hoá. |
| `col_letter_to_index` | 40 | 'A' -> 1, 'AA' -> 27. Dùng cho các cột so khớp theo vị trí. |
| `col_index_to_letter` | 48 | 1 -> 'A', 42 -> 'AP'. Nghịch đảo của col_letter_to_index. |
| `find_permission_blocks` | 64 | Tìm vị trí hai khối lợi nhuận phân quyền trong hàng tiêu đề. |
| `find_permission_blocks.vai_tro` | 90 | Đọc tiêu đề khối ở hàng 1, trong khoảng cột của khối này. |
| `class Column` | 240 | — |
| `Column.__init__` | 244 | position: None, hoặc (tên_khối, chỉ_số_trong_khối) cho cột so theo cấu trúc. |
| `Column.__repr__` | 254 | — |
| `header_rank` | 263 | 0 = khớp nhãn chính, 1 = khớp tên cũ, 2 = khớp mẫu, None = không khớp. |
| `header_year` | 279 | Năm (4 chữ số đầu tiên) trong tiêu đề, -1 nếu không có. |
| `best_match` | 289 | Cột khớp 'text' tốt nhất trong 'cols' (hạng thấp nhất), hoặc None. |
| `_build_full_labels` | 357 | Nhãn phân biệt được cho 16 cột phân quyền dùng lặp đúng bốn tiêu đề. |
| `class HeaderMap` | 399 | Kết quả đối chiếu header thật của Excel với bảng ánh xạ. |
| `HeaderMap.__init__` | 408 | — |
| `HeaderMap.blocking` | 416 | Thiếu cột bắt buộc thì clone phải dừng, không ghi gì. |
| `HeaderMap.summary` | 420 | — |
| `map_headers` | 431 | Đối chiếu một dòng tiêu đề thật với bảng ánh xạ. |
| `coerce` | 514 | Ép giá trị ô Excel về kiểu của cột. Ô trống luôn thành None. |

### `app/dat_hang/__init__.py` — 0 hàm

> Khung "Đặt hàng": review danh sách sale plan → phiếu đề nghị mua hàng.

(không có hàm — điểm vào hoặc hằng số)

### `app/dat_hang/kho.py` — 8 hàm

> 'data/dat_hang.db': các lần xuất phiếu của khung Đặt hàng.

| Hàm | Dòng | Việc |
|---|---|---|
| `_da_attach` | 36 | — |
| `attach` | 40 | ATTACH dat_hang.db và dựng bảng. Không ném: lỗi → {"error": …}. |
| `duong_dan` | 66 | — |
| `available` | 70 | — |
| `luu_lan` | 77 | Ghi một lần xuất + mọi dòng của nó. Trả id lần. |
| `xoa_lan` | 100 | Xoá các lần xuất 'ids' (None = tất cả) cùng mọi dòng của chúng. Trả số lần đã xoá. |
| `lich_su` | 114 | — |
| `dat_lan_truoc` | 124 | — |

### `app/dat_hang/tinh.py` — 9 hàm

> Tách danh sách dán, khớp mã với Master, gộp dòng trùng, tính đèn Đủ / Thiếu.

| Hàm | Dòng | Việc |
|---|---|---|
| `_sl` | 18 | — |
| `tach_dong` | 23 | Danh sách dán → ([{"stt", "ma", "sl"}], [lỗi]). |
| `thang_ban` | 54 | Ba tháng trọn trước tháng của 'ngay', mới nhất trước: 20/10 → [9, 8, 7]. |
| `thang_plan_mac_dinh` | 59 | — |
| `_tien_to` | 63 | — |
| `goi_y` | 67 | Tối đa n mã Master đang có, gần 'ma' nhất: cùng tiền tố series rồi độ giống. |
| `_so` | 83 | — |
| `review` | 87 | Review danh sách (kết quả 'tach_dong'). 'chon' = {stt nhập: sku_id} người dùng chọn cho dòng chưa khớp. Trả dict theo Interfaces của plan (Task 2). |
| `review.co_so` | 137 | — |

### `app/dat_hang/xuat.py` — 10 hàm

> Ghi phiếu đề nghị mua hàng từ mẫu: TRÌNH CHIẾU, TRÌNH KÝ, và check_ERP.

| Hàm | Dòng | Việc |
|---|---|---|
| `_chuan` | 47 | — |
| `cot_theo_tieu_de` | 51 | {khoá: chỉ số cột} theo tiêu đề dòng 'hdr'; "ban" là danh sách cột. |
| `dong_tieu_de_phieu` | 68 | Ghi lại các ô "Số phiếu", "Ngày đề nghị", "Người đề nghị" của dòng 'row'. |
| `_so` | 80 | — |
| `_chu` | 86 | Ghi một giá trị vào ô. Chữ người dùng gõ mở đầu "=" ("=> dự phòng") giữ là CHỮ: openpyxl coi mọi chuỗi "=…" là công thức, và một công thức hỏng làm Excel báo "s… |
| `_dich_vung` | 95 | — |
| `_doi_so_dong` | 99 | Đổi vùng dữ liệu từ 'so_mau' dòng thành 'so_can' dòng (≥ 1). |
| `_ghi_phieu` | 150 | — |
| `_ghi_check_erp` | 194 | — |
| `ghi` | 215 | phieu: dòng vào hai phiếu (Dong của tinh.review + "ly_do"); ma_moi: [{"ma", "sl"}]. Trả tên file trong outputs/ (None khi không có gì để ghi). |

### `app/db.py` — 19 hàm

> Kết nối, schema và migration cho SQLite.

| Hàm | Dòng | Việc |
|---|---|---|
| `normalize_model` | 32 | Chuẩn hoá mã sản phẩm: bỏ dấu tiếng Việt, bỏ mọi khoảng trắng, viết hoa. |
| `normalize_label` | 50 | Chuẩn hoá tên nhóm/series: gộp khoảng trắng, cắt hai đầu. Giữ nguyên dấu. |
| `_product_columns_ddl` | 61 | — |
| `has_fts5` | 216 | SQLite trên máy có bật FTS5 không. |
| `_py_lower` | 230 | LIKE của SQLite chỉ gập hoa/thường ASCII ("Ổ" không khớp "ổ"); tiếng Việt cần lower() của Python. Đăng ký thành hàm SQL py_lower trong connect(). |
| `connect` | 236 | same_thread=False cho server: ThreadingHTTPServer xử lý mỗi request trên một luồng riêng, nhưng server.py bọc mọi lời gọi API trong một Lock nên không bao giờ c… |
| `init` | 253 | Dựng schema. Chạy được nhiều lần, không phá dữ liệu sẵn có. |
| `open_db` | 293 | — |
| `get_setting` | 297 | — |
| `set_setting` | 302 | — |
| `rebuild_fts` | 309 | Dựng lại chỉ mục tìm kiếm từ đầu. Dùng sau khi nạp hàng loạt. |
| `_co_bang` | 318 | — |
| `_co_cot` | 323 | — |
| `_dien_cot_tu_extra` | 327 | Chuyển giá trị cột lõi từ products.extra sang cột riêng, xoá khoá khỏi extra. |
| `_vacuum` | 385 | VACUUM sau migrate, ngoài transaction — SQLite không cho VACUUM chạy trong một transaction đang mở. |
| `_vacuum_an_toan` | 405 | Gọi _vacuum nhưng không để BẤT KỲ lỗi nào — kể cả không phải sqlite3.OperationalError — làm hỏng open_db. VACUUM luôn chỉ là dọn dẹp thêm sau khi dữ liệu đã com… |
| `_sao_luu` | 416 | Chép DB ra '<tên>-v<phiên bản cũ>.bak' trước khi nâng cấp. |
| `_chep` | 451 | Connection.backup — tách riêng để test giả lập được lỗi giữa chừng (kiểu sqlite3.Connection là bất biến, không vá thẳng được). |
| `migrate` | 457 | Nâng cấp DB bản cũ. Một chiều: xoá cell_changes, thêm cột lõi còn thiếu, điền từ extra, ghi db_version. Trả về True nếu có làm gì. |

### `app/desktop.py` — 35 hàm

> Điểm vào của app: cửa sổ riêng, một app duy nhất; đóng cửa sổ thu về khay, chỉ "Thoát hẳn" từ khay mới tắt server.

| Hàm | Dòng | Việc |
|---|---|---|
| `_post` | 78 | — |
| `_la_ban_cu` | 86 | 404 JSON của api.handle bản trước (chưa có endpoint instance): '{"error": "Không có endpoint 'instance'"}'. |
| `probe` | 96 | Có gì đang nghe ở cổng này? |
| `request_focus` | 128 | — |
| `notify` | 145 | Hộp thông báo. Windows: MessageBoxW (0x10 = biểu tượng lỗi); nơi khác: stderr. Dùng ctypes chứ không dùng pywebview vì thông báo đầu tiên có thể là "thiếu pyweb… |
| `fits_screen` | 160 | Cửa sổ có giao với một màn hình đang cắm ít nhất MIN_OVERLAP² không. |
| `_man_chinh` | 173 | Màn chính là màn chứa điểm (0, 0); screens[0] có thể là màn phụ. |
| `initial_geometry` | 181 | Hình học lúc mở: bản đã lưu nếu còn hợp lệ, không thì mặc định căn giữa màn hình chính, thu lại cho vừa màn nhỏ (laptop 1366×768 — 1600×900 tràn và thanh tiêu đ… |
| `class GeometryTracker` | 196 | Nhớ cỡ THƯỜNG của cửa sổ qua các sự kiện của pywebview — đường lùi khi không đọc được trạng thái gốc của Form lúc đóng (native_geometry). |
| `GeometryTracker.__init__` | 212 | — |
| `GeometryTracker._doc` | 220 | — |
| `GeometryTracker._ghi_nhan` | 224 | — |
| `GeometryTracker.on_resized` | 234 | — |
| `GeometryTracker.on_moved` | 237 | — |
| `GeometryTracker.on_maximized` | 240 | — |
| `GeometryTracker.on_restored` | 246 | — |
| `GeometryTracker.snapshot` | 250 | — |
| `window_state` | 261 | Tên FormWindowState của Form gốc, None nếu không đọc được (không phải WinForms, Form chưa dựng hay đã dispose). pythonnet trả enum mà str() ra tên thành viên; b… |
| `native_geometry` | 276 | Hình học lúc đóng đọc thẳng từ Form WinForms — nguồn đáng tin hơn thứ tự sự kiện (WinForms bắn 'maximized' trước 'resized', mỗi handler một luồng). Đang phóng t… |
| `on_closing` | 298 | Handler 'closing': chụp hình học rồi đưa cho 'stash' (một chỗ chứa trong bộ nhớ). KHÔNG ghi DB — handler chạy trên luồng giao diện, còn ghi DB phải chờ _LOCK; b… |
| `_ghi_ui_window` | 313 | Ghi hình học đã chụp lúc 'closing'. Lỗi ghi ra stderr, không ném: cửa sổ đã đóng rồi, server vẫn phải được tắt. |
| `_nen` | 329 | Chạy 'fn(*args)' trên một luồng daemon mới. Dùng cho mọi việc mà handler 'closing' (luồng giao diện) không được tự làm: hide() và ghi DB. |
| `dang_tat_may` | 335 | Windows đang tắt máy/đăng xuất? Khi đó 'closing' phải cho đóng — chặn lại là làm Windows hiện "chương trình đang ngăn tắt máy". Nơi khác, hoặc không hỏi được th… |
| `_tren_luong_giao_dien` | 348 | Chạy 'fn()' trên luồng giao diện WinForms (form.Invoke), chờ nó xong. |
| `nen_an` | 364 | Bấm X thì ẩn (True) hay đóng thật (False)? Chỉ ẩn khi CÓ khay và đó không phải đường thoát thật. |
| `_import_webview` | 374 | — |
| `_doc_ui_window` | 379 | ui.window đã lưu, đã qua validate. Hỏng hay thiếu thì None — một dòng width=0 trong DB không được thành một cửa sổ không nhìn thấy. |
| `_open_window` | 389 | Tạo cửa sổ và chặn tới khi nó đóng, rồi ghi ui.window. Chỉ hàm này chạm pywebview. |
| `_open_window.closing` | 419 | — |
| `_open_window.focus` | 431 | — |
| `_open_window.dua_len_truoc` | 436 | — |
| `_open_window.on_quit` | 449 | — |
| `_open_window.on_lost` | 460 | — |
| `_open_window.an_neu_con_an` | 469 | — |
| `_open_window.bat_khay` | 475 | — |
| `main` | 498 | Mã thoát: 0 = xong hoặc đã chuyển sang cửa sổ đang mở; 2 = không mở được. |

### `app/export.py` — 13 hàm

> Xuất kết quả tra cứu ra .xlsx.

| Hàm | Dòng | Việc |
|---|---|---|
| `_cot_tu_khoa` | 50 | [(nhãn, khoá)] dựng từ danh sách khoá cột người dùng chọn. |
| `_la_so` | 76 | — |
| `_be_rong` | 81 | — |
| `_tim_theo_truy_van` | 97 | Chạy lại đúng truy vấn của panel, KHÔNG giới hạn số dòng. |
| `_tim_theo_ids` | 107 | Giữ đúng thứ tự người dùng thấy trên màn hình, không phải thứ tự SQL trả về. |
| `_tim_theo_models` | 124 | Trả về [(sản phẩm hoặc None, nguyên văn mã đã dán)], ĐÚNG thứ tự đã dán. |
| `_ten_trong` | 136 | Tên file chưa bị dùng, tạo bằng cờ 'x' nên nguyên tử. |
| `_o_cua_dong` | 156 | Một ô cho mỗi cột: (sản phẩm hoặc None, nguyên văn mã). |
| `build` | 177 | — |
| `_lenh_explorer` | 239 | Dòng lệnh mở Explorer và highlight sẵn file. Trả về CHUỖI, không list. |
| `_duong_dan_hop_le` | 262 | Ba lớp chặn chung cho mọi lệnh mở file trong outputs/ (xem open_in_explorer). |
| `open_file` | 275 | Mở file trong outputs/ bằng ứng dụng mặc định (Excel). Cùng ba lớp chặn. |
| `open_in_explorer` | 283 | Mở Explorer và highlight sẵn file. |

### `app/history.py` — 5 hàm

> Truy vấn lịch sử clone và change log.

| Hàm | Dòng | Việc |
|---|---|---|
| `runs` | 22 | Lịch sử clone, mới nhất trước. 'limit=None' trả về TẤT CẢ. |
| `run_detail` | 40 | — |
| `sku_history` | 59 | — |
| `value_at` | 69 | Giá trị của một ô tại thời điểm kết thúc run_id, tua ngược từ hiện tại. |
| `stats` | 106 | — |

### `app/overview.py` — 9 hàm

> Số liệu tổng hợp và hai danh sách cần xử lý.

| Hàm | Dòng | Việc |
|---|---|---|
| `_rows` | 25 | — |
| `brands` | 33 | Số SKU ĐANG CÓ và tiền vốn tồn kho theo hãng. SKU đã rời Excel không đếm. |
| `statuses` | 56 | SKU CÓ Ô TỔNG TỒN KHO (kể cả 0) theo cột Trạng thái của Excel, kèm tiền vốn. |
| `latest_run` | 84 | Lần chạy gần nhất đã kết thúc. |
| `recent_changes` | 101 | — |
| `missing_price_summary` | 119 | Đếm SKU chưa có Giá List, và chia theo hãng. |
| `missing_price_items` | 141 | — |
| `duplicates` | 162 | Dòng Excel bị bỏ qua vì trùng mã, ở lần chạy OK gần nhất. |
| `build` | 191 | — |

### `app/pl.py` — 6 hàm

> Khung P&L: tính lời lãi một báo giá — thành tiền, giá vốn, tổng, VAT, profit.

| Hàm | Dòng | Việc |
|---|---|---|
| `_chu` | 31 | — |
| `_doc` | 35 | Số dương từ một ô nhập (chuỗi như Đặt hàng, hoặc số từ API). Không đọc ra → None. |
| `doc_gia` | 47 | Giá đang báo: bỏ ký hiệu tiền (₫, đ, vnđ, vnd) rồi đọc như SL của Đặt hàng. |
| `_master` | 52 | {model_norm: dòng products đang có}. Một truy vấn mỗi lô 400 mã. |
| `tinh` | 66 | 'dong' = [{"ma", "sl", "gia"}] theo thứ tự nhập → kết quả từng dòng + tổng. |
| `ghi_excel` | 125 | Kết quả 'tinh' → 'outputs/PL_YYMMDD.xlsx'. Mọi số tính ra là CÔNG THỨC; giá vốn ghi thành số (lấy từ DB lúc xuất). Dòng chưa tính để trống ba ô tiền nên SUM tự … |

### `app/search.py` — 10 hàm

> Quick search và lọc trên bảng products.

| Hàm | Dòng | Việc |
|---|---|---|
| `_fts_query` | 22 | Chuyển chuỗi người dùng gõ thành truy vấn FTS5 an toàn. |
| `_filters` | 53 | — |
| `_order_sql` | 92 | Dựng mệnh đề ORDER BY từ khoá do người dùng chọn. |
| `search` | 128 | — |
| `_shape` | 166 | — |
| `get` | 172 | — |
| `get_by_model` | 178 | — |
| `lookup_many` | 184 | Tra nhiều mã cùng lúc, giữ nguyên thứ tự người dùng nhập. |
| `facets` | 250 | Giá trị có thật trong dữ liệu, để dựng các ô lọc. |
| `facets.distinct` | 252 | — |

### `app/server.py` — 17 hàm

> HTTP server chạy trên localhost. Không framework.

| Hàm | Dòng | Việc |
|---|---|---|
| `_la_ten_tailscale` | 67 | — |
| `set_focus_hook` | 75 | desktop.py đăng ký hàm đưa cửa sổ lên trước. None = không có cửa sổ (chạy test, 'npm run dev') và /api/focus thành no-op. |
| `run_locked` | 82 | Chạy fn(conn) dưới đúng Lock mà mọi request đang dùng. desktop.py ghi ui.window lúc đóng cửa sổ qua đây; connection là same_thread=False và hai luồng cùng chạm … |
| `_lifecycle_instance` | 90 | — |
| `_lifecycle_focus` | 94 | — |
| `_nhung_setting` | 114 | Thay thẻ marker bằng setting hiện có. Không có marker thì trả nguyên. |
| `class _Server` | 127 | ThreadingHTTPServer bật SO_REUSEADDR. Trên Windows cờ đó KHÔNG giống Unix: nó cho tiến trình thứ hai bind đè lên cổng đang có người nghe — hai Product Planner c… |
| `class Handler` | 136 | — |
| `Handler.log_message` | 149 | — |
| `Handler._send` | 152 | — |
| `Handler._host_hop_le` | 160 | Host là một trong các tên của chính app. |
| `Handler._tu_app` | 176 | POST /api/* đến từ chính app? Áp cho MỌI route, trước khi chạy. |
| `Handler.do_GET` | 201 | — |
| `Handler._tai_may` | 252 | Request đến từ chính cửa sổ app trên máy này? |
| `Handler.do_POST` | 278 | — |
| `build` | 324 | Mở DB và bind cổng. Ném OSError nếu cổng bận — desktop.py bắt lỗi đó để dò lại xem có phải một Product Planner khác vừa mở cùng lúc. |
| `run` | 366 | Chặn tới khi stop() được gọi từ luồng khác. |
| `stop` | 371 | Dừng nhận request mới, CHỜ request đang dở xong, rồi đóng DB. |
| `serve` | 385 | Chạy server không có cửa sổ — cho 'npm run dev'. Ctrl+C để dừng. |

### `app/stock.py` — 4 hàm

> Tồn kho: danh sách tồn hiện tại, lịch sử một SKU, tổng hợp.

| Hàm | Dòng | Việc |
|---|---|---|
| `_rows` | 16 | — |
| `list_stock` | 20 | SKU đang có, có ít nhất một ô tồn không NULL. |
| `sku_stock_history` | 66 | Dòng stock_changes của một SKU, mới nhất trước, kèm giờ bắt đầu lần chạy. |
| `summary` | 76 | skus = SKU có Tổng > 0; total_mb/total_mn = tổng theo miền; value_total = tiền vốn đang nằm trong kho. |

### `app/todo.py` — 37 hàm

> Việc cần làm (khung "Việc"): việc, nhật ký tiến độ, gắn mã, nhắc.

| Hàm | Dòng | Việc |
|---|---|---|
| `class _Loi` | 72 | Lỗi do người dùng gửi sai: thông điệp tiếng Việt, trả về dạng {"error"}. |
| `_now` | 80 | — |
| `_tick` | 84 | Thời điểm mới dạng ISO đến giây, LUÔN lớn hơn 'prev'. |
| `_da_attach` | 107 | — |
| `attach` | 111 | ATTACH 'todo.db' vào 'conn' và dựng bảng. Không bao giờ ném: lỗi thì trả '{"ok": False, "error": ...}' và gỡ schema 'todo' để 'available()' là False — app vẫn c… |
| `duong_dan` | 149 | Đường dẫn todo.db của lần attach gần nhất (hoặc mặc định) — cho thông báo lỗi. |
| `available` | 154 | Có schema 'todo' và bảng 'todo.tasks' đọc được? |
| `_ngay` | 175 | '' và None là không có ngày; còn lại phải đúng YYYY-MM-DD. |
| `_ma` | 193 | — |
| `_chuan_hoa` | 205 | Chỉ giữ và kiểm các khoá CÓ MẶT trong 'data' — khoá vắng nghĩa là "giữ nguyên", khác với None ("xoá"). |
| `_text` | 234 | — |
| `_row_task` | 249 | — |
| `_task_dict` | 253 | — |
| `_log_dict` | 277 | — |
| `get_task` | 281 | — |
| `_ngay_cua` | 295 | — |
| `classify` | 299 | (nhóm, số ngày, lý do) của một việc, tính theo 'today'. |
| `summary` | 329 | Đếm theo nhóm trên mọi việc chưa xong. 'need' = quá hạn + đến hạn. |
| `_khong_dau` | 350 | — |
| `_khoa_mac_dinh` | 355 | Nhóm → ưu tiên (high trước) → hạn chót (trống cuối) → tạo trước. |
| `_sap_xep` | 361 | — |
| `list_tasks` | 373 | Danh sách việc đã lọc và sắp, kèm 'summary' TOÀN BỘ (không theo bộ lọc — số "cần xử lý" trên tiêu đề không được nhảy theo ô lọc). |
| `tasks_for_sku` | 420 | Việc CHƯA xong gắn mã này, sắp mặc định. |
| `_ghi_ma` | 434 | — |
| `save_task` | 440 | Không có 'id' thì tạo; có 'id' thì sửa và 'data["updated_at"]' phải khớp DB (chống ghi đè). Khi sửa chỉ các khoá có mặt mới đổi. |
| `_chen` | 453 | INSERT một việc mới từ 'patch' đã chuẩn hoá; trả 'id'. Không commit — người gọi giữ giao dịch (save_task một việc, import_todolist cả file một lần). |
| `_tao` | 473 | — |
| `_sua` | 479 | — |
| `delete_task` | 513 | — |
| `_cham` | 525 | Đánh dấu việc vừa được đụng tới — không đổi 'updated_at'. |
| `add_log` | 533 | — |
| `_row_log` | 549 | — |
| `edit_log` | 553 | — |
| `delete_log` | 569 | — |
| `_doc_todolist` | 590 | Nội dung file dạng chuỗi, hoặc None khi không có file. Notepad lưu BOM UTF-8 + CRLF: 'utf-8-sig' bỏ BOM, 'splitlines()' (người gọi) bỏ \r. Byte hỏng thành U+FFF… |
| `import_todolist` | 601 | Nhập 'TodoList.txt' thành việc: mỗi dòng '-<tên> \| Tiến độ: <ghi chú>'. |
| `pop_import_note` | 648 | Kết quả lần nhập TodoList.txt '{"imported", "skipped"}' — trả đúng MỘT lần rồi xoá; không có gì để báo thì None. |
| `_nhap_neu_can` | 663 | Chỉ nhập khi todo.db còn trống VÀ chưa từng thử nhập. |

### `app/tray.py` — 9 hàm

> Icon khay hệ thống (pystray): Mở Product Planner · Thoát hẳn.

| Hàm | Dòng | Việc |
|---|---|---|
| `make_image` | 34 | Icon tròn màu hoa anh đào, vẽ bằng Pillow — không thêm file ảnh. |
| `class Tray` | 46 | Tay cầm icon đang chạy. 'thread' là luồng pystray (để test chờ nó xong). |
| `Tray.__init__` | 49 | — |
| `Tray.stop` | 54 | Gỡ icon. Gọi mấy lần cũng được, nuốt mọi lỗi. |
| `_rieng` | 63 | Action cho pystray: chạy 'fn' trên luồng daemon riêng, trả về ngay. |
| `_rieng.chay` | 65 | — |
| `_bao_loi` | 75 | — |
| `create` | 79 | Dựng icon khay trên luồng riêng. Trả 'Tray', hoặc 'None' nếu không có khay. |
| `create.setup` | 103 | — |
| `create.chay` | 111 | — |

### `app/ui_settings.py` — 4 hàm

> Setting giao diện lưu trong bảng 'settings', khoá 'ui.*', giá trị JSON.

| Hàm | Dòng | Việc |
|---|---|---|
| `_so` | 46 | Số thực hữu hạn, không phải bool. Trả về None nếu không phải. |
| `validate` | 55 | Trả về giá trị đã chuẩn hoá, hoặc ném ValueError với lý do đọc được. |
| `read_all` | 122 | Mọi khoá ui.* hợp lệ đang có. Giá trị không đọc được (JSON hỏng) bị bỏ qua — một dòng hỏng không được làm mất cả bộ setting. Khoá 'ui.*' lạ (bản cũ, sửa tay) cũ… |
| `apply` | 139 | Ghi các khoá được gửi. None là xoá. Kiểm tra TẤT CẢ trước khi ghi bất kỳ khoá nào — một khoá sai thì lần gọi đó không để lại dấu vết. |

### `chay.py` — 0 hàm

> Chạy Product Planner kèm cửa sổ console và DevTools (F12) — dùng khi cần xem lỗi.

(không có hàm — điểm vào hoặc hằng số)

### `scripts/clone_daily.py` — 2 hàm

> Clone tự động, chạy bằng Task Scheduler.

| Hàm | Dòng | Việc |
|---|---|---|
| `log` | 20 | — |
| `main` | 31 | — |

### `scripts/lam_sach_mau_dat_hang.py` — 1 hàm

> Làm sạch hai file mẫu phiếu đề nghị mua hàng cho khung Đặt hàng.

| Hàm | Dòng | Việc |
|---|---|---|
| `lam_sach` | 27 | — |

### `scripts/thu_claude_bom.py` — 7 hàm

> Thử 'claude -p' trên máy thật với đúng bộ cờ mà khung BOM sẽ dùng.

| Hàm | Dòng | Việc |
|---|---|---|
| `mcp_gia` | 37 | JSON-RPC 2.0 theo dòng trên stdio — đủ cho initialize/list/call. |
| `mcp_gia.gui` | 39 | — |
| `tim_claude` | 67 | — |
| `chay` | 75 | — |
| `mot_lan` | 87 | — |
| `main` | 124 | — |
| `main.in_ra` | 135 | — |

**Tổng: 427 hàm.**

## B. Route API

Mọi route: `POST /api/<tên>`, thân JSON, trả JSON. Lỗi người dùng → 400 `{error}`; thiếu
tham số → 400 `Thiếu tham số …`; lỗi khác → 500 `<Lớp>: <câu>`; route lạ → 404.
*Quyền*: **mọi nơi** = cả máy tính lẫn điện thoại qua Tailscale; **tại máy** = request qua
`tailscale serve` bị 403, chạy ngoài khoá DB (`LOCAL_ONLY`); **tại máy + DB** = 403 qua
Tailscale, chạy dưới khoá DB (`LOCAL_DB`).

| # | Route | Hàm Python | Quyền |
|---|---|---|---|
| 1 | `meta` | `api.meta` | mọi nơi |
| 2 | `status` | `api.status` | mọi nơi |
| 3 | `search` | `api.do_search` | mọi nơi |
| 4 | `lookup_many` | `api.do_lookup_many` | mọi nơi |
| 5 | `facets` | `api.do_facets` | mọi nơi |
| 6 | `overview` | `api.do_overview` | mọi nơi |
| 7 | `missing_price` | `api.do_missing_price` | mọi nơi |
| 8 | `duplicates` | `api.do_duplicates` | mọi nơi |
| 9 | `stock` | `api.do_stock` | mọi nơi |
| 10 | `product` | `api.product` | mọi nơi |
| 11 | `runs` | `api.runs` | mọi nơi |
| 12 | `run_detail` | `api.run_detail` | mọi nơi |
| 13 | `clone_now` | `api.clone_now` | mọi nơi |
| 14 | `set_source` | `api.set_source` | tại máy + DB |
| 15 | `export` | `api.do_export` | tại máy + DB |
| 16 | `open_export` | `api.do_open_export` | tại máy |
| 17 | `ui_settings` | `api.do_ui_settings` | mọi nơi |
| 18 | `ui_settings_set` | `api.do_ui_settings_set` | mọi nơi |
| 19 | `tailscale_status` | `api.tailscale_status` | tại máy |
| 20 | `tailscale_on` | `api.tailscale_on` | tại máy |
| 21 | `tailscale_off` | `api.tailscale_off` | tại máy |
| 22 | `todo_list` | `api.do_todo_list` | mọi nơi |
| 23 | `todo_get` | `api.do_todo_get` | mọi nơi |
| 24 | `todo_save` | `api.do_todo_save` | mọi nơi |
| 25 | `todo_delete` | `api.do_todo_delete` | mọi nơi |
| 26 | `todo_log_add` | `api.do_todo_log_add` | mọi nơi |
| 27 | `todo_log_edit` | `api.do_todo_log_edit` | mọi nơi |
| 28 | `todo_log_delete` | `api.do_todo_log_delete` | mọi nơi |
| 29 | `todo_for_sku` | `api.do_todo_for_sku` | mọi nơi |
| 30 | `todo_summary` | `api.do_todo_summary` | mọi nơi |
| 31 | `bom_check` | `api.do_bom_check` | tại máy |
| 32 | `bom_claude_login` | `api.do_bom_claude_login` | tại máy |
| 33 | `bom_start` | `api.do_bom_start` | tại máy + DB |
| 34 | `bom_status` | `api.do_bom_status` | tại máy + DB |
| 35 | `bom_cancel` | `api.do_bom_cancel` | tại máy + DB |
| 36 | `bom_lessons` | `api.do_bom_lessons` | tại máy + DB |
| 37 | `bom_lesson_decide` | `api.do_bom_lesson_decide` | tại máy + DB |
| 38 | `bom_lesson_toggle` | `api.do_bom_lesson_toggle` | tại máy + DB |
| 39 | `bom_history` | `api.do_bom_history` | tại máy + DB |
| 40 | `bom_open` | `api.do_bom_open` | tại máy + DB |
| 41 | `bom_history_delete` | `api.do_bom_history_delete` | tại máy + DB |
| 42 | `bom_lesson_delete` | `api.do_bom_lesson_delete` | tại máy + DB |
| 43 | `bom_lesson_add` | `api.do_bom_lesson_add` | tại máy + DB |
| 44 | `bom_learn` | `api.do_bom_learn` | tại máy + DB |
| 45 | `bom_codes` | `api.do_bom_codes` | tại máy + DB |
| 46 | `dat_hang_review` | `api.do_dat_hang_review` | tại máy + DB |
| 47 | `dat_hang_xuat` | `api.do_dat_hang_xuat` | tại máy + DB |
| 48 | `dat_hang_lich_su` | `api.do_dat_hang_lich_su` | tại máy + DB |
| 49 | `dat_hang_mo` | `api.do_dat_hang_mo` | tại máy + DB |
| 50 | `dat_hang_xoa_lan` | `api.do_dat_hang_xoa_lan` | tại máy + DB |
| 51 | `pl_tinh` | `api.do_pl_tinh` | tại máy + DB |
| 52 | `pl_xuat` | `api.do_pl_xuat` | tại máy + DB |
| 53 | `pl_mo` | `api.do_pl_mo` | tại máy + DB |

Hai route vòng đời (ngoài `api.ROUTES`, chỉ `desktop` gọi): `instance`, `focus`.

## C. Cấu trúc 4 file SQLite (phải giữ nguyên)

`productplanner.db` SCHEMA_VERSION = 6; `todo.db` = 1; `bom.db` = 1; `dat_hang.db` = 1.
Ba file phụ ATTACH vào cùng kết nối với tên schema bên dưới. Chỉ mục, trigger và câu
`CREATE` đầy đủ: đọc `sqlite_master` của file thật — bản Rust tạo mới phải ra **cùng** câu `CREATE`.

- `main.changes`: id, run_id, kind, sku_id, model_norm, field, label, old_value, new_value, changed_at
- `main.products`: sku_id, model_norm, model, brand, category, series, product_name, description, specs, note, weight_box_kg, box_l_cm, box_w_cm, box_h_cm, pack_qty, weight_carton_kg, carton_l_cm, carton_w_cm, carton_h_cm, carton_qty, catalogue, image, fob_usd, pct_import, pct_ship, pct_sales_staff, pct_marketing, pct_other, cost_ship_vnd, cost_sales_staff_vnd, cost_marketing_vnd, cost_other_vnd, list_factor, price_nk_usd, price_nk_vnd, cost_vnd, list_price, price_retail, price_oem, price_dealer, price_panel, bonus_quarter, bonus_year, stock_mb, stock_mn, stock_total, incoming_qty, so_m01, so_m02, so_m03, so_m04, so_m05, so_m06, so_m07, so_m08, so_m09, so_m10, so_m11, so_m12, so_total, sale_freq, sale_months, sale_status, profit_panel_tbp, profit_panel_buh, profit_panel_gdkd, profit_panel_tgd, pct_profit_panel_tbp, pct_profit_panel_buh, pct_profit_panel_gdkd, pct_profit_panel_tgd, profit_dealer_tbp, profit_dealer_buh, profit_dealer_gdkd, profit_dealer_tgd, pct_profit_dealer_tbp, pct_profit_dealer_buh, pct_profit_dealer_gdkd, pct_profit_dealer_tgd, extra, reserved_qty, row_hash, excel_row, first_seen_run, last_seen_run, is_present, created_at, updated_at
- `main.products_fts`: model, product_name, description, specs, series, brand, category
- `main.run_warnings`: id, run_id, kind, model, excel_row, detail
- `main.schema_log`: id, run_id, position, header_text, mapped_to, status
- `main.settings`: key, value
- `main.stock_changes`: id, run_id, sku_id, model_norm, old_mb, new_mb, old_mn, new_mn, old_total, new_total, changed_at
- `main.sync_runs`: run_id, started_at, finished_at, trigger, source_path, source_mtime, source_size, source_sha256, status, rows_read, rows_new, rows_changed, rows_gone, rows_returned, cells_changed, stock_changed, note, error
  - chỉ mục/trigger `main`: idx_chg_run, idx_chg_sku, idx_products_brand, idx_products_category, idx_products_present, idx_products_series, idx_runs_started, idx_schema_run, idx_stk_run, idx_stk_sku, idx_warn_run, products_ad, products_ai, products_au
- `todo.meta`: key, value
- `todo.task_logs`: id, task_id, text, created_at, edited_at
- `todo.task_skus`: task_id, sku_id
- `todo.tasks`: id, title, description, status, priority, due_date, remind_date, created_at, updated_at, touched_at, done_at
  - chỉ mục/trigger `todo`: idx_task_logs_task, idx_task_skus_sku
- `bom.lessons`: id, kind, khoa, gia_tri, status, nguon, so_lan, ly_do, bang_chung, thay_cho, created_at, decided_at
- `bom.lines`: id, run_id, stt, ten, ma_goc, hang_goc, dvt, sl, script_sku, script_status, muc, ghi_chu, final_sku, nguon, ly_do, them_sau_stt
- `bom.meta`: key, value
- `bom.runs`: id, created_at, finished_at, kind, input_name, input_sha256, status, cham_toan_bo, model, effort, claude_status, n_dong, n_chac, n_gui, n_sua, n_them, diem, nhan_xet, out_file, cost_usd, error
  - chỉ mục/trigger `bom`: lessons_khoa, lines_run
- `dh.dong`: id, lan_id, stt, ma_nhap, sku_id, plan, ton, dang_ve, giu, kha_dung, ban_1, ban_2, ban_3, den, sl_dat, trong_phieu, ly_do
- `dh.lan`: id, xuat_luc, ngay_phieu, thang_plan, nguoi_de_nghi, so_dong, so_du, so_thieu, so_moi, file_trinh_chieu, file_trinh_ky, file_check_erp
- `dh.meta`: key, value
  - chỉ mục/trigger `dh`: dong_sku

## D. Khoá trong bảng `settings`

Không phải `ui.*`: `db_version`, `source_path`, `last_clone_at`, `excel_param.col<n>` (tham số dòng 2 của Master, clone ghi/xoá).
`ui.*` (kiểm tra trong `ui_settings.validate`): `ui.bgBlur`, `ui.bomClaude`, `ui.bomEffort`, `ui.bomModel`, `ui.dhNguoiDeNghi`, `ui.drum`, `ui.exportCols`, `ui.panelOp`, `ui.theme`, `ui.window`.

## E. Test Python (danh mục hành vi phải có test Rust tương ứng)

| File | Số test |
|---|---|
| `test_api.py` | 30 |
| `test_bom_api.py` | 22 |
| `test_bom_cham.py` | 14 |
| `test_bom_claude.py` | 16 |
| `test_bom_doc.py` | 13 |
| `test_bom_kho.py` | 12 |
| `test_bom_khop.py` | 20 |
| `test_bom_mcp.py` | 8 |
| `test_bom_review.py` | 18 |
| `test_bom_that.py` | 4 |
| `test_bom_them.py` | 16 |
| `test_bom_xuat.py` | 9 |
| `test_clone.py` | 34 |
| `test_clone_savepoint.py` | 4 |
| `test_cot_mo_rong.py` | 12 |
| `test_cot_phan_quyen.py` | 14 |
| `test_cot_theo_doi.py` | 6 |
| `test_dat_hang_api.py` | 16 |
| `test_dat_hang_du_lieu.py` | 5 |
| `test_dat_hang_kho.py` | 6 |
| `test_dat_hang_tinh.py` | 10 |
| `test_dat_hang_xuat.py` | 8 |
| `test_db_migrate.py` | 25 |
| `test_desktop.py` | 77 |
| `test_giao_dien.py` | 51 |
| `test_mau_sac.py` | 18 |
| `test_phuc_vu_build.py` | 14 |
| `test_pl.py` | 12 |
| `test_pl_api.py` | 7 |
| `test_pl_xuat.py` | 5 |
| `test_sap_xep.py` | 14 |
| `test_search.py` | 17 |
| `test_server.py` | 35 |
| `test_stock_api.py` | 21 |
| `test_tailscale.py` | 26 |
| `test_todo.py` | 42 |
| `test_ton_kho.py` | 30 |
| `test_tong_quan.py` | 27 |
| `test_tra_nhieu_ma.py` | 20 |
| `test_trang_thai.py` | 9 |
| `test_tray.py` | 12 |
| `test_ui_settings.py` | 31 |
| `test_xuat_file.py` | 45 |
| **Tổng** | **835** |

## F. Lệnh ngoài và file tool đụng tới

- `tailscale`: `app/api.py`
- `claude`: `app/bom/claude.py`, `app/bom/kho.py`, `scripts/thu_claude_bom.py`
- `cmd.exe`: `app/bom/claude.py`
- `taskkill`: `app/bom/claude.py`
- `explorer`: `app/export.py`
- Đọc: Excel nguồn (`settings.source_path`, sheet `Master_Data`, `Stockuptodate`), `../TodoList.txt` (một lần), mẫu `app/dat_hang/mau/*.xlsx`, lời dặn `app/bom/loi_dan/*.md`, file BOM/ảnh/PDF người dùng đưa vào, Excel BOM đã sửa (học), `web/**`.
- Ghi: `data/*.db` (+ `-wal`/`-shm`), `data/clone.log` (chỉ lệnh clone), `data/productplanner-v<n>.bak` (chỉ khi nâng cấp schema), `outputs/*.xlsx`, thư mục tạm (bản chép Excel nguồn, `mcp.json` cho Claude).
