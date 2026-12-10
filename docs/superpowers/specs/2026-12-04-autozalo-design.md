# Spec: AutoZalo — port zca-js sang Rust, chạy qua Chrome Automating

04/12/2026 · Phong · Đã duyệt 05/12/2026 · Sửa sau review 05/12/2026 (mô tả mốc zca-js, quy ước số, cách đọc apiVersion, khoá theo socket, sự kiện vòng đời, vòng nền không tự mở tab, đánh thức tab, lọc sự kiện CDP) · Sửa 08/12/2026 theo rà soát P3 (R1–R8: `custom` gọi thô, `logout` qua tab, ô chọn tệp, hạn chờ `file_done`, tiêu chí checklist, bộ thử Chrome thật, đồng hồ của bộ đối chiếu) · Sửa 09/12/2026 theo cổng đọc P3 (R9: Kết nối xử lý tab ở trang lỗi mạng hoặc đang tải; R10: xoá 3 hàm mà Zalo Web đã bỏ endpoint, còn 171 hàm) · Sửa 10/12/2026 (R11: bỏ khoá cứng nhóm Gửi tin/file, nhóm này mở trong Cài đặt như các nhóm ghi khác; hạn chờ lời gọi có tệp; `sendMessage` báo rõ tin chữ đã gửi) · Sửa 10/12/2026 (P4: chi tiết kiểm tra cập nhật zca-js — map file sang module Rust, hàm mới, diff trong phiếu port, lịch và cách gọi `curl.exe`)

Mẫu giao diện: `docs/superpowers/specs/2026-12-04-autozalo-mau-giao-dien.html` (mở bằng trình duyệt, bản tĩnh)
Plan thực thi: `docs/superpowers/plans/2026-12-05-autozalo-p0-p2.md` (P0–P2), `docs/superpowers/plans/2026-12-08-autozalo-p3.md` (P3), `docs/superpowers/plans/2026-12-10-autozalo-mo-khoa-gui.md` (R11), `docs/superpowers/plans/2026-12-10-autozalo-p4.md` (P4); P5 viết plan riêng

## Bối cảnh & mục tiêu

AutoZalo là app thứ ba trong `ProductPlanner.exe`, ngang hàng Product Planner và FlowDeck: module `autozalo/` trong crate, giao diện riêng ở `/autozalo/`, chọn từ dropdown góc trái trên. AutoZalo port toàn bộ zca-js (thư viện không chính thức điều khiển tài khoản Zalo cá nhân qua giao thức Zalo Web) sang Rust, nhưng **không tự kết nối tới Zalo**: mọi request và mọi tin đến đều đi qua một tab `chat.zalo.me` trong Chrome Automating (cổng 9222) — Chrome thật, profile thật, đăng nhập bằng QR như người dùng.

Lý do (theo người dùng):

- Thấy và dùng được toàn bộ chức năng hiện có của zca-js qua giao diện riêng.
- Hành vi mạng phải y như trình duyệt của người dùng; không giả lập trình duyệt trong Rust.
- An toàn trước: mọi hàm ghi port đủ nhưng khoá mặc định, người dùng tự mở theo nhóm (gửi tin/file khoá cứng tới 10/12/2026, R11); biết khi zca-js đổi để port theo.

**Mục tiêu**

1. Port đủ zca-js tại commit `7d514b9` (27/11/2026; là v2.4.0 cộng 2 commit sửa đăng nhập, chưa có trên npm): 174 hàm và 17 sự kiện. Trừ 3 hàm Zalo Web đã bỏ endpoint (R10), AutoZalo có 171 hàm.
2. Giao diện tương tác hiện đủ 171 hàm và 17 sự kiện. Hàm đọc chạy được; hàm ghi hiện đủ form nhưng khoá.
3. 9 hàm gửi tin/file port đủ; khoá mặc định như các nhóm ghi khác, người dùng mở trong Cài đặt (R11, 10/12/2026; trước đó khoá cứng).
4. Kiểm tra cập nhật repo zca-js, chỉ ra hàm nào của bản port đã lệch so với upstream.
5. Không ảnh hưởng Product Planner, FlowDeck và workflow MISA đang dùng chung Chrome Automating.

**Không làm (non-goals)**

- Không có node/trigger Zalo trong FlowDeck. Làm ở spec sau, khi mở khoá.
- Không giả lập trình duyệt trong Rust (hướng `wreq`/BoringSSL đã tạm dừng 04/12). Không thêm thư viện TLS hay HTTP client.
- Không tự mở WebSocket tới Zalo, không đăng nhập ngoài Chrome (không QR/cookie trong Rust).
- Một tài khoản Zalo: tài khoản đang đăng nhập trong Chrome Automating. Không đa tài khoản.
- Không dùng qua Tailscale hay điện thoại.
- Không tự port khi zca-js đổi; chỉ báo và lập phiếu port.

**Coi là hỏng dù chạy được (anti-goals)**

- Có bất kỳ tin nhắn, file, reaction, trạng thái "đã xem/đang gõ" nào đi ra khi nhóm của nó đang khoá.
- AutoZalo làm văng đăng nhập Zalo Web trong Chrome, hoặc làm hỏng phiên MISA của `fetch_misa_stock`.
- Lộ cookie, `zpw_enk` hay nội dung tin qua log, file xuất, Tailscale.
- Tra cứu của Product Planner hay workflow của FlowDeck chậm đi thấy rõ.

## Hiện trạng kỹ thuật

**zca-js tại `7d514b9`** (MIT; v2.4.0 cộng 2 commit sửa đăng nhập): lõi ~2.700 dòng TypeScript (`zalo.ts`, `context.ts`, `utils.ts`, `apiVersion.ts`, `apis/login.ts`, `apis/loginQR.ts`, `apis/listen.ts`), 174 file API (~11.100 dòng), `models/` (~1.800), `sync/` (~1.000). Mọi API cùng một khuôn:

| Bước | Cách zca-js làm | Ghi chú |
| --- | --- | --- |
| URL | `makeURL(serviceMap[key][0] + path, {...})`, tự thêm `zpw_ver`, `zpw_type` | service map lấy từ `getLoginInfo` |
| Tham số | `JSON.stringify(params)` → AES-CBC, khoá `zpw_enk` (base64), IV 16 byte 0, PKCS7 → base64 | GET: `?params=`; POST: form `params=` |
| Kết quả | `{error_code, error_message, data}`; `data` giải AES như trên rồi parse JSON | vài API trả không mã hoá (`keepAlive`…) |
| Chữ ký | `signkey = MD5("zsecure" + type + giá trị các tham số sắp theo tên)` | `getLoginInfo`, `getServerInfo` |
| Đăng nhập | `ParamsEncryptor`: `zcid` = AES-CBC(khoá cố định, `"type,imei,firstLaunchTime"`) dạng hex hoa; khoá giải = trộn MD5(`zcid_ext`) với `zcid` | trả `zpw_enk`, `uid`, `zpw_service_map_v3`, `zpw_ws` |
| Nhận tin | WebSocket; khung = 4 byte đầu `[version u8, cmd u16 LE, subCmd u8]` + JSON; trường `encrypt`: 0 thô · 1 base64+zlib · 2 AES-GCM+zlib · 3 AES-GCM | khoá AES-GCM đến ở khung `(1,1,1)` ngay khi nối |

Điểm ảnh hưởng tới bản port:

- Gửi file (không phải ảnh) chờ sự kiện `file_done` trên WebSocket mới có URL file.
- `syncMessages` tải `libzproto` (WASM của Zalo) và gửi lệnh qua WebSocket (cmd 590–592). `requestOldMessages` và `requestOldReactions` của listener cũng gửi qua WebSocket.
- zca-js đoán `apiType/apiVersion` bằng cách đọc script của `chat.zalo.me` (mặc định 30/695).
- Bảo trì bị động: 24/11 và 27/11 vừa sửa phần đăng nhập theo thay đổi của Zalo Web.

**Chrome Automating** (`Product Agentic\Auto\automation_erp\`): Chrome thật chạy với `--remote-debugging-port=9222 --user-data-dir=…\chrome-debug-profile`, mở bằng `Automating - Chrome.lnk`. `fetch_misa_stock.py` đã điều khiển MISA qua CDP ở cổng này và tự mở shortcut khi Chrome chưa chạy.

**ProductPlanner**: một exe, axum `127.0.0.1:8760`; `/` → `web/`, `/flowdeck/` → `web-flowdeck/` (chỉ-tại-máy); route khai báo trong `api.rs` (`LOCAL_ONLY`, `LOCAL_DB`) và có test bắt route `flow_*` quên khai báo; `ui.app` ∈ {planner, flowdeck} (`ui_settings.rs`); `AppSwitch.tsx` ở cả hai frontend; khay có dòng trạng thái FlowDeck; DB phụ ATTACH vào kết nối chính (`bom`, `dh`, `flow`). Chưa có client HTTP, TLS hay WebSocket.

## Cách làm đã chọn

| Cách | Mô tả | Được | Mất | Kết quả |
| --- | --- | --- | --- | --- |
| Giả lập trình duyệt | Rust tự kết nối, dùng `wreq` (BoringSSL) giả dấu vân tay TLS/HTTP2 của Chrome | Không cần Chrome mở | Thêm BoringSSL (CMake, Clang…) vào build; vẫn là giả lập; vẫn tranh kết nối nhận tin với Zalo Web | Tạm dừng 04/12 |
| Mượn phiên (cách 1) | Đọc cookie, `z_uuid`, UA từ Chrome qua 9222 rồi Rust tự gọi Zalo (rustls) | Gần zca-js nhất | Kết nối là của Rust; phải đóng tab Zalo khi nghe tin | Bỏ |
| **Chạy qua Chrome (cách 2)** | Rust dựng và mã hoá request, nhờ tab `chat.zalo.me` gửi bằng `fetch`; đọc khung WebSocket của chính tab qua CDP | Mạng y như trình duyệt; không thêm TLS; không tranh kết nối nhận tin; vẫn dùng Zalo Web trong tab bình thường | Chrome Automating phải mở; 2 điểm chưa chắc, kiểm ở P0 | **Chọn 04/12** |

## Kiến trúc đích

```
ProductPlanner.exe
├─ server.rs    /autozalo/ → web-autozalo/  (chỉ-tại-máy, cùng cách /flowdeck/)
├─ api.rs       + route autozalo_* (LOCAL_ONLY / LOCAL_DB)
├─ ui_settings  ui.app thêm "autozalo"
├─ desktop/     khay thêm dòng "AutoZalo: …"
└─ autozalo/    MỚI
   ├─ cdp.rs        client CDP: GET /json/*, WebSocket ws://127.0.0.1:9222 (không TLS), lệnh–trả lời, sự kiện
   ├─ chrome.rs     tìm/mở Chrome Automating, tìm/mở tab chat.zalo.me, trạng thái đăng nhập
   ├─ phien.rs      ngữ cảnh phiên: imei, UA, apiType/Version, zpw_enk, uid, service map, settings
   ├─ mahoa.rs      AES-CBC, AES-GCM, MD5, zlib, base64, ParamsEncryptor (port utils.ts)
   ├─ vanchuyen.rs  gọi HTTP qua tab: fetch trong isolated world của tab; multipart dựng trong trang
   ├─ ham/          171 hàm, mỗi nhóm chức năng một file; mỗi hàm: dựng URL + tham số, giải kết quả
   ├─ nghe.rs       đọc khung WebSocket của tab, giải mã, phát 17 sự kiện
   ├─ mo_hinh.rs    Message, Group, User… (port models/) dạng Value
   ├─ khoa.rs       khoá theo nhóm, chặn trước vận chuyển
   ├─ gioi_han.rs   giới hạn tần suất
   ├─ danh_muc.rs   danh_muc.json nhúng lúc build: 171 hàm (bỏ `zalo_da_bo`), 17 sự kiện, manifest nguồn zca-js
   ├─ cap_nhat.rs   kiểm tra cập nhật zca-js
   ├─ kho.rs        data/autozalo.db (ATTACH AS az)
   └─ api.rs        các route autozalo_*

frontend-autozalo/  mã nguồn (React 19 + TypeScript + Vite) → web-autozalo/
```

Nguyên tắc:

- Một kết nối CDP duy nhất trên `std::thread` riêng; lệnh gửi qua kênh, chờ trả lời theo `id`, có hạn giờ. Không giữ khoá DB khi chờ Chrome.
- Mọi thứ chạm Chrome đi qua trait `KenhChrome` để test bằng `ChromeGia` (phát lại fixture). Mọi thứ chạm hệ điều hành đi qua `HeThong` như hiện có.
- JSON đọc/ghi bằng `Value`, không serde derive. Số nguyên ngoài ±2^53 trả về giao diện dạng chuỗi (id tin, id nhóm). Đây là quy ước riêng của AutoZalo, khác zca-js: zca-js đổi mọi số dài hơn 15 chữ số thành chuỗi, và làm tròn id ở chỗ dùng `JSON.parse` (khung `encrypt 0`, phản hồi API).
- Đồng hồ (`Date.now` của zca-js, `clientId`, `ts`) và số ngẫu nhiên (`zcid_ext`) lấy qua `HeThong` để test tái lập được.
- Không thêm thư viện TLS, HTTP client hay thư viện giải nén HTTP: Chrome lo HTTPS, cookie, chuyển hướng, gzip/br/zstd và permessage-deflate. Thư viện mới: `tungstenite` (không bật TLS), `aes`, `cbc`, `aes-gcm`, `md-5`, `base64`, `flate2`, `imagesize`.
- Không giữ, không ghi, không trả giá trị cookie (`getCookie` chỉ trả tên và hạn dùng); không lưu ngữ cảnh phiên xuống đĩa; `zpw_enk` chỉ ở trong bộ nhớ.
- Luồng đọc CDP chỉ giữ `Network.webSocket*`, `Target.*` và vài sự kiện `Page.*`/`Runtime.*` cần dùng; các sự kiện mạng khác (mang header, cookie) bị bỏ ngay, không log khung CDP thô.

## Kết nối Chrome Automating

0. Lúc app khởi động: nếu Chrome Automating đang chạy thì nối luôn để nhận và lưu sự kiện; **không tự mở Chrome lúc khởi động**. Chỉ mở Chrome khi người dùng vào AutoZalo hoặc bấm **Kết nối**.
1. Kiểm `GET http://127.0.0.1:9222/json/version`. Chrome chưa chạy → mở shortcut (mặc định `…\Auto\automation_erp\Automating - Chrome.lnk`, sửa được trong Cài đặt) bằng `HeThong::mo_mac_dinh`, chờ tối đa 45 s như `fetch_misa_stock`.
2. Tìm target loại `page` có URL bắt đầu `https://chat.zalo.me` (hoặc `https://id.zalo.me/` đang chờ đăng nhập về chat.zalo.me). Vòng nền chỉ gắn vào tab đã có; chỉ khi người dùng bấm **Kết nối** mà chưa có tab thì mới `Target.createTarget` mở nền. Không đụng các tab khác (MISA, tab của `fetch_misa_stock`).
3. Tab bị chuyển về `id.zalo.me` → trạng thái "Chưa đăng nhập". Nút **Đăng nhập** đưa tab lên trước (`Target.activateTarget`) để người dùng quét QR.
4. Dựng ngữ cảnh phiên: `imei` = `localStorage.z_uuid`, UA = `navigator.userAgent`, `language` = `"vi"` (đọc trong tab); `apiType/apiVersion` chạy regex của `apiVersion.ts` trên bundle tab đã tải (`Page.getResourceContent`, không tải lại qua mạng), mặc định 30/695; rồi gọi `getServerInfo` (trước phiên) → `getLoginInfo` → `getServerInfo` (sau phiên, `sp_mtn`/`bkt` lấy từ `dr_config` của lần đầu) qua tab đúng thứ tự `loginCookie` → `zpw_enk`, `uid`, service map, `extra_ver`, cài đặt (khoá thật trong phản hồi là `setttings`). **P0 phải chứng minh bước này không làm văng tab.**
5. Lỗi đăng nhập hoặc tab về `id.zalo.me` khi đang chạy → "Mất phiên"; dựng lại ngữ cảnh khi tab đăng nhập lại, không thử dồn dập.
6. Chrome đóng hoặc mất cổng → "Mất kết nối Chrome"; thử nối lại mỗi 30 s trong lúc AutoZalo bật.
8. Target vẫn báo URL `https://chat.zalo.me/` khi tab đang ở trang lỗi mạng của Chrome (`chrome-error://`, vd. máy ngủ dậy chưa có mạng) hoặc đang tải dở (`about:blank`); `localStorage` của các trang đó ném SecurityError. Vì vậy:
   - Đọc ngữ cảnh phiên kiểm `location.origin` trước `localStorage`. Trang lỗi mạng báo "Tab Zalo đang ở trang lỗi mạng của Chrome…"; đang tải báo "Tab Zalo đang tải: app tự nối khi tab tải xong".
   - Nút **Kết nối** (cả khi đã có phiên) hỏi `location.href`: trang lỗi mạng thì `Page.reload` tab rồi báo "đã tải lại tab, app tự nối khi tab tải xong". Vòng nền không tải lại (lúc mất mạng sẽ tải lại liên tục).
   - Dòng lỗi của nút bấm tự xoá khi ba chip Chrome, Zalo, Nhận tin chuyển xanh.
7. Chrome Automating thu nhỏ lâu làm tab bị đóng băng: trước mỗi lời gọi và mỗi 60 s gửi `Page.setWebLifecycleState {state: "active"}`, như `fetch_misa_stock` đã làm.

## Gọi hàm

- Thứ tự: tìm hàm → kiểm khoá → giới hạn tần suất → đã port chưa → sau cùng mới nối Chrome. Hàm bị khoá, hàm Chrome đảm nhiệm và hàm chưa port không tạo lệnh CDP nào.
- Một lời gọi = `autozalo_goi {ham, tham_so}` → kiểm khoá → kiểm giới hạn → `ham/*` dựng URL và tham số (như zca-js) → `mahoa` mã hoá → `vanchuyen` chạy `fetch(url, {method, body, headers: {"content-type": "application/x-www-form-urlencoded"}, credentials: "include"})` trong tab bằng `Runtime.evaluate` (awaitPromise, isolated world) → trả `{status, text}` → giải mã → `mo_hinh` dựng kết quả như zca-js trả.
- Header Origin, Referer, Cookie, User-Agent do Chrome tự đặt; AutoZalo không đặt.
- Trước mỗi lần chạy code trong tab, kiểm URL của target vẫn là `https://chat.zalo.me/…`; tab đã đi trang khác thì không chạy, báo "Tab Zalo không còn ở chat.zalo.me". Biểu thức JS còn tự kiểm `location.origin` ngay trước `fetch`, và `fetch` có `AbortSignal.timeout(30000)`.
- Upload (ảnh, file, video): bytes chuyển vào tab theo khúc (base64, tối đa `settings.features.sharefile.chunk_size_file`), trang dựng `Blob`/`FormData` rồi `fetch`. File chờ `file_done` từ `nghe.rs`, tối đa 60 s mỗi tệp tính từ khúc cuối (zca-js chờ không hạn); hết giờ báo lỗi. Hạn chờ của route cho lời gọi có tệp là 30 s cộng 60 s mỗi tệp (R11), để việc tải và chờ `file_done` không bị cắt ở 30 s.
- `sendMessage` có tệp gửi tin chữ riêng trước khi tệp không làm chú thích được (như zca-js); tin chữ đã đi mà phần tệp hỏng thì lỗi ghi rõ "tin chữ đã gửi" kèm `msgId`, để người dùng không gửi lại cả tin (R11).
- Tham số tệp từ giao diện: `{"ten", "mime", "base64"}` (mảng khi hàm nhận nhiều tệp). Ô chọn tệp bật cho mọi hàm có tệp (`changeAccountAvatar`, `changeGroupAvatar`, `uploadProductPhoto`; từ R11 cả `uploadAttachment` của nhóm Gửi tin/file); ảnh tối đa `sharefile.max_size_photo` MB, kiểm ở giao diện và ở backend trước khi chạm Chrome; nội dung tệp không lưu vào `sessionStorage`.
- `logout` gọi `id.zalo.me` (khác origin) và nạp các URL `setsid`: chạy qua tab như mọi hàm, không đặt `Referer` (trình duyệt tự đặt); trình duyệt chặn (CORS) thì báo lỗi rõ. Chạy thật là đăng xuất chính Chrome Automating.
- Hàm zca-js mà Zalo Web không còn endpoint (R10). Cổng đọc 09/12/2026 thấy `getCloseFriends` (`profile:/api/social/friend/getclosedfriends`), `getFriendOnlines` (`profile:/api/social/friend/onlines`), `getGroupChatHistory` (`group:/api/group/history`) báo "Failed to fetch".
  - Gốc: máy chủ trả trang 404 của nginx, không kèm `Access-Control-Allow-Origin`, nên trình duyệt báo lỗi CORS. zca-js ghi nhận ở #356 với `getGroupChatHistory`, đánh dấu `@deprecated` và thay bằng `getCloudMessage`.
  - Xử lý: xoá 3 hàm khỏi AutoZalo. Danh sách `zalo_da_bo` trong `rust/cong-cu/autozalo/nhan_vi.json` (tên → lý do); `gen_danh_muc.py` bỏ qua, danh mục còn 171 hàm.
  - Đã thử vượt CORS bằng CDP `Fetch` (commit `dbfc07c`): hết lỗi CORS nhưng vẫn 404, nên gỡ. Lấy lại từ git nếu gặp endpoint có thật mà thiếu CORS; lưu ý id lệnh CDP phải nằm trong int32.
  - Hàm zca-js đánh dấu `@deprecated` mà còn chạy (vd. `getTenorStickerMapping`) giữ nguyên.
  - "Failed to fetch" phải xem mã trạng thái thật (tab Network) trước khi kết luận CORS. Ở hàm ghi, POST dạng form không có preflight nên Zalo có thể đã xử lý dù trình duyệt chặn đọc phản hồi: báo "chưa rõ Zalo đã thực hiện hay chưa", không tự thử lại.
- Hạn giờ mặc định 30 s mỗi lời gọi; huỷ được.
- Mỗi lời gọi ghi một dòng `az.goi` (không ghi giá trị tham số nhạy cảm: số điện thoại, nội dung tin, cookie).

## Nhận sự kiện (thay listener của zca-js)

- `Network.enable` trên target của tab; nghe `webSocketCreated`, `webSocketFrameReceived`, `webSocketFrameSent`, `webSocketClosed`. Nhận diện WebSocket của Zalo theo host trong `zpw_ws`.
- Khoá giải mã lấy từ khung `(1,1,1)` có trường `key`. AutoZalo nối vào sau khi WebSocket đã mở thì chưa có khoá → `Page.reload` tab một lần để bắt khung đầu. Chỉ tự tải lại khi tab đang không hiển thị (`document.visibilityState`); tab đang hiển thị thì giao diện hiện nút **Bắt đầu nhận tin (tải lại tab Zalo)** để khỏi mất nháp người dùng đang gõ. **P0 kiểm**; dự phòng: chèn script vào trang (`Page.addScriptToEvaluateOnNewDocument`) để đọc khoá.
- Khoá giải mã và trạng thái giữ theo từng socket (`requestId` của CDP), vì trang có thể mở nhiều socket (`enable_ctrl_socket`, `enable_chat_socket`). Nếu P0 cho thấy WebSocket của Zalo nằm trong worker thì gắn thêm phiên worker (`Target.setAutoAttach`).
- Giải khung theo `listen.ts` + `decodeEventData`, phát đúng 17 sự kiện; bảng cmd ở Phụ lục A. `selfListen`: luôn nhận, giao diện có bộ lọc "tin của tôi".
- Không mở kết nối nhận tin thứ hai, nên không vi phạm luật một-listener của Zalo. Zalo Web bị mở ở nơi khác thì WebSocket của tab bị đá (cmd 3000) → trạng thái "Zalo Web mở ở nơi khác".
- Lưu vào `az.su_kien` theo lô (tắt được trong Cài đặt); giữ 30 ngày hoặc 50.000 dòng, cái nào tới trước. Giao diện lấy về bằng `autozalo_poll` (400 ms khi đang mở AutoZalo, 2 s khi ẩn), đúng kiểu `flow_poll`; bộ đệm trong bộ nhớ giữ 2.000 sự kiện gần nhất cho poll.
- Các thao tác cần gửi khung lên WebSocket (`syncMessages`, `requestOldMessages`, `requestOldReactions`) làm ở P5 bằng script chèn vào trang giữ đối tượng WebSocket của tab.

## Khoá & giới hạn

Mức khoá **B** (chốt 04/12): mọi hàm ghi đều khoá, chỉ hàm đọc chạy được. Khoá chặn ở backend, trước `vanchuyen`; giao diện chỉ phản ánh.

Khoá áp cho request do AutoZalo tạo ra. Hành vi của chính Zalo Web trong tab (đánh dấu đã nhận/đã xem khi người dùng mở hội thoại, giữ kết nối, tải lại trang) là của trình duyệt, nằm ngoài phạm vi khoá.

| Nhóm khoá | Số hàm | Mặc định | Mở được không |
| --- | --- | --- | --- |
| Đọc | 70 (67 hàm đọc + `getContext`, `getCookie`, `getOwnId`; 73 trước R10) | Mở | — |
| Gửi tin/file | 9 | Khoá | Có, như các nhóm dưới (R11, 10/12/2026: bỏ khoá cứng) |
| Ghi riêng tư (ghim, tắt thông báo, nhãn, ẩn/lưu trữ hội thoại, tin nhắn nhanh, biệt danh…) | 17 | Khoá | Có, trong Cài đặt, gõ tên nhóm để xác nhận |
| Ghi công khai (reaction, kết bạn, nhóm, bình chọn, ghi chú, nhắc hẹn, hồ sơ, trạng thái đã xem/đang gõ…) | 51 | Khoá | Có, như trên |
| Phá huỷ (giải tán nhóm, xoá hội thoại, thu hồi, xoá nhắc hẹn, huỷ kết bạn, chặn, rời nhóm, chuyển trưởng nhóm, đăng xuất…) | 18 | Khoá | Có, như trên; thêm xác nhận gõ tên hàm cho từng lần gọi |
| Phiên (`keepAlive`, `syncMessages`) | 2 | Khoá | Có, như trên |
| Nâng cao (`custom`) | 1 | Khoá | Có, như trên |
| Chrome đảm nhiệm (`login`, `loginQR`, `listen`) | 3 | — | Không gọi như hàm; hiện thành ô trạng thái Đăng nhập / Nhận tin |

- R11 (10/12/2026): người dùng đổi ý, bỏ hẳn khoá cứng nhóm Gửi tin/file (bỏ cả hằng số trong code). Giữ nguyên: mặc định khoá; mở và khoá lại do người dùng tự làm trong Cài đặt, gõ tên nhóm để xác nhận; Phá huỷ vẫn gõ tên hàm cho từng lần gọi; giới hạn 1 lời gọi/giây, dồn tối đa 3. Lần đầu dùng hàm ghi: thử trên "Cloud của tôi" hoặc nhóm thử chỉ có người dùng và tài khoản phụ, không thử trên hội thoại khách hàng.
- Hàm bị khoá trả `{"error": "Đang khoá: <nhóm>", "khoa": "<nhóm>"}`, không chạm tới Chrome. Test: gọi đủ 98 hàm bị khoá qua `ChromeGia` ở trạng thái mặc định → số `fetch` = 0.
- `getCookie` chỉ trả tên cookie và hạn dùng, không trả giá trị.
- `custom` của zca-js nhận callback JS (định nghĩa API mới) nên không port nguyên nghĩa; bản port là "gọi thô": `service, path, method = "GET", params?` → URL `service map[service][0] + path`, `params` mã hoá như mọi hàm, kết quả giải mã. Vẫn thuộc nhóm Nâng cao (khoá).
- Giới hạn tần suất (chỉnh trong Cài đặt): chung 1 lời gọi/giây, dồn tối đa 3; tra số điện thoại (`findUser`, `findUserByUsername`, `getMultiUsersByPhones`) tối đa 10 lần/giờ, vì Zalo coi tra dồn dập là bất thường.
- Phân loại 174 hàm ở Phụ lục B là bản sơ bộ sinh tự động từ tên hàm; rà tay ở P1. Rà tay P1 (08/12/2026): `removeReminder` Ghi công khai → Phá huỷ (xoá hẳn nhắc hẹn chung, kể cả của người khác tạo); các hàm khác giữ nguyên. Ghi đè và lý do nằm trong `rust/cong-cu/autozalo/nhan_vi.json`.

## Kiểm tra cập nhật zca-js

- Mốc: `danh_muc.json` ghi commit `7d514b9` và blob SHA của 213 file nguồn đã port (174 file API, lõi, `models/`, `sync/`, `Errors/`; tức 214 file trong `src/` trừ `index.ts`); `phien_ban` ghi `2.4.0+7d514b9` vì mốc đi trước bản npm.
- Lúc kiểm: nhịp đầu tiên từ 08:00 mỗi ngày (như nhắc Việc) và nút **Kiểm tra ngay**. Gọi bằng `curl.exe` có sẵn trong Windows qua `HeThong::chay` (không cần Chrome, không thêm TLS):
  1. `GET https://api.github.com/repos/RFS-ADRENO/zca-js/commits/main` → commit mới nhất. Trùng mốc → "Không đổi", dừng.
  2. `GET …/git/trees/<sha>?recursive=1` → blob SHA từng file; so với mốc → file đổi, file mới, file xoá trong `src/`.
  3. `GET …/compare/<mốc>...<sha>` → danh sách commit (lý do đổi).
  4. `GET https://registry.npmjs.org/zca-js` → bản npm mới nhất.
- Kết quả lưu `az.cap_nhat`; giao diện có khung **Cập nhật zca-js**: hàm nào lệch (map file → hàm qua `nguon` trong danh mục), file lõi đổi đánh dấu "ưu tiên"; khay báo một lần cho mỗi commit mới.
- Nút **Lập phiếu port** ghi `outputs/autozalo_port_<YYMMDD>.md`: commit, link compare, file đổi, module Rust tương ứng. Port xong thì người port cập nhật mốc trong `danh_muc.json`; test kiểm mốc và danh mục khớp nhau.
- Tối đa 4 lời gọi GitHub mỗi lần, dưới hạn mức 60 lần/giờ không cần token.

**Chi tiết P4 (duyệt 10/12/2026)**

- Lệnh gọi: `curl.exe -sS -L --max-time 20 -H "Accept: application/vnd.github+json" -H "User-Agent: ProductPlanner-AutoZalo" -w "\n%{http_code}" <url>` qua `HeThong::chay`, ẩn cửa sổ. Mã HTTP khác 200 hoặc curl lỗi → lần kiểm lỗi, báo nguyên nhân; GitHub trả 403/429 → "GitHub đang giới hạn số lần gọi, thử lại sau". Bản npm lấy ở `https://registry.npmjs.org/zca-js/latest` (nhỏ, có `version`) thay vì cả tài liệu gói.
- File lệch: so blob của cây `head` (file trong `src/` trừ `index.ts`) với manifest mốc → `đổi`, `mới`, `xoá`. Ảnh hưởng của từng file:
  - `src/apis/<ten>.ts` có trong danh mục → "Hàm <ten> → <module Rust>". Module lấy từ trường `rust` của hàm trong `danh_muc.json`, do `gen_danh_muc.py` sinh từ bảng hàm ở `rust/src/autozalo/ham/mod.rs`; hàm Chrome đảm nhiệm và hàm Zalo đã bỏ ghi rõ như vậy.
  - File API mới → "Hàm mới <ten>, chưa có trong danh mục".
  - File lõi (ngoài `src/apis/`) → "Lõi — ưu tiên: <module>", theo bảng `nguon_rust` trong `nhan_vi.json` (vd. `src/utils.ts` → `mahoa.rs`, `vanchuyen.rs`, `ham/chung.rs`; `src/sync/*` → "P5"). File không có trong bảng → "chưa có module Rust".
- Phiếu port: commit (sha, ngày, tiêu đề), link compare, bảng file lệch kèm ảnh hưởng, và đoạn diff (`patch`) của từng file lấy từ lời gọi compare (không tốn thêm lời gọi; GitHub cắt bớt diff file lớn thì phiếu ghi "xem link compare"). Không có thay đổi thì không lập phiếu, báo "Không có thay đổi để lập phiếu".
- Lịch: lần đầu vòng nền chạy sau 08:00 mà hôm nay chưa kiểm thành công; lỗi thì thử lại sau 1 giờ; nút **Kiểm tra ngay** chạy lúc nào cũng được. `az.cai_dat` giữ `cap_nhat.lan_kiem` (lúc, tự động/tay, kết quả) và `cap_nhat.da_bao` (head đã báo khay). Khay báo một lần cho mỗi `head` mới.
- `autozalo_cap_nhat_kiem` chạy ngoài khoá DB (`LOCAL_ONLY`) vì chờ mạng; `autozalo_trang_thai` thêm `cap_nhat` (lần kiểm cuối, head, số file lệch).
- Nghiệm thu thật: bộ thử `autozalo_cap_nhat_that` (bỏ qua mặc định) gọi GitHub thật với mốc giả `602ff32` (bản npm 2.4.0; manifest mốc thay blob 3 file về bản `602ff32`) → 2 commit (`1a718e1`, `7d514b9`), 3 file đổi: `src/apis/login.ts`, `src/apis/loginQR.ts` (Chrome đảm nhiệm), `src/zalo.ts` (lõi, ưu tiên).
- Chốt thêm khi viết plan P4 (10/12/2026):
  - Gọi npm dùng `Accept: application/json`; npm lỗi không làm hỏng lần kiểm (bản npm hiện "—").
  - Trường `rust` của hàm là danh sách module (đường dẫn dưới `rust/src/`); `nguon_rust` ghi đè được cả file API: `login.ts`, `loginQR.ts` → `autozalo/phien.rs`, `listen.ts` → `autozalo/nghe.rs`, `syncMessages.ts` → "P5"; `update.ts` → `autozalo/cap_nhat.rs`.
  - Khay chỉ báo khi `head` mới có file nguồn lệch; commit chỉ đổi file ngoài `src/` không báo. Kiểm tay hay tự động đều báo theo cùng quy tắc.
  - `az.cap_nhat` giữ 100 dòng gần nhất; chỉ dòng mới nhất giữ diff. Lần kiểm lỗi giữ kết quả thành công gần nhất (`head`, số file lệch) trong `cap_nhat.lan_kiem`.
  - Kết quả so với mốc khác mốc hiện tại (sau khi cập nhật app), hoặc khi lần kiểm thành công gần nhất thấy `main` đã về mốc, thì không hiện và không lập phiếu.
  - Máy không có curl: vòng nền bỏ qua, nút **Kiểm tra ngay** báo lỗi. Kiểm tự động chạy ở luồng riêng, không chặn vòng nền; mỗi lúc chỉ một lần kiểm.
  - Phiếu cùng ngày ghi đè. Nút trên thanh trên hiện "Cập nhật zca-js (n)" khi lần kiểm gần nhất thấy n file lệch.

## Giao diện

Xem bản tĩnh `2026-12-04-autozalo-mau-giao-dien.html` (đủ 174 hàm, 17 sự kiện, khoá theo mức B).

- Bộ frontend riêng `frontend-autozalo/` → `web-autozalo/`, phục vụ ở `/autozalo/`. Không dùng chung component với hai giao diện kia; theo nền sáng/tối của `ui.theme`, không theo 5 thiết kế của Product Planner.
- `AppSwitch.tsx` ở cả ba frontend có ba mục: Product Planner, FlowDeck, AutoZalo. `ui.app` thêm `autozalo`. Chuyển app lưu/khôi phục trạng thái qua `sessionStorage` như hiện nay: hàm đang chọn, giá trị form (trừ trường nhạy cảm), bộ lọc sự kiện, vị trí cuộn.
- Thanh trên: AppSwitch · trạng thái Chrome (9222) · Zalo (tên, uid hoặc "Chưa đăng nhập") · Nhận tin · zca-js (mốc + "có bản mới") · Cài đặt.
- Cột trái: ô tìm + 9 nhóm chức năng (số hàm từng nhóm), mỗi hàm có nhãn khoá.
- Giữa: mô tả tiếng Việt, file nguồn zca-js, endpoint, form sinh từ lược đồ tham số trong danh mục (chữ, số, bật/tắt, chọn `ThreadType`…, JSON có mẫu, chọn file), nút **Chạy** (khoá thì mờ kèm lý do).
- Phải: **Kết quả** (cây JSON, bảng khi là danh sách) và **Nhật ký gọi**.
- Dưới: **Sự kiện trực tiếp**, lọc theo 17 loại, bấm một dòng xem JSON đầy đủ.
- Cài đặt: khoá theo nhóm, giới hạn tần suất, đường dẫn shortcut Chrome, lưu sự kiện, kiểm tra cập nhật.
- Vào từ xa hoặc điện thoại: dropdown không hiện AutoZalo, `/autozalo/` trả 403.
- Khay: dòng "AutoZalo: đang nghe" / "chưa đăng nhập" / "mất Chrome" / "tắt", cạnh dòng FlowDeck.
- Build như hai frontend kia: `cd frontend-autozalo && npm ci && npm test && npm run build` → `web-autozalo/` (commit cả bản build; exe đọc từ đĩa lúc chạy).

## Dữ liệu

`data/autozalo.db`, ATTACH vào kết nối chính với schema `az`, cùng cách `bom`, `dh`, `flow`. Không vào git; sao lưu cùng `data/`.

| Bảng | Cột | Ghi chú |
| --- | --- | --- |
| `meta` | key, value | `schema_version = 1` |
| `cai_dat` | key, value | `mo_khoa.<nhóm>`, `gioi_han.*`, `chrome.shortcut`, `luu_su_kien`, `cap_nhat.lan_kiem`, `cap_nhat.da_bao` |
| `su_kien` | id, luc, loai, thread_id, thread_type, tu_uid, tom_tat, du_lieu_json | 30 ngày / 50.000 dòng |
| `goi` | id, luc, ham, ket_qua (`ok`/`loi`/`khoa`/`gioi_han`), ma_loi, thoi_gian_ms, tham_so_rut_gon | giữ 2.000 dòng |
| `cap_nhat` | id, luc, head, head_luc, npm, thay_doi_json | mọi lần kiểm có thay đổi; giữ 100 dòng, chỉ dòng mới nhất giữ diff |

Không lưu cookie, `zpw_enk`, `imei`.

## Route

Mọi route `autozalo_*` khai báo trong `LOCAL_ONLY` (không đụng DB) hoặc `LOCAL_DB`; mở rộng test hiện có để bắt route `autozalo_*` quên khai báo.

| Route | Việc |
| --- | --- |
| `autozalo_trang_thai` | Chrome, tab, đăng nhập, nhận tin, mốc zca-js, cập nhật |
| `autozalo_ket_noi`, `autozalo_dang_nhap` | Nối/mở Chrome và tab; đưa tab lên để quét QR |
| `autozalo_bat_dau_nghe` | Tải lại tab Zalo để bắt khoá (nút **Bắt đầu nhận tin**) |
| `autozalo_danh_muc` | 171 hàm + 17 sự kiện + trạng thái khoá hiện tại |
| `autozalo_goi`, `autozalo_huy` | `{ham, tham_so}` → kết quả (qua khoá, giới hạn); huỷ lời gọi đang chờ |
| `autozalo_poll` | `{since}` → `{events, next, trang_thai}` |
| `autozalo_su_kien_list`, `autozalo_su_kien_xoa` | Xem/xoá sự kiện đã lưu |
| `autozalo_nhat_ky` | Nhật ký gọi |
| `autozalo_cai_dat_get`, `autozalo_cai_dat_set` | Cài đặt; mở khoá cần chuỗi xác nhận |
| `autozalo_cap_nhat_kiem`, `autozalo_cap_nhat_lich_su`, `autozalo_phieu_port` | Kiểm tra cập nhật zca-js, lịch sử, lập phiếu port |

## Lộ trình & nghiệm thu

Sáu phase nối tiếp, mỗi phase một nhánh git, merge khi `cargo test`, `kiem-windows.sh`, `npm test` của cả ba frontend xanh.

1. **P0 — Thử khả thi (cổng chặn).** Script bỏ đi sau, chạy trên Windows (Python thư viện chuẩn, nối Chrome bằng CDP trực tiếp qua `cdp_tho.py` sao từ `Auto/automation_erp`; sửa 05/12/2026), ở `outputs/autozalo-p0/`. Người dùng đăng nhập Zalo trong Chrome Automating trước.
    1. Nối 9222, tìm/mở tab `chat.zalo.me`; đọc `z_uuid`, UA.
    2. Gọi `getServerInfo` + `getLoginInfo` qua `fetch` trong tab → có `zpw_enk`, service map.
    3. Tab vẫn đăng nhập sau 10 phút và sau một lần tải lại.
    4. Bắt khung WebSocket; lấy khoá bằng một lần tải lại tab; giải mã được ít nhất một tin (nhắn thử từ điện thoại).
    5. Gọi 3 hàm đọc (`getAllGroups`, `getUserInfo` chính mình, `getStickers`) qua tab và giải mã đúng.
    6. Ghi nhận thêm: WebSocket của Zalo nằm ở trang hay worker; đọc được `apiVersion` từ bundle đã tải không; bước 3 chờ trong lúc cửa sổ Chrome thu nhỏ.
    - Cổng: đạt cả 5. Bước 2–3 hỏng → đọc ngữ cảnh từ trang thay vì gọi lại `getLoginInfo`, hoặc quay lại bàn cách làm. Bước 4 hỏng → chèn script vào trang để lấy khoá. Ghi lại khung và phản hồi (đã che dữ liệu riêng) làm fixture.
2. **P1 — Lõi.** `cdp`, `chrome`, `phien`, `mahoa`, `vanchuyen`, `nghe`, `khoa`, `gioi_han`, `kho`, `danh_muc` (rà tay phân loại 174 hàm) + 20 hàm đọc; route; khay.
    - Bộ "đối chiếu": script Node chạy chính zca-js 2.4.0 với `Date.now`/`Math.random` cố định và `fetch` giả, ghi vector mã hoá, chữ ký và request mong đợi vào `rust/tests/fixtures/autozalo/`.
    - Cổng: mã hoá/chữ ký khớp zca-js 100%; giải đúng khung từ fixture P0; hàm khoá không tạo `fetch` nào; route 403 qua Tailscale; không có `zpw_enk`/cookie trong log.
3. **P2 — Giao diện.** `frontend-autozalo/` theo mẫu tĩnh; AppSwitch ba mục ở cả ba frontend; `ui.app`; sự kiện trực tiếp; Cài đặt.
    - Cổng: hiện đủ 174 hàm và 17 sự kiện; 20 hàm đọc của P1 chạy từ giao diện; chuyển app qua lại khôi phục đúng trạng thái.
4. **P3 — Port đủ 171 hàm** (174 trừ 3 hàm Zalo đã bỏ, R10) theo từng nhóm chức năng; mỗi hàm có test đối chiếu request (URL, phương thức, tham số trước mã hoá) với zca-js.
    - Cổng: mọi hàm có request HTTP khớp đối chiếu (trừ `syncMessages` ở P5 và 3 hàm Chrome đảm nhiệm); 70 hàm mở chạy thật theo checklist tay; 98 hàm khoá vẫn 0 `fetch`; bộ thử `autozalo_chrome_that` (phát lại toàn bộ fixture qua Chrome headless thật và Zalo giả HTTPS) xanh ở cloud và trên Windows.
    - Checklist tay: đạt khi request tới được Zalo và phản hồi giải mã được, kể cả Zalo trả mã lỗi nghiệp vụ (tài khoản không có dữ liệu Kinh doanh, ngân hàng, catalog); hỏng khi lỗi tab, HTTP, giải mã hoặc treo.
    - Bộ đối chiếu cố định `Date.now()` = `1793845800000` (bằng đồng hồ của `HeThongGia`) cho các hàm dùng giờ (`clientId`, `ts`). `getBizAccount` chỉ có một request (`catalog.zalo.me` ở Phụ lục B là chú thích kiểu của zca-js).
5. **P4 — Cập nhật zca-js.** `cap_nhat.rs`, khung Cập nhật, phiếu port, README (mục AutoZalo).
    - Cổng: với mốc giả cũ hơn `main`, báo đúng danh sách file và hàm lệch.
6. **P5 — Kênh gửi WebSocket.** Script chèn vào trang giữ WebSocket của tab; `requestOldMessages`, `requestOldReactions`; `syncMessages` chạy `libzproto` ngay trong tab (port phần nối từ `sync/zproto.ts`), không nhúng runtime WASM vào Rust. Vẫn khoá theo nhóm.
    - Cổng: lấy được tin cũ của một hội thoại; đồng bộ thử một hội thoại từ điện thoại.

**Nghiệm thu chung**

- [ ] Một exe, một icon khay; AutoZalo là mục thứ ba của dropdown ở cả ba giao diện.
- [ ] Đủ 171 hàm và 17 sự kiện trên giao diện; 70 hàm đọc chạy được; mọi hàm ghi khoá đúng mức B.
- [ ] Không có request nào tới Zalo đi ra ngoài Chrome Automating; exe không chứa thư viện TLS; exe tăng dưới 3 MB.
- [ ] Zalo Web trong tab vẫn dùng bình thường khi AutoZalo đang nhận tin; MISA chạy như cũ.
- [ ] `/autozalo/` và mọi route `autozalo_*` trả 403 qua Tailscale.
- [ ] Kiểm tra cập nhật báo đúng khi zca-js có commit mới.

## Rủi ro & quyết định

| Rủi ro | Ảnh hưởng | Giảm thiểu |
| --- | --- | --- |
| Gọi lại `getLoginInfo` từ tab làm văng phiên Zalo Web | Mất đăng nhập trong Chrome | Cổng P0; dự phòng đọc ngữ cảnh từ trang |
| Nối vào sau khi WebSocket đã mở nên thiếu khoá | Không giải được sự kiện | Tải lại tab một lần; dự phòng script chèn trang |
| Zalo đổi giao thức Web | Hàm hỏng như zca-js từng bị | Kiểm tra cập nhật hằng ngày; phiếu port; giao diện báo lỗi theo hàm |
| Tài khoản bị khoá vì hoạt động bất thường | Mất tài khoản Zalo | Mặc định chỉ đọc; giới hạn tần suất; tra SĐT ≤ 10/giờ; dùng như một trình duyệt thật |
| Cổng 9222 không xác thực | Chương trình khác trên máy điều khiển được Chrome, giờ gồm cả phiên Zalo | Cùng mức đang chấp nhận với MISA; AutoZalo không mở thêm cổng; route chỉ-tại-máy |
| Đụng tab của `fetch_misa_stock` | Hỏng workflow MISA | Chỉ thao tác target `chat.zalo.me` của mình; test với hai client CDP cùng lúc |
| Chrome Automating đóng hoặc máy ngủ | Không gọi được, lỡ sự kiện | Tự mở shortcut; trạng thái rõ trên thanh trên và khay; sự kiện lỡ không bù (P5 lấy tin cũ) |
| Sự kiện dồn nhiều (nhóm đông) | `autozalo.db` phình, giữ khoá DB lâu | Ghi theo lô; 30 ngày / 50.000 dòng; tắt lưu được |
| Tải lại tab Zalo để bắt khoá khi người dùng đang gõ | Mất nháp tin trong Zalo Web | Chỉ tự tải lại khi tab không hiển thị; còn lại chờ người dùng bấm nút |
| Chrome đóng băng tab khi cửa sổ thu nhỏ lâu | Lời gọi treo, lỡ sự kiện | `Page.setWebLifecycleState active` trước mỗi lời gọi và mỗi 60 s; `fetch` có hạn giờ |
| Playwright của `fetch_misa_stock` bật focus emulation cho mọi tab | Zalo Web có thể tự đánh dấu "đã xem" khi đang mở một hội thoại | **Đã xử lý 05/12/2026**: `fetch_misa_stock` nối CDP trực tiếp, chỉ gắn tab MISA, không giả lập focus (plan `Auto/docs/superpowers/plans/2026-12-05-bo-playwright.md`); nghiệm thu P2 vẫn kiểm "đã xem" |
| Sự kiện mạng của CDP mang cookie | Lộ phiên Zalo qua log | Luồng đọc chỉ giữ sự kiện WebSocket/Target/Page cần dùng; test quét bí mật |
| Id 64-bit mất chính xác trong JavaScript | Trả lời/thu hồi nhầm tin | Id ra giao diện dạng chuỗi; test |
| Panic trong `nghe` kéo sập server | Mất cả Product Planner | `catch_unwind` quanh vòng đọc khung; ghi lỗi, nối lại |
| Phân loại khoá sai (hàm ghi bị xếp vào Đọc) | Hàm ghi chạy khi tưởng đã khoá | Rà tay 174 hàm ở P1; test đối chiếu danh sách hàm ghi với method/endpoint |
| Mở nhóm Gửi tin/file (R11) | Gửi nhầm người, gửi lặp, Zalo coi là spam | Mặc định khoá, người dùng tự mở; 1 lời gọi/giây; huỷ hay hết giờ dừng hẳn lời gọi; lỗi ghi rõ phần đã gửi; thử trước trên Cloud của tôi hoặc nhóm thử |

**Đã chốt (04/12/2026)**

| Vấn đề | Quyết định |
| --- | --- |
| Tên | `autozalo`: `rust/src/autozalo/`, `frontend-autozalo/`, `web-autozalo/`, `/autozalo/`, route `autozalo_*`, `data/autozalo.db` |
| Vị trí | App riêng, ngang hàng Product Planner và FlowDeck, cùng exe; chuyển bằng dropdown |
| Quy tắc "không thêm TLS" của spec FlowDeck | Không áp cho AutoZalo; nhưng cách làm đã chọn không cần TLS |
| Cách kết nối Zalo | Chạy qua tab `chat.zalo.me` của Chrome Automating qua CDP 9222 (cách 2) |
| Đăng nhập | Người dùng quét QR trong Chrome Automating; profile `chrome-debug-profile` |
| Giả lập trình duyệt (`wreq`) | Tạm dừng |
| Phạm vi | Toàn bộ zca-js tại `7d514b9`: 174 hàm (trừ 3 hàm Zalo đã bỏ, R10), 17 sự kiện, cả `syncMessages` (P5) |
| Khoá | Mức B; gửi tin/file khoá cứng trong bản này (bỏ 10/12/2026, R11: mở được trong Cài đặt như các nhóm ghi khác) |
| Kiểm tra cập nhật | Hằng ngày + nút; chỉ báo và lập phiếu, không tự port |
| FlowDeck | Không có node/trigger Zalo trong spec này |
| Nơi lưu doc | `productplanner/docs/superpowers/` (`specs/`, `plans/`) |

**Việc để người build quyết**: tách file trong `ham/`; chọn `tungstenite` đồng bộ hay bản tokio; cách hiện cây JSON; nhãn tiếng Việt cho từng hàm; lược đồ tham số chi tiết của từng hàm (sinh từ chữ ký TypeScript, rà tay).

## Phụ lục A — 17 sự kiện

| Sự kiện | Nguồn trong khung WebSocket | Dữ liệu |
| --- | --- | --- |
| `connected`, `disconnected`, `closed`, `error` | `webSocketHandshakeResponseReceived` (101) → `connected`; `webSocketClosed` → `disconnected`; tab đóng hoặc rời chat.zalo.me → `closed`; `webSocketFrameError` → `error` | `requestId` (CDP không cho mã đóng và lý do) |
| `cipher_key` | `(1, 1, 1)` có `key` | khoá AES-GCM (không đưa ra giao diện) |
| `message`, `undo` | `501`/`551` (cá nhân), `521` (nhóm), subCmd 0 | tin; `content.deleteMsg` là thu hồi |
| `upload_attachment`, `group_event`, `friend_event`, `sync_event` | `601` subCmd 0, theo `act_type`: `file_done`, `group`, `fr`, `transfer_sync2` | |
| `reaction` | `612` | |
| `old_reactions` | `610` (cá nhân), `611` (nhóm) | trả lời `requestOldReactions` (P5) |
| `old_messages` | `510` (cá nhân), `511` (nhóm), subCmd 1 | trả lời `requestOldMessages` (P5) |
| `typing` | `602` subCmd 0 | |
| `seen_messages`, `delivered_messages` | `502` (cá nhân), `522` (nhóm), subCmd 0 | |
| (đá kết nối) | `3000` subCmd 0 | Zalo Web mở ở nơi khác |

## Phụ lục B — 174 hàm (phân loại sơ bộ, rà tay ở P1)

Sinh từ `src/apis/*.ts` tại commit `7d514b9`. Endpoint dạng `<khoá service map>:<đường dẫn>`. 3 hàm ghi **Zalo đã bỏ** không có trong AutoZalo (R10, `zalo_da_bo`).

| # | Hàm | Nhóm | Khoá | Endpoint | HTTP |
|---|---|---|---|---|---|
| 1 | `addPollOptions` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group:/api/poll/option/add` | GET |
| 2 | `createNote` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group_board:/api/board/topic/createv2` | POST |
| 3 | `createPoll` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group:/api/poll/create` | POST |
| 4 | `createReminder` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group_board:/api/board/oneone/create`<br>`group_board:/api/board/topic/createv2` | POST |
| 5 | `editNote` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group_board:/api/board/topic/updatev2` | POST |
| 6 | `editReminder` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group_board:/api/board/oneone/update`<br>`group_board:/api/board/topic/updatev2` | POST |
| 7 | `getListBoard` | Bình chọn · Ghi chú · Nhắc hẹn | Đọc (mở) | `group_board:/api/board/list` | GET |
| 8 | `getListReminder` | Bình chọn · Ghi chú · Nhắc hẹn | Đọc (mở) | `group_board:/api/board/oneone/list`<br>`group_board:/api/board/listReminder` | GET |
| 9 | `getPollDetail` | Bình chọn · Ghi chú · Nhắc hẹn | Đọc (mở) | `group:/api/poll/detail` | POST |
| 10 | `getReminder` | Bình chọn · Ghi chú · Nhắc hẹn | Đọc (mở) | `group_board:/api/board/topic/getReminder` | GET |
| 11 | `getReminderResponses` | Bình chọn · Ghi chú · Nhắc hẹn | Đọc (mở) | `group_board:/api/board/topic/listResponseEvent` | GET |
| 12 | `lockPoll` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group:/api/poll/end` | POST |
| 13 | `removeReminder` | Bình chọn · Ghi chú · Nhắc hẹn | Phá huỷ | `group_board:/api/board/oneone/remove`<br>`group_board:/api/board/topic/remove` | POST |
| 14 | `sharePoll` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group:/api/poll/share` | POST |
| 15 | `votePoll` | Bình chọn · Ghi chú · Nhắc hẹn | Ghi công khai | `group:/api/poll/vote` | GET |
| 16 | `acceptFriendRequest` | Bạn bè & liên hệ | Ghi công khai | `friend:/api/friend/accept` | POST |
| 17 | `blockUser` | Bạn bè & liên hệ | Phá huỷ | `friend:/api/friend/block` | POST |
| 18 | `blockViewFeed` | Bạn bè & liên hệ | Ghi riêng tư | `friend:/api/friend/feed/block` | POST |
| 19 | `changeFriendAlias` | Bạn bè & liên hệ | Ghi riêng tư | `alias:/api/alias/update` | GET |
| 20 | `findUser` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/profile/get` | — |
| 21 | `findUserByUsername` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/search/by-user-name` | GET |
| 22 | `getAliasList` | Bạn bè & liên hệ | Đọc (mở) | `alias:/api/alias/list` | GET |
| 23 | `getAllFriends` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/friend/getfriends` | GET |
| 24 | `getAvatarUrlProfile` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/profile/avatar-url` | GET |
| 25 | `getCloseFriends` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/friend/getclosedfriends` — **Zalo đã bỏ** (404) | GET |
| 26 | `getExtraFriendInfo` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/context/multiget` | POST |
| 27 | `getFriendBoardList` | Bạn bè & liên hệ | Đọc (mở) | `friend_board:/api/friendboard/list` | GET |
| 28 | `getFriendOnlines` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/friend/onlines` — **Zalo đã bỏ** (404) | GET |
| 29 | `getFriendRecommendations` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/recommendsv2/list` | GET |
| 30 | `getFriendRequestStatus` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/reqstatus` | GET |
| 31 | `getMiniProfiles` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/friend/getminiprofiles` | POST |
| 32 | `getMultiUsersByPhones` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/profile/multiget` | GET |
| 33 | `getRelatedFriendGroup` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/group/related` | POST |
| 34 | `getSentFriendRequest` | Bạn bè & liên hệ | Đọc (mở) | `friend:/api/friend/requested/list` | GET |
| 35 | `getUserInfo` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/friend/getprofiles/v2` | POST |
| 36 | `lastOnline` | Bạn bè & liên hệ | Đọc (mở) | `profile:/api/social/profile/lastOnline` | GET |
| 37 | `rejectFriendRequest` | Bạn bè & liên hệ | Ghi công khai | `friend:/api/friend/reject` | POST |
| 38 | `removeFriend` | Bạn bè & liên hệ | Phá huỷ | `friend:/api/friend/remove` | POST |
| 39 | `removeFriendAlias` | Bạn bè & liên hệ | Ghi riêng tư | `alias:/api/alias/remove` | GET |
| 40 | `sendFriendRequest` | Bạn bè & liên hệ | Ghi công khai | `friend:/api/friend/sendreq` | POST |
| 41 | `sendReport` | Bạn bè & liên hệ | Phá huỷ | `profile:/api/report/abuse-v2`<br>`profile:/api/social/profile/reportabuse` | POST |
| 42 | `unblockUser` | Bạn bè & liên hệ | Ghi công khai | `friend:/api/friend/unblock` | POST |
| 43 | `undoFriendRequest` | Bạn bè & liên hệ | Ghi công khai | `friend:/api/friend/undo` | POST |
| 44 | `changeAccountAvatar` | Hồ sơ & tài khoản | Ghi công khai | `file:/api/profile/upavatar` | POST |
| 45 | `decryptGlobalID` | Hồ sơ & tài khoản | Đọc (mở) | `profile:/api/gid/decrypt` | GET |
| 46 | `deleteAvatar` | Hồ sơ & tài khoản | Phá huỷ | `profile:/api/social/del-avatars` | GET |
| 47 | `encryptGlobalID` | Hồ sơ & tài khoản | Đọc (mở) | `profile:/api/gid/encrypt` | GET |
| 48 | `fetchAccountInfo` | Hồ sơ & tài khoản | Đọc (mở) | `profile:/api/social/profile/me-v2` | GET |
| 49 | `getAvatarList` | Hồ sơ & tài khoản | Đọc (mở) | `profile:/api/social/avatar-list` | GET |
| 50 | `getFullAvatar` | Hồ sơ & tài khoản | Đọc (mở) | `profile:/api/social/profile/avatar` | GET |
| 51 | `getListDevice` | Hồ sơ & tài khoản | Đọc (mở) | `aext:/api/devices/linked` | GET |
| 52 | `getQR` | Hồ sơ & tài khoản | Đọc (mở) | `friend:/api/friend/mget-qr` | POST |
| 53 | `getSettings` | Hồ sơ & tài khoản | Đọc (mở) | `https://wpa.chat.zalo.me/api/setting/me` | GET |
| 54 | `reuseAvatar` | Hồ sơ & tài khoản | Ghi công khai | `profile:/api/social/reuse-avatar` | GET |
| 55 | `updateActiveStatus` | Hồ sơ & tài khoản | Ghi công khai | `profile:/api/social/profile/ping`<br>`profile:/api/social/profile/deactive` | GET |
| 56 | `updateLang` | Hồ sơ & tài khoản | Ghi riêng tư | `profile:/api/social/profile/updatelang` | GET |
| 57 | `updateProfile` | Hồ sơ & tài khoản | Ghi công khai | `profile:/api/social/profile/update` | POST |
| 58 | `updateProfileBio` | Hồ sơ & tài khoản | Ghi công khai | `profile:/api/social/profile/status` | POST |
| 59 | `updateSettings` | Hồ sơ & tài khoản | Ghi riêng tư | `https://wpa.chat.zalo.me/api/setting/update` | GET |
| 60 | `addUnreadMark` | Hội thoại | Ghi riêng tư | `conversation:/api/conv/addUnreadMark` | POST |
| 61 | `deleteChat` | Hội thoại | Phá huỷ | `chat:/api/message/deleteconver`<br>`group:/api/group/deleteconver` | POST |
| 62 | `getArchivedChatList` | Hội thoại | Đọc (mở) | `label:/api/archivedchat/list` | GET |
| 63 | `getAutoDeleteChat` | Hội thoại | Đọc (mở) | `conversation:/api/conv/autodelete/getConvers` | GET |
| 64 | `getHiddenConversations` | Hội thoại | Đọc (mở) | `conversation:/api/hiddenconvers/get-all` | GET |
| 65 | `getLabels` | Hội thoại | Đọc (mở) | `label:/api/convlabel/get` | — |
| 66 | `getMute` | Hội thoại | Đọc (mở) | `profile:/api/social/profile/getmute` | GET |
| 67 | `getPinConversations` | Hội thoại | Đọc (mở) | `conversation:/api/pinconvers/list` | GET |
| 68 | `getUnreadMark` | Hội thoại | Đọc (mở) | `conversation:/api/conv/getUnreadMark` | GET |
| 69 | `removeUnreadMark` | Hội thoại | Ghi riêng tư | `conversation:/api/conv/removeUnreadMark` | POST |
| 70 | `resetHiddenConversPin` | Hội thoại | Ghi riêng tư | `conversation:/api/hiddenconvers/reset` | GET |
| 71 | `setHiddenConversations` | Hội thoại | Ghi riêng tư | `conversation:/api/hiddenconvers/add-remove` | POST |
| 72 | `setMute` | Hội thoại | Ghi riêng tư | `profile:/api/social/profile/setmute` | POST |
| 73 | `setPinnedConversations` | Hội thoại | Ghi riêng tư | `conversation:/api/pinconvers/updatev2` | POST |
| 74 | `updateArchivedChatList` | Hội thoại | Ghi riêng tư | `label:/api/archivedchat/update` | POST |
| 75 | `updateAutoDeleteChat` | Hội thoại | Ghi công khai | `conversation:/api/conv/autodelete/updateConvers` | POST |
| 76 | `updateHiddenConversPin` | Hội thoại | Ghi riêng tư | `conversation:/api/hiddenconvers/update-pin` | GET |
| 77 | `updateLabels` | Hội thoại | Ghi riêng tư | `label:/api/convlabel/update` | POST |
| 78 | `addQuickMessage` | Kinh doanh | Ghi riêng tư | `quick_message:/api/quickmessage/create` | GET |
| 79 | `createAutoReply` | Kinh doanh | Ghi công khai | `auto_reply:/api/autoreply/create` | POST |
| 80 | `createBankAccount` | Kinh doanh | Ghi công khai | `zimsg:/api/transfer/create` | POST |
| 81 | `createCatalog` | Kinh doanh | Ghi công khai | `catalog:/api/prodcatalog/catalog/create` | POST |
| 82 | `createProductCatalog` | Kinh doanh | Ghi công khai | `catalog:/api/prodcatalog/product/create` | POST |
| 83 | `deleteAutoReply` | Kinh doanh | Ghi công khai | `auto_reply:/api/autoreply/delete` | POST |
| 84 | `deleteBankAccount` | Kinh doanh | Phá huỷ | `zimsg:/api/transfer/delete` | POST |
| 85 | `deleteCatalog` | Kinh doanh | Phá huỷ | `catalog:/api/prodcatalog/catalog/delete` | POST |
| 86 | `deleteProductCatalog` | Kinh doanh | Phá huỷ | `catalog:/api/prodcatalog/product/mdelete` | POST |
| 87 | `getAutoReplyList` | Kinh doanh | Đọc (mở) | `auto_reply:/api/autoreply/list` | GET |
| 88 | `getBizAccount` | Kinh doanh | Đọc (mở) | `profile:/api/social/friend/get-bizacc`<br>`https://catalog.zalo.me/${cta_catalog}` | POST |
| 89 | `getCatalogList` | Kinh doanh | Đọc (mở) | `catalog:/api/prodcatalog/catalog/list` | POST |
| 90 | `getListBank` | Kinh doanh | Đọc (mở) | `zimsg:/api/transfer/conf` | GET |
| 91 | `getListBankAccount` | Kinh doanh | Đọc (mở) | `zimsg:/api/transfer/list` | GET |
| 92 | `getProductCatalogList` | Kinh doanh | Đọc (mở) | `catalog:/api/prodcatalog/product/list` | POST |
| 93 | `getQuickMessageList` | Kinh doanh | Đọc (mở) | `quick_message:/api/quickmessage/list` | GET |
| 94 | `registerCatalog` | Kinh doanh | Ghi công khai | `catalog:/api/prodcatalog/catalog/register` | POST |
| 95 | `removeQuickMessage` | Kinh doanh | Ghi riêng tư | `quick_message:/api/quickmessage/delete` | GET |
| 96 | `sendBankCard` | Kinh doanh | Gửi tin/file | `zimsg:/api/transfer/card` | POST |
| 97 | `updateAutoReply` | Kinh doanh | Ghi công khai | `auto_reply:/api/autoreply/update` | POST |
| 98 | `updateBankAccount` | Kinh doanh | Ghi công khai | `zimsg:/api/transfer/update` | POST |
| 99 | `updateCatalog` | Kinh doanh | Ghi công khai | `catalog:/api/prodcatalog/catalog/update` | POST |
| 100 | `updateProductCatalog` | Kinh doanh | Ghi công khai | `catalog:/api/prodcatalog/product/update` | POST |
| 101 | `updateQuickMessage` | Kinh doanh | Ghi riêng tư | `quick_message:/api/quickmessage/update` | GET |
| 102 | `uploadProductPhoto` | Kinh doanh | Ghi công khai | `file:/api/product/upload/photo` | POST |
| 103 | `addGroupBlockedMember` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/blockedmems/add` | GET |
| 104 | `addGroupDeputy` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/admins/add` | GET |
| 105 | `addUserToGroup` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/invite/v2` | POST |
| 106 | `changeGroupAvatar` | Nhóm & cộng đồng | Ghi công khai | `file:/api/group/upavatar` | POST |
| 107 | `changeGroupName` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/updateinfo` | POST |
| 108 | `changeGroupOwner` | Nhóm & cộng đồng | Phá huỷ | `group:/api/group/change-owner` | GET |
| 109 | `createGroup` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/create/v2` | POST |
| 110 | `deleteGroupInviteBox` | Nhóm & cộng đồng | Phá huỷ | `group:/api/group/inv-box/mdel-inv` | GET |
| 111 | `disableGroupLink` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/link/disable` | GET |
| 112 | `disperseGroup` | Nhóm & cộng đồng | Phá huỷ | `group:/api/group/disperse` | POST |
| 113 | `enableGroupLink` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/link/new` | GET |
| 114 | `getAllGroups` | Nhóm & cộng đồng | Đọc (mở) | `group_poll:/api/group/getlg/v4` | GET |
| 115 | `getExtraGroupInfo` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/userctx/multiget` | POST |
| 116 | `getGroupBlockedMember` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/blockedmems/list` | GET |
| 117 | `getGroupInfo` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/getmg-v2` | POST |
| 118 | `getGroupInviteBoxInfo` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/inv-box/inv-info` | GET |
| 119 | `getGroupInviteBoxList` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/inv-box/list` | GET |
| 120 | `getGroupLinkDetail` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/link/detail` | GET |
| 121 | `getGroupLinkInfo` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/link/ginfo` | GET |
| 122 | `getGroupMembersInfo` | Nhóm & cộng đồng | Đọc (mở) | `profile:/api/social/group/members` | — |
| 123 | `getPendingGroupMembers` | Nhóm & cộng đồng | Đọc (mở) | `group:/api/group/pending-mems/list` | GET |
| 124 | `inviteUserToGroups` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/invite/multi` | GET |
| 125 | `joinGroupInviteBox` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/inv-box/join` | GET |
| 126 | `joinGroupLink` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/link/join` | GET |
| 127 | `leaveGroup` | Nhóm & cộng đồng | Phá huỷ | `group:/api/group/leave` | POST |
| 128 | `removeGroupBlockedMember` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/blockedmems/remove` | GET |
| 129 | `removeGroupDeputy` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/admins/remove` | GET |
| 130 | `removeUserFromGroup` | Nhóm & cộng đồng | Phá huỷ | `group:/api/group/kickout` | POST |
| 131 | `reviewPendingMemberRequest` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/pending-mems/review` | GET |
| 132 | `updateGroupSettings` | Nhóm & cộng đồng | Ghi công khai | `group:/api/group/setting/update` | GET |
| 133 | `upgradeGroupToCommunity` | Nhóm & cộng đồng | Phá huỷ | `group:/api/group/upgrade/community` | GET |
| 134 | `custom` | Phiên & nâng cao | Nâng cao | — | — |
| 135 | `getContext` | Phiên & nâng cao | Đọc (mở) | — | — |
| 136 | `getCookie` | Phiên & nâng cao | Đọc (mở) | — | — |
| 137 | `getOwnId` | Phiên & nâng cao | Đọc (mở) | — | — |
| 138 | `keepAlive` | Phiên & nâng cao | Phiên | `chat:/keepalive` | GET |
| 139 | `listen` | Phiên & nâng cao | Chrome đảm nhiệm | `https://chat.zalo.me` | — |
| 140 | `login` | Phiên & nâng cao | Chrome đảm nhiệm | `https://wpa.chat.zalo.me/api/login/getLoginInfo`<br>`https://wpa.chat.zalo.me/api/login/getServerInfo` | — |
| 141 | `loginQR` | Phiên & nâng cao | Chrome đảm nhiệm | `https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F`<br>`https://chat.zalo.me/`<br>`https://id.zalo.me/account/logininfo` | GET/POST |
| 142 | `logout` | Phiên & nâng cao | Phá huỷ | `https://id.zalo.me/jr/logout-token`<br>`https://id.zalo.me/account/logout`<br>`https://chat.zalo.me/` | GET/POST |
| 143 | `lostFocus` | Phiên & nâng cao | Ghi công khai | `profile:/api/social/profile/changefgtobg` | POST |
| 144 | `getGiphyCategories` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/giphy/cates` | GET |
| 145 | `getGiphyGifDictionaries` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/giphy/dicts` | GET |
| 146 | `getGiphyGifTrending` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/giphy/trending` | GET |
| 147 | `getStickerCategories` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/sticker/category/list/v2` | GET |
| 148 | `getStickerCategoryDetail` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/sticker/category/sticker_detail` | GET |
| 149 | `getStickerCategoryInfo` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/sticker/category/detail` | GET |
| 150 | `getStickerSuggestedKeywords` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/sticker/suggest/keywords` | GET |
| 151 | `getStickers` | Sticker & GIF | Đọc (mở) | — | — |
| 152 | `getStickersDetail` | Sticker & GIF | Đọc (mở) | — | — |
| 153 | `getTenorStickerMapping` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/sticker/tenor/mapping` | GET |
| 154 | `searchGiphyGif` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/giphy/search` | GET |
| 155 | `searchSticker` | Sticker & GIF | Đọc (mở) | `sticker:/api/message/sticker/search` | GET |
| 156 | `sendSticker` | Sticker & GIF | Gửi tin/file | `chat:/api/message/sticker`<br>`group:/api/group/sticker` | POST |
| 157 | `addReaction` | Tin nhắn | Ghi công khai | `reaction:/api/message/reaction`<br>`reaction:/api/group/reaction` | POST |
| 158 | `deleteMessage` | Tin nhắn | Phá huỷ | `chat:/api/message/delete`<br>`group:/api/group/deletemsg` | POST |
| 159 | `forwardMessage` | Tin nhắn | Gửi tin/file | `file:/api/message/mforward`<br>`file:/api/group/mforward` | POST |
| 160 | `getCloudMessage` | Tin nhắn | Đọc (mở) | `group_cloud_message:/api/cm/getrecentv2`<br>`group_cloud_message:/api/cm/getoldv2` | GET |
| 161 | `getGroupChatHistory` | Tin nhắn | Đọc (mở) | `group:/api/group/history` — **Zalo đã bỏ** (404, zca-js #356) | GET |
| 162 | `parseLink` | Tin nhắn | Đọc (mở) | `file:/api/message/parselink` | GET |
| 163 | `scanURL` | Tin nhắn | Đọc (mở) | `file:/api/message/scanurl` | POST |
| 164 | `sendCard` | Tin nhắn | Gửi tin/file | `file:/api/message/forward`<br>`file:/api/group/forward` | POST |
| 165 | `sendDeliveredEvent` | Tin nhắn | Ghi công khai | `chat:/api/message/deliveredv2`<br>`group:/api/group/deliveredv2` | POST |
| 166 | `sendLink` | Tin nhắn | Gửi tin/file | `chat:/api/message/link`<br>`group:/api/group/sendlink` | POST |
| 167 | `sendMessage` | Tin nhắn | Gửi tin/file | `chat:/api/message`<br>`group:/api/group`<br>`file:/api/message/` | POST |
| 168 | `sendSeenEvent` | Tin nhắn | Ghi công khai | `chat:/api/message/seenv2`<br>`group:/api/group/seenv2` | POST |
| 169 | `sendTypingEvent` | Tin nhắn | Ghi công khai | `chat:/api/message/typing`<br>`group:/api/group/typing` | POST |
| 170 | `sendVideo` | Tin nhắn | Gửi tin/file | `file:/api/message/forward`<br>`file:/api/group/forward` | POST |
| 171 | `sendVoice` | Tin nhắn | Gửi tin/file | `file:/api/message/forward`<br>`file:/api/group/forward` | POST |
| 172 | `syncMessages` | Tin nhắn | Phiên | — | — |
| 173 | `undo` | Tin nhắn | Phá huỷ | `chat:/api/message/undo`<br>`group:/api/group/undomsg` | POST |
| 174 | `uploadAttachment` | Tin nhắn | Gửi tin/file | `file:/api` | POST |
