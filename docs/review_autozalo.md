# Review code AutoZalo so với plan

05/12/2026 · Phạm vi: `outputs/autozalo-p0/` (Task 1 — P0) đối chiếu
`docs/superpowers/plans/2026-12-05-autozalo-p0-p2.md` và spec `docs/superpowers/specs/2026-12-04-autozalo-design.md`.

## Kết luận

- Mới có **Task 1 (P0)** được code: xong Step 1–2 (`p0.py`, `chay_p0.bat`), bám đúng các bước của plan. Step 3 (người dùng chạy thật) và Step 4 (cổng) chưa làm. Task 2–16 chưa bắt đầu — đúng, vì P0 là cổng chặn.
- Logic giao thức khớp zca-js tại commit `7d514b9` (đã tải đúng commit về đối chiếu mã nguồn).
- `pytest kiem/test_p0.py`: **31/31 đạt**. SHA-256 `p0.py` = `29b867de…`, khớp sổ tiến độ SDD.
- **Đánh giá: chạy P0 được sau khi sửa 4 điểm ở mục "Nên sửa".** Mỗi lần chạy mất ~14 phút; một lỗi báo hỏng sai sẽ làm cổng P0 dừng oan.

## Nên sửa trước khi chạy P0

### 1. Thiếu mã lệnh 551 (lỗi của plan, code làm theo)

- Vị trí: `p0.py:675` (`_song`), `p0.py:1098` và `p0.py:1112` (`buoc_4`) — chỉ tính 501/521.
- zca-js `src/apis/listen.ts:284` coi **501 và 551** là tin cá nhân (commit `50b40b6`, 21/09/2026, nhánh `fix/handle-case-cmd-551-in-listen`). Spec Phụ lục A cũng ghi `501`/`551`. Plan bước 4 chỉ ghi "501 hoặc 521".
- Hệ quả: tin thử về bằng mã 551 → bước 4 HỎNG dù giải mã được; dòng "đã nhận khung" cũng không hiện.
- Sửa: thêm 551 ở 3 chỗ trên và ở ghi chú bước 4; sửa luôn câu chữ bước 4 trong plan.

### 2. Che mẫu để lọt nội dung

- Vị trí: `KHOA_GIU` (`p0.py:201–204`) + `_che_chuoi` (`p0.py:238–239`): mọi **chuỗi** dưới các khoá `status`, `type`, `version`, `act`… được giữ nguyên văn.
- Trong zca-js (`src/models/User.ts:15`), `status: string` là dòng trạng thái người dùng tự viết. Bước 5 gọi `getUserInfo` của chính tài khoản → `mau/getUserInfo.json` sẽ chứa dòng này, rồi bị chép vào `rust/tests/fixtures/autozalo/p0_mau/`.
- Đã chạy thử: `BoChe().che({"status": "Đang công tác Hà Nội, gọi 0901234567"})` → ra nguyên văn.
- Số thực không bị che (`p0.py:252`) → toạ độ vị trí lọt nếu gặp tin vị trí.
- Trái yêu cầu plan "tên, số điện thoại, nội dung → chuỗi giả" và anti-goal "lộ nội dung tin qua file xuất".
- Sửa: với khoá trong `KHOA_GIU`, chỉ giữ chuỗi dạng mã ngắn (ví dụ `^[A-Za-z0-9_.:-]{1,32}$`), còn lại `<che>`; che số thực ngoài `KHOA_GIU`; thêm test có `status` là câu chữ.

### 3. `danh_thuc()` không bọc try

- Vị trí: `p0.py:478–479`, gọi trong `Tab.chay()` trước **mọi** lời gọi.
- `Page.setWebLifecycleState` lỗi một lần là cả 5 bước hỏng. `Auto/automation_erp/fetch_misa_stock.py:336–339` đã bọc try cho đúng lệnh này.
- Sửa: bọc try/except, ghi `ghi_nhan.danh_thuc` (được/không, lỗi gì) — dữ liệu P1 cũng cần.

### 4. Bước 3 không có điểm đo trước khi tải lại tab (lỗ của plan)

- Vị trí: `buoc_3` (`p0.py:1023–1041`): thu nhỏ → chờ 10 phút → `Page.reload` → mới kiểm URL, socket, `getAllGroups`.
- Hệ quả:
  - Review Focus 5 (tab thu nhỏ lâu bị đóng băng → lời gọi treo; plan giao cho Task 1) **không được thử**, vì tải lại đã đánh thức tab trước khi gọi.
  - Nếu bước 3 hỏng, không phân biệt được do `getLoginInfo` làm văng phiên Zalo Web (→ dự phòng "đọc ngữ cảnh từ trang") hay do thu nhỏ/tải lại (→ hướng khác).
- Sửa:
  - Ghi URL tab + `visibilityState` ngay sau bước 2 và ngay trước khi tải lại.
  - Trước khi tải lại, gọi `getAllGroups` bằng phiên cũ (có đánh thức tab), ghi thời gian/lỗi vào `ghi_nhan`.
  - Tuỳ chọn: bật `Network.enable` từ bước 2 để thấy socket của Zalo Web có bị đóng/bị đá (cmd 3000) trong 10 phút chờ không.
- Cần quyết: chỉ ghi nhận, hay đưa "gọi được khi tab đang thu nhỏ" thành điều kiện ĐẠT của bước 3.

## Lỗi nhỏ

| # | Vị trí | Vấn đề | Gợi ý |
| --- | --- | --- | --- |
| 1 | `p0.py:999–1007`, `:1038` | Thu nhỏ qua CDP hỏng thì bước 3 vẫn có thể ĐẠT; không có bằng chứng tab đã ẩn | In lời nhắc tự thu nhỏ; ghi `visibilityState` sau khi thu nhỏ |
| 2 | `p0.py:1079–1084` | Lời nhắc bước 4 in ngay khi vừa tải lại, lúc socket chưa nối → tin gửi sớm có thể không về dạng 501 | Chờ thấy khung (1,1,1) rồi mới nhắc; "chưa thấy dòng 'đã nhận' sau 20 s thì nhắn lại"; gợi ý nhắn vào "Cloud của tôi" |
| 3 | `p0.py:44` | Hằng `LOI_NHAC_BUOC_4` (đúng câu chữ plan) khai báo nhưng không dùng; lời nhắc in bản không dấu | Dùng hằng này |
| 4 | `p0.py:761–765` | `p0_bao_cao.json` cũ bị ghi đè, trong khi `mau/` cũ được đổi tên giữ lại | Đổi tên báo cáo cũ thành `p0_bao_cao_cu_<thời gian>.json` |
| 5 | `p0.py:755–759`, `:804–814` | Luồng canh treo ghi báo cáo trong khi `dat`/`nhan` không có khoá luồng → hiếm nhưng có thể mất báo cáo đúng lúc treo | Cho `dat`/`nhan` dùng chung `_khoa` |
| 6 | `p0.py:999–1012` | Cửa sổ Chrome Automating vẫn thu nhỏ sau khi chạy xong | Khôi phục hoặc in nhắc |
| 7 | `kiem/e2e/mock_zalo.py` | Zalo giả ghi header `Origin` nhưng không kiểm, khác ruling "kiểm Origin" | Thêm assert Origin = `https://chat.zalo.me` |

## Khác plan nhưng có ruling — chấp nhận

- Id giả giữ đúng độ dài id thật thay vì cố định 19 chữ số (cliMsgId 13 chữ số).
- Socket trong worker bắt qua `page.on("websocket")` của Playwright thay vì phiên con flatten. Đã đọc mã Playwright: CRPage thêm phiên worker vào network manager (bật Network) → cách này đúng với dedicated worker.
- Dò `apiVersion`/`apiType`: quét HTML + mọi Script trong resource tree, không ưu tiên `default-embed-render.*.js` như `src/apiVersion.ts`; báo cáo ghi `nguon` nên chấp nhận.
- Kiểm tiền điều kiện trước khi chờ, gọi bằng phiên cũ rồi đăng nhập lại một lần, canh treo theo bước, đổi tên `mau/` cũ thay vì xoá.

## Đã đối chiếu khớp

| Hạng mục | Nguồn đối chiếu |
| --- | --- |
| `getServerInfo` ký mọi tham số gồm `sp_mtn`, `bkt`, `floatMenuPos`; không có `zpw_ver` | zca-js `src/apis/login.ts:42–56` |
| Thứ tự `getServerInfo` (trước phiên) → `getLoginInfo` → `getServerInfo` (sau phiên, `dr_config`, `floatMenuPos: "null"`) | `src/zalo.ts:126–141` |
| Tham số và thứ tự `getLoginInfo` (`zcid`, `zcid_ext`, `enc_ver`, `params`, `type`, `client_version`, `signkey`, `nretry`) | `src/apis/login.ts:64–89` |
| `makeURL`, `getSignKey`, `encodeAES`/`decodeAES`, `decryptResp`, `decodeEventData` | `src/utils.ts` |
| URL/tham số `getAllGroups`, `getUserInfo` (`AvatarSize.Small = 120`), `getStickers` | `src/apis/*.ts` |
| Kiểm `error_code` hai lớp | `handleZaloResponse` |
| `ref.json` | Tính lại độc lập (signkey, zcid, khoá ParamsEncryptor, AES) — khớp |
| `chay_p0.bat` dùng `python` | Khớp `interpreter: "python"` của workflow MISA trong `data/flow.db` |
| Không lộ `zpw_enk`, `imei`, khoá GCM | `BiMat` áp cho báo cáo và mọi file mẫu |
| Biểu thức JS mở đầu bằng kiểm `location.origin`; `fetch` có `AbortSignal.timeout(30000)`; chạy trong isolated world | Đúng plan Task 1 Step 1 |

Giới hạn: chưa chạy lại `ref.mjs` trên bản build zca-js (môi trường review chặn chạy build trong mã tải về); chưa chạy E2E với Zalo giả (cần root, Chrome, chứng chỉ).

## Việc tiếp theo

1. Sửa 4 điểm "Nên sửa" (kèm test cho điểm 1–2), sửa câu chữ bước 4 trong plan (thêm 551).
2. Quyết định điểm 4: ghi nhận hay thành điều kiện ĐẠT.
3. Chạy lại `pytest kiem/test_p0.py` và E2E; rồi người dùng chạy `chay_p0.bat` (Task 1 Step 3).
