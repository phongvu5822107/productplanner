# Khung "BOM" — bốc BOM tự động, Claude chấm, tự học — Design

Ngày: 2026-10-03 · Trạng thái: **hoàn tất 2026-10-03** — đã triển khai, người dùng thử tay đạt.
Bổ sung ngày 03/10 sau khi thử tay: công tắc có đèn Dùng Claude / Chấm toàn bộ, tự thêm bài học, nạp Excel đã sửa, xoá lịch sử và bài học, tab Bài học mặc định thu gọn (xem README mục BOM).

## Mục tiêu

Khách gửi danh sách thiết bị (thường là BOM của hãng khác, ví dụ Chint), cần
ra **danh sách mã Tengen tương đương kèm tồn, giá** để báo giá. Hiện làm tay.

Khung thứ 6 "BOM" trong Product Planner nhận BOM, khớp mã bằng luật (script),
nhờ Claude chấm những dòng script chưa chắc, rồi ghi Excel vào `outputs/`. Mỗi
chỗ Claude sửa được đề xuất thành **bài học**; bài học bạn duyệt sẽ được script
dùng ở các lần sau, để **càng dùng càng ít phải gọi Claude**.

Một người dùng, chỉ trên máy tính.

## Căn cứ: thử nghiệm ngày 02/10

Script thử nghiệm (luật thuần, không LLM) trên hai BOM thật:

| BOM | Kiểu | Kết quả |
|---|---|---|
| BOM Chint 23 dòng | Có cột tên + quy cách, mã Chint, SL | 23/23 trùng đáp án người dùng chọn tay (sau khi thêm 2 luật) |
| `testbaogia.xlsx` 31 dòng | Chỉ có mô tả, không tiêu đề, không SL, nhiều thiết bị phụ | 30/31 có mã đề xuất, 1 không có trong danh mục (công tơ) |

Kết luận: BOM viết theo kiểu `loại + cực + A + kA` thì luật gần như chắc
chắn đúng. Chỗ cần người/Claude là thông tin BOM **không ghi** (khung cuộn cắt,
cỡ lỗ CT, màu đèn, số cực chống sét) và cách viết lạ. Script thử nghiệm ở
`~/bom-spike/` trên máy ảo — không thuộc repo, chỉ là tham chiếu khi viết lại.

## Đã chốt

| Chủ đề | Quyết định |
|---|---|
| Vị trí | Khung thứ 6 "BOM" của trống, sau Việc. **Chỉ máy tính**: điện thoại không thấy tab, không thấy mặt |
| Đầu vào | Excel (`.xlsx/.xlsm`), CSV, **dán chữ**, ảnh (`.png/.jpg/.jpeg/.webp`), **PDF** |
| Luồng danh sách | Excel / CSV / dán chữ → script khớp → Claude chấm → Excel |
| Luồng ảnh/PDF | Claude đọc ra bảng đúng khuôn → script khớp → Claude chấm → Excel |
| Khi nào gọi Claude chấm | Mặc định chỉ các dòng script **chưa chắc**; script chắc hết thì không gọi. Công tắc **Chấm toàn bộ** cho từng lần |
| Claude tra DB thế nào | **Lai**: gửi kèm 10–20 ứng viên mỗi dòng **và** cho bộ công cụ tra cứu chỉ-đọc (MCP) |
| Claude được làm gì | Giữ / đổi mã / báo không có / **thêm dòng thiếu**, kèm lý do; đề xuất bài học. Chỉ mã có thật trong DB |
| Bài học | Bốn khuôn; **mọi bài học chờ người dùng duyệt** trong khung BOM |
| Kết quả | File Excel trong `outputs/` + nút Mở file. Không sửa bảng trong app |
| Lịch sử | `data/bom.db` riêng: lần chạy, từng dòng, bài học, điểm |
| Model / effort | Chọn trong khung BOM: model (Haiku · **Sonnet** · Opus) và effort (low · **medium** · high · xhigh · max). Nhớ lựa chọn lần trước |
| Claude chạy bằng | `claude -p` (Claude Code CLI) với **đăng nhập gói Claude** của người dùng — không API key |
| Không có Claude | Danh sách vẫn ra Excel bằng script, ghi "chưa chấm: <lý do>". Ảnh/PDF báo lỗi rõ |
| Truy cập | Mọi lệnh BOM **chỉ nhận yêu cầu từ chính máy tính**; yêu cầu qua Tailscale bị từ chối |

## Ngoài phạm vi

- Sửa bảng kết quả trong app, thả lại Excel đã sửa để học (có thể làm sau).
- Q&A tự do, hỏi theo tài liệu hãng.
- Khớp sang Shizuma/Megmeet — v1 chỉ đề xuất mã **Tengen** (Shizuma có đèn báo,
  công tắc; để sau).
- Tải Excel về điện thoại.
- Chạy song song nhiều BOM.

## Kiến trúc

Gói mới `app/bom/`, tách khỏi phần đang có như `todo.py`:

| File | Việc |
|---|---|
| `doc.py` | Đầu vào → danh sách dòng `{ten, ma, hang, dvt, sl}`. Excel/CSV: tự tìm dòng tiêu đề trong 15 dòng đầu; không có tiêu đề thì cột nhiều chữ nhất là tên; không có cột SL thì SL = 1 và ghi chú. Dán chữ: mỗi dòng một mục, tách cột theo tab (copy từ Excel) |
| `khop.py` | Bộ khớp mã: các luật của script thử nghiệm viết lại có test, cộng bài học đã duyệt. Trả mỗi dòng: mã chọn, trạng thái, **mức chắc**, ghi chú giả định, phương án khác |
| `ung_vien.py` | Ứng viên cho dòng chưa chắc: cùng loại, nới dần điều kiện (bỏ kA → bỏ A chính xác → cùng loại), tối đa 20 |
| `claude.py` | Gọi `claude -p`: kiểm tra, đọc ảnh/PDF, chấm. Hết giờ, huỷ, dịch lỗi |
| `mcp_tra.py` | Bộ công cụ tra cứu cho Claude, chạy như tiến trình con qua stdio |
| `kho.py` | `data/bom.db`: schema, lần chạy, dòng, bài học, điểm |
| `xuat.py` | Ghi Excel vào `outputs/`, đặt tên theo quy tắc của `export.py` |
| `chay.py` | Điều phối một lần chạy trong luồng nền; tiến độ; huỷ |

`api.py` thêm các lệnh `bom_*`; `server.py` thêm chặn truy cập từ xa cho chúng.
React thêm `features/bom/`.

### Luồng một lần chạy

Chạy nền; khung BOM hỏi tiến độ mỗi giây (như Clone).

```
1. Nhận đầu vào ─┬─ Excel / CSV / dán chữ ──────────────────────► dòng
                 └─ ảnh / PDF ─► Claude đọc ra JSON đúng khuôn ─► dòng (+ cảnh báo đọc)
2. khop.py khớp từng dòng (luật + bài học đã duyệt)
3. Chọn dòng gửi Claude: chưa chắc — hoặc tất cả nếu "Chấm toàn bộ"
     └─ không có dòng nào → bỏ qua bước 4
4. Claude chấm (dòng + ứng viên + BOM rút gọn làm ngữ cảnh + công cụ tra cứu)
     → server kiểm kết quả (mục "Kiểm kết quả Claude")
5. Lưu bom.db: lần chạy, dòng, điểm, bài học chờ duyệt
6. Ghi Excel vào outputs/ → khung BOM: "Xong" + Mở file
```

Lỗi bước 4 → vẫn ghi Excel từ kết quả script, `claude_status = "lỗi: <lý do>"`.
Lỗi bước 1 (ảnh/PDF) → lần chạy `failed`, báo lỗi, không ghi file.

Một lúc chỉ một lần chạy; bấm chạy khi đang chạy → "Đang bốc BOM khác".
**Huỷ** → dừng cả cây tiến trình Claude, lần chạy `cancelled`, không ghi file.
Thoát hẳn app từ khay khi đang chạy → huỷ như trên.

## Bộ khớp mã (`khop.py`)

Chỉ đề xuất mã `brand = 'Tengen'`, `is_present = 1`.

**Tách thông số** từ tên + mã gốc: loại, số cực (`3P`, `1P+N`, `3 cực`), In (A),
dòng cắt (kA), dòng rò (mA), đặc tính B/C/D (`C40`, `đặc tính D`), điện áp cuộn
hút, tiếp điểm phụ, tỷ số CT (`500/5`), kVAr, số cấp, số vị trí, khung Chint
(`NXM-250` → 250). Thông số lấy từ cột tên trước, thiếu mới lấy từ mã gốc.

**Luật trong code** (logic, không phải dữ liệu):

| Loại | Luật |
|---|---|
| MCCB / MCB / RCBO / ELCB / RCCB / ACB | Cùng loại, cùng cực, cùng In, đặc tính đúng (MCB/RCBO), dòng rò đúng, **kA ≥ yêu cầu**; xếp kA gần nhất → đủ tồn → giá List thấp |
| MCCB dòng lẻ | Không có In cố định đủ kA → **MCCB chỉnh dòng** có dải chứa giá trị ("đặt 175A") → không có thì In lớn hơn gần nhất ("cần kiểm") |
| Contactor | Ie ≥ yêu cầu (nhỏ nhất đủ), đúng điện áp cuộn, đúng tiếp điểm phụ |
| Cuộn cắt | Lắp cho **MCCB ở dòng ngay phía trên** → khung của mã Tengen đã chọn cho dòng đó; mã Chint lệch khung thì ghi cảnh báo. Không có MCCB phía trên thì giải mã khung từ mã gốc. Ưu tiên lắp trái nếu cùng tồn |
| Biến dòng | Đúng tỷ số; cỡ lỗ không ghi → tồn → giá ("cần kiểm") |
| Tụ bù / bộ điều khiển | Đúng kVAr + điện áp / đúng số cấp (ưu tiên 380V) |
| Đèn báo pha | Bộ 3 màu đỏ/vàng/xanh 220VAC, ghi "SL ×3" |
| Chuyển mạch vôn | 7 vị trí → sơ đồ YH3/3; 4 vị trí → YH2/2 |
| Đồng hồ Ampe/Volt | Khớp theo tên; ghi "thang đo kiểm khi đặt hàng" |

**Mức chắc** của một dòng — quyết định có gửi Claude không:

| Mức | Khi nào | Gửi Claude |
|---|---|---|
| `chac` | Khớp đủ mọi thông số BOM có ghi, không giả định nào; hoặc khớp theo bài học **ghi nhớ dòng** | Chỉ khi Chấm toàn bộ |
| `kiem` | Có giả định (mặc định, chỉnh dòng, In gần nhất, cuộn cắt, CT…), nâng cấp kA, nhiều phương án ngang nhau | Có |
| `khong` | Không nhận ra loại / không có mã | Có |

## Bài học

### Bốn khuôn

| Loại (`kind`) | Khoá → giá trị | Ví dụ |
|---|---|---|
| `ghi_nho` | mã gốc chuẩn hoá (hoặc tên chuẩn hoá nếu không có mã) → `sku_id` | `NXM-250S/3300 160A` → TGM1N-160L/3300 160A |
| `dong_nghia` | cụm từ (chữ hoa, bỏ khoảng trắng thừa) → loại | `APTOMAT KHỐI` → MCCB |
| `mac_dinh` | `loại.thông_số` → giá trị | `SPD.cuc` → `3P+N` |
| `giai_ma` | regex trên mã gốc → `{thông_số: giá trị}` | `^SHT-?M3` → `{khung_hang: 250}` |

Thứ tự áp khi khớp một dòng: `ghi_nho` (trúng là xong, mức `chac`) →
`giai_ma` + `dong_nghia` để tách thông số → luật trong code → `mac_dinh` cho
thông số còn thiếu (mỗi lần áp ghi vào ghi chú, mức `kiem`).

Regex của `giai_ma` được kiểm khi lưu (biên dịch được, dài ≤ 200 ký tự) và chạy
với giới hạn độ dài chuỗi đầu vào để tránh treo.

### Vòng đời

```
Claude đề xuất ─► cho_duyet ─┬─ Duyệt ─► da_duyet ─(Tắt)─► tat ─(Bật)─► da_duyet
                             └─ Bỏ ────► da_bo   (Claude không được đề xuất lại đúng khoá+giá trị)
```

- Đề xuất trùng khoá + giá trị với bài `cho_duyet` → tăng `so_lan`, thêm bằng chứng.
- Trùng khoá, **khác giá trị** với bài `da_duyet` → hiện thành **"Sửa bài cũ"**
  (cũ → mới); duyệt thì bài cũ chuyển `tat`, bài mới `da_duyet`.
- Trùng bài `da_bo` → server loại, không lưu.
- Chỉ áp từ lần chạy **sau** khi duyệt.

### Nạp sẵn

Lúc tạo `bom.db`, nạp các luật-dữ-liệu của script thử nghiệm thành bài học
`da_duyet`, nguồn `co_san`: từ đồng nghĩa (Aptomat/CB khối → MCCB, CB tép →
MCB, chống giật/chống rò → RCBO/RCCB, máy cắt không khí → ACB, khởi động từ →
Contactor…), mặc định (Contactor tiếp điểm → 1NO+1NC; SPD cực → 3P+N, Imax →
nhỏ nhất; cuộn cắt điện áp → AC220V), giải mã Chint (`SHT-M1..M7` → khung;
`NXC-` → 1NO+1NC; `NXM-<n>` → khung n). Người dùng tắt được như mọi bài.

## Dữ liệu — `data/bom.db`

SQLite riêng, `BOM_SCHEMA_VERSION = 1`, `ATTACH … AS bom` vào kết nối chính như
`todo.db` (một kết nối, một khoá). Nâng cấp sau này sao lưu `bom-v<N>.bak`.
Không dựng lại được từ Excel — README ghi vào mục sao lưu.

| Bảng | Cột chính |
|---|---|
| `runs` | `id`, `created_at`, `finished_at`, `kind` (`excel·csv·text·image·pdf`), `input_name`, `input_sha256`, `status` (`running·done·failed·cancelled`), `cham_toan_bo`, `model`, `effort`, `claude_status` (`da_cham·bo_qua·khong_co_claude·loi: …`), `n_dong`, `n_chac`, `n_gui`, `n_sua`, `n_them`, `diem` (NULL nếu không chấm toàn bộ), `nhan_xet`, `out_file`, `cost_usd`, `error` |
| `lines` | `id`, `run_id`, `stt`, `ten`, `ma_goc`, `hang_goc`, `dvt`, `sl`, `script_sku`, `script_status`, `muc`, `ghi_chu`, `final_sku`, `nguon` (`script·bai_hoc·claude_sua·claude_them`), `ly_do`, `them_sau_stt` |
| `lessons` | `id`, `kind`, `khoa`, `gia_tri` (JSON), `status`, `nguon` (`co_san·claude`), `so_lan`, `ly_do`, `bang_chung` (JSON: `[{run_id, stt}]`), `thay_cho` (id bài cũ khi là "sửa bài cũ"), `created_at`, `decided_at` |

Không lưu bản sao file đầu vào (chỉ tên + sha256); các dòng đã đọc nằm trong `lines`.

**Điểm:** lần **Chấm toàn bộ**: `diem` = % dòng script chọn mà Claude giữ
nguyên (`giu`), tính trên dòng script có mã. Lần thường: khung hiện
"`n_chac`/`n_dong` dòng script tự chắc". Khung hiện 10 lần gần nhất.

## Claude

### Lệnh gọi

Mỗi lần gọi chạy trong thư mục tạm riêng (file đầu vào ảnh/PDF chép vào đó):

```
claude -p --output-format json --json-schema <khuôn>
       --restricted --tools "Read"
       --strict-mcp-config --mcp-config <mcp.json> --allowedTools "Read,mcp__pp__*"
       --permission-mode dontAsk --permission-prompts none
       --system-prompt-file <loi_dan.md>
       --model <haiku|sonnet|opus> --effort <low|medium|high|xhigh|max>
       --max-turns <n> --no-session-persistence --disable-slash-commands
```

- Lời nhắn (prompt) đưa qua stdin, không qua dòng lệnh (giới hạn độ dài Windows).
- Tìm `claude`: `shutil.which("claude")`, rồi `%USERPROFILE%\.local\bin\claude.exe`.
- Windows: `CREATE_NO_WINDOW` + nhóm tiến trình riêng để huỷ được cả cây.
- Không dùng `--bare` (bắt buộc API key). Cần Claude Code ≥ 2.1.259.
- Model nào không nhận mức effort đã chọn → báo lỗi nguyên văn, gợi ý hạ effort.
- Model + effort lưu trong setting giao diện (`ui_settings`), nhớ lần trước.

**Kiểm tra Claude** (nút + tự chạy lần đầu mở khung): `claude --version` và
`claude auth status` → `san_sang` · `chua_cai` · `ban_cu (<x>)` · `chua_dang_nhap`.

### Bộ công cụ tra cứu (`mcp_tra.py`)

Server MCP qua stdio, Python thuần (JSON-RPC tối thiểu: `initialize`,
`tools/list`, `tools/call`), mở `productplanner.db` và `bom.db` **chỉ-đọc**.

| Công cụ | Vào | Ra |
|---|---|---|
| `tim_ma` | `loai?`, `tu_khoa?`, `thong_so?` (`cuc`, `a`, `ka`, `ma`, `cong`, `v`…), `chi_con_ton?` | ≤ 20 mã: `sku_id`, model, tên, thông số, tồn MB/MN, giá List |
| `xem_ma` | `sku_id` hoặc `model` | Đủ thông tin một mã |
| `bai_hoc` | — | Bài học `da_duyet` và `da_bo` |

### Đọc ảnh/PDF

Khuôn trả về:
`{ "dong": [{"ten","ma","hang","dvt","sl"}], "canh_bao": [{"stt","noi_dung"}] }`.
Cảnh báo (chữ mờ, SL không chắc…) vào ghi chú dòng tương ứng. 0 dòng → lỗi
"Không đọc được BOM trong file".

### Chấm

Gửi: các dòng cần chấm (dòng gốc, mã script, trạng thái, giả định, ứng viên với
thông số + tồn + giá), BOM rút gọn toàn bộ (stt, tên, mã gốc, mã script) làm
ngữ cảnh. Khuôn trả về:

```json
{ "dong":    [{"stt": 7, "ket_luan": "giu|doi|khong_co", "sku_id": 1234, "ly_do": "…"}],
  "them":    [{"sau_stt": 7, "sku_id": 1250, "sl": 2, "ly_do": "…"}],
  "bai_hoc": [{"loai": "ghi_nho|dong_nghia|mac_dinh|giai_ma", "khoa": "…", "gia_tri": "…", "ly_do": "…", "bang_chung": [7]}],
  "nhan_xet": "…" }
```

### Kiểm kết quả Claude

- `sku_id` phải tồn tại, `brand = 'Tengen'`, `is_present = 1` — sai thì bỏ, dòng
  giữ mã script, ghi "Claude đề xuất mã không có (<id>)".
- `stt` phải là dòng đã gửi; dòng gửi mà Claude không trả → giữ mã script, ghi "Claude không chấm".
- `them.sl` > 0; `sau_stt` phải có thật.
- Bài học đúng một trong bốn khuôn; `giai_ma` regex hợp lệ; trùng `da_bo` → loại.
- JSON sai khuôn / không parse được → như lỗi bước 4.

### Giới hạn

Đọc ảnh/PDF ≤ 5 phút; chấm ≤ 10 phút; `--max-turns` 30. File đầu vào ≤ 20MB.

## Giao diện — `features/bom/`

Mặt thứ 6 của trống, tên tab **BOM**. Màn hẹp (≤ 700px): bỏ khỏi danh sách mặt
và tab đáy (vẫn 5 tab). Bốn vùng trên xuống:

1. **Đầu vào** — vùng kéo thả / chọn file (Excel, CSV, ảnh, PDF) và nút **Dán
   chữ** (ô văn bản). Hàng tuỳ chọn: ☐ Chấm toàn bộ · Model ▾ · Effort ▾ ·
   **Bốc BOM**. Dòng chữ nhỏ: dữ liệu gửi lên Claude gồm dòng BOM, ứng viên
   (mã, thông số, tồn, giá List) và ảnh/PDF. Góc phải: trạng thái Claude +
   **Kiểm tra**.
2. **Tiến độ** (khi chạy) — các bước Đọc đầu vào → Khớp mã → Claude chấm (n
   dòng) → Ghi Excel, thời gian đã chạy, **Huỷ**.
3. **Kết quả** (khi xong) — tên file, số dòng, script chắc, Claude sửa / thêm,
   điểm (nếu chấm toàn bộ), nhận xét của Claude; **Mở file** · **Mở thư mục**.
   Lỗi → thông báo lỗi nguyên văn đã dịch.
4. **Bài học chờ duyệt (n)** — mỗi bài: loại, khoá → giá trị (hoặc cũ → mới),
   lý do, số lần, dòng làm bằng chứng; **Duyệt** · **Bỏ**. Bên cạnh: **Lịch
   sử** (10 lần gần nhất: ngày, đầu vào, chấm toàn bộ?, điểm, thời gian, Mở
   file) và **Bài học đã duyệt (n)** (lọc theo loại, **Tắt/Bật**).

Truyền file: base64 trong JSON như các lệnh hiện có; quá 20MB báo trước khi gửi.
Mở file / thư mục: dùng lại cơ chế của nút Xuất.

## Excel

`outputs/BOM_<tên đầu vào>_<yymmdd>.xlsx` (trùng tên → hậu tố như `export.py`).

**Sheet "BOM":** STT · Tên gốc · Mã gốc · Hãng gốc · ĐVT · SL · **Mã Tengen** ·
Tên · Thông số · **Nguồn** · Trạng thái · **Ghi chú** · Mã script ban đầu (chỉ
khi Claude đổi) · Tồn MB · Tồn MN · Tổng tồn · Thiếu · Giá List · Giá đại lý ·
Thành tiền · Phương án khác. Dòng Claude thêm nằm ngay sau dòng `sau_stt`, STT
dạng `7a`. Dòng tổng tiền cuối (công thức). Tô màu: Nguồn (Claude sửa/thêm) và
Trạng thái (chắc / kiểm / không có). Cố định hàng tiêu đề.

**Sheet "Tóm tắt":** đầu vào, thời điểm, thời gian chạy, model + effort, trạng
thái Claude, chấm toàn bộ?, các con số, điểm, nhận xét của Claude, chi phí ước tính.

## An toàn

- **Danh mục, giá, tồn và BOM của khách không lên git.** `.gitignore` chặn mọi file database ở mọi thư mục; test trong repo chỉ dùng danh mục mockup.

- Lệnh `bom_*` chỉ nhận yêu cầu từ máy tính: từ chối nếu có header do
  `tailscale serve` thêm (`Tailscale-User-Login`, `X-Forwarded-For`…). Lý do:
  qua Tailscale yêu cầu vẫn tới `127.0.0.1`; ẩn tab không phải là chặn.
- Claude không chạy lệnh, không ghi file, không đọc ngoài thư mục tạm; DB mở chỉ-đọc.
- Nội dung BOM/ảnh có thể chứa câu lừa Claude — mọi kết quả qua bước kiểm; bài
  học không bao giờ tự có hiệu lực.

## Kiểm thử

| Lớp | Nội dung |
|---|---|
| Python — khớp mã | Trong repo: **danh mục mockup** (mã, giá, tồn bịa) cho từng luật, từng loại bài học, thứ tự áp. Ngoài repo (`data/bom_mau/`, bị ignore, test tự bỏ qua khi thiếu): 2 BOM thật trên danh mục thật — Chint 23/23 theo đáp án người dùng; `testbaogia` theo mốc hiện tại |
| Python — đọc | Excel có/không tiêu đề, CSV, dán chữ có tab / không tab, dòng trống, SL "1,478" |
| Python — Claude | `claude` giả (script Python) mô phỏng: JSON đúng; sai khuôn; mã không tồn tại; stt lạ; quá giờ; chưa cài; chưa đăng nhập; huỷ giữa chừng. Không gọi Claude thật |
| Python — khác | `mcp_tra.py` theo giao thức (initialize/list/call, chỉ-đọc); vòng đời bài học; chặn header Tailscale; Excel đúng cột/công thức; schema `bom.db` |
| Vitest | Khung: rảnh / chạy / xong / lỗi / huỷ; kéo thả + dán chữ; model/effort nhớ lựa chọn; duyệt / bỏ / tắt bài học; màn hẹp không có tab BOM |
| Thử trên máy thật | Kiểm tra Claude; Excel; dán chữ; ảnh; PDF; Huỷ giữa chừng; Thoát hẳn từ khay khi đang chạy |

**Bước xác minh đầu tiên của plan:** chạy một lệnh `claude -p` thật trên máy
Windows với đúng bộ cờ ở mục *Lệnh gọi* — xác nhận `--restricted` vẫn dùng
đăng nhập gói Claude, nạp được `--mcp-config`, và `--effort` hoạt động với từng
model — trước khi viết phần còn lại. Cờ nào không chạy được thì sửa spec trước.

## Còn mở — để bài học giải quyết

Mặc định hiện tại, đổi được bằng bài học khi Claude/người dùng thấy sai:
chống sét không ghi cực → 3P+N; CT không ghi cỡ lỗ → theo tồn/giá; MCCB dòng
lẻ → MCCB chỉnh dòng (thay vì bản cố định cấp kế tiếp).
