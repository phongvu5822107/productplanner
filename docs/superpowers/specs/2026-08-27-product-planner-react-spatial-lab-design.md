# Product Planner React Spatial Lab — Đặc tả thiết kế

**Ngày:** 2026-08-27  
**Trạng thái:** Đã duyệt thiết kế trong hội thoại, chờ duyệt tài liệu  
**Phạm vi:** Viết lại frontend hiện tại bằng React, Three.js và Anime.js; thêm màn Tổng quan 3D; giữ nguyên nghiệp vụ clone và tra cứu hiện có.

## 1. Bối cảnh

Product Planner hiện là ứng dụng desktop-web chạy hoàn toàn trên máy người dùng. Python phục vụ frontend tĩnh qua `127.0.0.1`, đọc dữ liệu SQLite và clone nguồn Excel. Frontend hiện dùng HTML/CSS/JavaScript thuần với hai màn Tra cứu và Lịch sử clone.

Bản nâng cấp chuyển frontend sang React/TypeScript, thêm một màn Tổng quan dùng digital warehouse 3D và giữ cách vận hành offline, double-click để mở, cũng như toàn bộ logic dữ liệu hiện có.

## 2. Mục tiêu

1. Tạo trải nghiệm Spatial Lab cao cấp nhưng vẫn phù hợp với một công cụ nghiệp vụ dùng hằng ngày.
2. Dùng Three.js để biểu diễn dữ liệu tổng quan có ý nghĩa, không dùng 3D như trang trí thuần túy.
3. Dùng Anime.js cho chuyển tiếp DOM và phản hồi trạng thái có kiểm soát.
4. Giữ Tra cứu và Lịch sử nhanh, rõ, dùng bàn phím tốt và không bị scene 3D tranh tài nguyên.
5. Giữ ứng dụng chạy hoàn toàn offline; không CDN, không asset từ mạng.
6. Có hai theme hoàn chỉnh: Dark Spatial Lab và Light Technical Daylight.
7. Giữ toàn bộ chức năng hiện có và không thay đổi schema SQLite.

## 3. Ngoài phạm vi

> **Sửa đổi phạm vi 27/08/2026 — xem mục 21.** Sắp xếp theo cột và bộ chọn cột
> hiển thị đã được **kéo vào phạm vi**. Hai gạch đầu dòng tương ứng bên dưới
> không còn hiệu lực và được giữ lại để đối chiếu lịch sử quyết định.

Đợt nâng cấp này không thêm:

- ~~Sắp xếp bằng cách bấm tiêu đề cột.~~ → vào phạm vi, mục 21.
- ~~Bộ chọn cột hiển thị.~~ → vào phạm vi, mục 21.
- Xuất CSV hoặc Excel.
- Chỉnh sửa dữ liệu sản phẩm.
- Đăng nhập, phân quyền hoặc đồng bộ cloud.
- Thay đổi schema SQLite hoặc logic clone Excel.
- Mô hình 3D tải từ bên ngoài, texture từ mạng hoặc hiệu ứng hậu kỳ nặng.

## 4. Quyết định đã duyệt

| Hạng mục | Quyết định |
|---|---|
| Phong cách | Holographic Spatial Lab |
| Ẩn dụ 3D | Digital warehouse |
| Cường độ motion | Balanced spatial |
| Cấu trúc | Thêm màn Tổng quan; giữ Tra cứu và Lịch sử |
| Cách chạy | Offline hoàn toàn, tiếp tục double-click để mở |
| Frontend | React + TypeScript + Vite |
| 3D | Three.js thông qua React Three Fiber |
| Motion DOM | Anime.js |
| Phạm vi tính năng | Giữ nguyên chức năng hiện có |
| Theme | Dark Spatial Lab + Light Technical Daylight |
| Dữ liệu Tổng quan | Thêm endpoint chỉ đọc `overview` |

## 5. Mockup chuẩn

Hai mockup là tài liệu định hướng hình ảnh, không phải ảnh nền được đưa vào sản phẩm:

- [Dark Spatial Lab](./assets/product-planner-spatial-lab-dark.png)
- [Light Technical Daylight](./assets/product-planner-technical-daylight.png)

Lưu ý: mockup raster có thể dựng dấu phân cách hàng nghìn thành dấu phẩy. Bản React phải dùng `Intl.NumberFormat('vi-VN')`, ví dụ `1.598`.

## 6. Kiến trúc tổng thể

### 6.1 Runtime

Luồng chạy giữ nguyên:

```text
ProductPlanner.pyw / chay.py
        ↓
Python ThreadingHTTPServer tại 127.0.0.1
        ↓
Frontend React đã build thành file tĩnh
        ↓
POST JSON tới /api/*
        ↓
SQLite + logic clone Excel hiện có
```

Không dùng server Node trong môi trường production. Node/Vite chỉ cần lúc phát triển và build.

### 6.2 Công nghệ

- React và React DOM.
- TypeScript với strict mode.
- Vite để phát triển và tạo static build.
- `three` làm engine 3D.
- `@react-three/fiber` làm React renderer cho Three.js.
- Anime.js theo module imports; animation được giới hạn trong scope của component và luôn cleanup.
- `@phosphor-icons/react` là thư viện icon duy nhất, đóng gói cục bộ.
- Vitest và React Testing Library cho frontend tests.

Các phiên bản cụ thể được khóa trong lockfile ở bước triển khai. React và React Three Fiber phải dùng cặp major tương thích theo tài liệu chính thức.

### 6.3 Bố trí mã nguồn

```text
productplanner/
├── app/                       # backend Python hiện có
├── frontend/                  # source React/TypeScript mới
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── overview/
│   │   │   ├── search/
│   │   │   └── history/
│   │   ├── scene/
│   │   ├── services/
│   │   ├── styles/
│   │   └── test/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── web/                       # static build được Python phục vụ
└── web-legacy/                # bản cũ được giữ tạm trong giai đoạn chuyển đổi
```

`web-legacy` chỉ là fallback trong giai đoạn chuyển đổi. Sau khi bản React vượt qua kiểm thử và được duyệt trực quan, bản React trở thành production frontend. Không duy trì hai frontend song song lâu dài.

## 7. Kiến trúc thông tin

### 7.1 App shell

App shell gồm:

- Thanh điều hướng dọc mảnh bên trái.
- Command bar cố định phía trên.
- Vùng nội dung chính.
- Toast/status layer toàn cục.

Thanh điều hướng có ba mục bằng nhãn tiếng Việt:

1. Tổng quan.
2. Tra cứu.
3. Lịch sử.

Command bar luôn hiển thị:

- Tên Product Planner.
- Tìm kiếm nhanh hoặc nút chuyển đến Tra cứu.
- Thời điểm clone gần nhất.
- Trạng thái nguồn Excel.
- Nút đổi theme.
- Nút Clone ngay.

Điều hướng là state nội bộ của SPA; không cần route server-side. Refresh tại `/` luôn vào Tổng quan.

### 7.2 Tổng quan

Desktop từ 1100px trở lên:

- Digital warehouse chiếm khoảng 60% vùng nội dung.
- KPI rail ở bên phải.
- Activity strip nằm phía dưới scene.
- Legend hãng nằm trong HUD ở góc trái scene.

Tổng quan hiển thị:

- Tổng SKU.
- SKU đang có.
- SKU đã rời đi.
- Số ô thay đổi trong lần clone gần nhất.
- Hãng và số SKU theo hãng.
- Các series theo từng hãng.
- Activity gần nhất từ run mới nhất.
- Trạng thái clone và cảnh báo nếu có.

### 7.3 Tra cứu

Tra cứu giữ nguyên hành vi hiện có:

- Tìm theo mã, tên, mô tả và thông số.
- Lọc hãng, nhóm, series, trạng thái và ô trống.
- Tải 100 dòng mỗi lần và có Tải thêm.
- Cột Model sticky khi cuộn ngang.
- Mở ProductDrawer khi chọn SKU.
- ProductDrawer có Dữ liệu và Lịch sử thay đổi.
- Ẩn ô trống theo lựa chọn đã lưu.
- Kéo đổi độ rộng drawer trên màn desktop.
- Drawer phủ trên màn hẹp.

Khi vào Tra cứu, scene 3D phải dừng render hoàn toàn.

### 7.4 Lịch sử

Lịch sử giữ nguyên dữ liệu và nghiệp vụ hiện có:

- Danh sách tối đa 60 lần clone gần nhất.
- Trạng thái Xong, Không đổi, Cần xem lại, Lỗi, Đang chạy.
- Tổng kết số dòng mới, sửa, rời đi, quay lại và số ô đổi.
- Cảnh báo, schema drift và bảng old value/new value.
- Giới hạn hiển thị 500 thay đổi như hiện tại.

## 8. Hệ hình ảnh

### 8.1 Typography

- Plus Jakarta Sans cho giao diện và tiếng Việt.
- IBM Plex Mono cho mã SKU, số, timestamp và giá trị kỹ thuật.
- Dùng lại font local hiện có; không tải Google Fonts hoặc font CDN.

### 8.2 Dark Spatial Lab

- Nền chính: gần đen xanh, không phải đen tuyệt đối.
- Bề mặt: than khói, graphite và kính khói có kiểm soát.
- Tương tác chính: electric cyan.
- Tengen: xanh dương.
- Megmeet: tím.
- Shizuma: teal.
- Hao Phuong: vàng kim trầm.
- Thành công, cảnh báo, lỗi: lục, hổ phách, đỏ phẳng.
- Bloom chỉ xuất hiện trong scene và trạng thái ngắn; không phủ lên chữ.

### 8.3 Light Technical Daylight

- Toàn bộ app và scene chuyển sang nền xám lạnh rất sáng.
- Khung kệ dùng trắng kim loại, bạc và viền graphite nhạt.
- Grid xanh-xám mảnh.
- Zone hãng giữ màu nhận diện nhưng tăng độ đậm để đủ tương phản.
- Panel dùng pearl white hoặc cool gray gần đặc.
- Shadow mềm và có điểm tiếp xúc rõ dưới kệ.
- Không giữ một viewport 3D tối bên trong shell sáng.

### 8.4 Bề mặt

Glass chỉ dùng cho command bar, HUD overlay, toast và drawer header. Bảng dữ liệu, danh sách lịch sử và nội dung dài dùng nền gần đặc để giữ độ sắc của chữ.

### 8.5 Theme switch

- Hai lựa chọn: Dark và Light.
- Lưu trong `localStorage` với namespace `pp.*`.
- Đổi đồng thời CSS tokens và cấu hình scene: background, lights, fog, rack materials, grid và shadow.
- Chuyển theme bằng crossfade ngắn; không hủy rồi dựng lại toàn bộ scene.
- Lần mở đầu dùng lựa chọn đã lưu; nếu chưa có, mặc định Dark để giữ hành vi hiện tại.

## 9. Digital warehouse

### 9.1 Ngữ nghĩa

- Mỗi zone đại diện một hãng.
- Mỗi cụm kệ trong zone đại diện một series.
- Mỗi ô sáng đại diện một SKU ở mức tổng hợp.
- SKU mới: flare lục ngắn.
- SKU có sửa: pulse hổ phách.
- SKU rời đi: ô trống với viền đỏ mờ.
- SKU quay lại: hiệu ứng tái kích hoạt từ tím sang cyan/lục.

Scene không dùng vị trí kệ để ám chỉ kho vật lý thật. Đây là bản đồ dữ liệu, không phải quản lý vị trí hàng hóa.

### 9.2 Hình học và hiệu năng

- Dùng geometry thủ tục; không dùng GLTF hoặc texture ngoài.
- Dùng `InstancedMesh` cho kệ, cell và signal markers.
- Không tạo một React component cho từng SKU.
- Chỉ giữ một canvas.
- Lazy-load scene khi vào Tổng quan lần đầu.
- Dừng render khi rời Tổng quan hoặc document bị ẩn.
- Giới hạn device pixel ratio theo quality tier.
- Chất lượng Balanced là mặc định.
- Khi frame rate suy giảm kéo dài, giảm shadow, bloom, số marker động và DPR; không giảm dữ liệu KPI.

### 9.3 Camera và tương tác

- Góc mặc định isometric như mockup.
- Orbit và pan bị giới hạn; không cho free-fly.
- Hover zone làm sáng zone và KPI tương ứng.
- Click zone khóa lựa chọn và căn camera vào zone.
- Click series mở HUD ngắn với số SKU và thay đổi gần nhất.
- Nút Xem sản phẩm chuyển sang Tra cứu và áp dụng filter hãng/series.
- Escape bỏ lựa chọn scene trước; nếu không có lựa chọn thì xử lý theo ngữ cảnh app.

### 9.4 Reduced motion và fallback

Khi `prefers-reduced-motion: reduce`:

- Không orbit idle.
- Camera chuyển trực tiếp hoặc crossfade rất ngắn.
- Pulse lặp được thay bằng trạng thái tĩnh.
- Stagger list bị tắt.

Khi WebGL không khả dụng hoặc scene khởi tạo lỗi:

- Tổng quan dùng sơ đồ kho 2D bằng DOM/CSS.
- KPI, filter theo hãng và nút Xem sản phẩm vẫn hoạt động.
- Lỗi scene không được làm Tra cứu, Lịch sử hoặc Clone ngay ngừng hoạt động.

## 10. Motion với Anime.js

Anime.js phụ trách DOM, không chạy render loop Three.js.

- Hover/focus nhỏ: 120–180ms.
- Mở drawer và đổi panel: 220–280ms.
- Chuyển màn: 260–360ms.
- Camera focus trong scene: 600–900ms, do Three.js/R3F điều khiển.
- Stagger chỉ áp dụng cho tối đa 12–14 phần tử đầu.

Mỗi animation thuộc scope của component, có cleanup khi unmount và phản ứng với reduced motion. Không animate width/top/left trên bảng lớn; ưu tiên transform và opacity.

## 11. Component boundaries

### 11.1 App-level

- `App`: boot và error boundary cấp cao nhất.
- `AppShell`: navigation, command bar, theme và density.
- `AppStateProvider`: meta, status, facets, current view và refresh orchestration.
- `ToastRegion`: thông báo toàn cục có aria live.

### 11.2 Overview

- `OverviewPage`: ghép scene, KPI và activity.
- `WarehouseCanvas`: canvas boundary, WebGL detection và scene lifecycle.
- `WarehouseScene`: lights, camera, fog, grid và zones.
- `BrandZone`: group instanced theo hãng.
- `SeriesRackGroup`: cụm kệ theo series.
- `WarehouseHud`: legend, selection summary và CTA.
- `OverviewKpis`: số liệu tổng hợp.
- `RecentActivity`: thay đổi gần nhất.
- `WarehouseFallback2D`: fallback DOM/CSS.

### 11.3 Search

- `SearchPage`: orchestration tìm kiếm.
- `SearchInput`: query và shortcut `/`.
- `FilterBar`: facets, presence, missing field và reset.
- `ProductTable`: render kết quả, sticky Model và keyboard cursor.
- `LoadMore`: phân trang 100 dòng.
- `ProductDrawer`: detail, tabs, resizer và empty-field setting.

### 11.4 History

- `HistoryPage`: load và lựa chọn run.
- `RunTimeline`: danh sách lần clone.
- `RunSummary`: trạng thái, totals và notices.
- `RunChangesTable`: old/new values.
- `SchemaWarnings`: warnings và schema drift.

Mỗi component chỉ nhận typed props hoặc dùng hook feature tương ứng; component scene không gọi API trực tiếp.

## 12. API và dữ liệu

### 12.1 Endpoint hiện có

Giữ nguyên tên, payload và response của:

- `meta`
- `status`
- `search`
- `facets`
- `product`
- `runs`
- `run_detail`
- `clone_now`
- `set_source`

### 12.2 Endpoint mới `overview`

`POST /api/overview` nhận object rỗng và trả dữ liệu tổng hợp chỉ đọc:

```json
{
  "brands": [
    {
      "brand": "Tengen",
      "total": 1270,
      "present": 1270,
      "gone": 0,
      "series": [
        { "series": "Series name", "total": 120, "present": 120, "gone": 0 }
      ]
    }
  ],
  "latest_run": {
    "run_id": 4,
    "status": "OK",
    "started_at": "2026-08-27T14:01:53",
    "rows_new": 7,
    "rows_changed": 4,
    "rows_gone": 0,
    "rows_returned": 0,
    "cells_changed": 326
  },
  "recent_changes": [
    {
      "model": "MODEL-001",
      "brand": "Tengen",
      "series": "Series name",
      "change_type": "CELL_UPDATE",
      "column_label": "Tên sản phẩm",
      "old_value": "Giá trị cũ",
      "new_value": "Giá trị mới",
      "started_at": "2026-08-27T14:01:53"
    }
  ]
}
```

Quy tắc:

- Tổng được tính trực tiếp bằng SQL aggregation, không tải toàn bộ product rows.
- `recent_changes` lấy tối đa 12 thay đổi gần nhất từ run mới nhất.
- Không trả nội dung nhạy cảm ngoài dữ liệu đã có trong các endpoint hiện tại.
- Không ghi database.
- Response phải ổn định khi chưa có run hoặc database rỗng: mảng rỗng, `latest_run: null`.

### 12.3 Luồng boot

Frontend tải song song:

- `meta`
- `status`
- `facets`
- `overview`

`runs` chỉ tải khi vào Lịch sử. `search` tải khi vào Tra cứu hoặc khi người dùng dùng tìm kiếm nhanh.

### 12.4 Clone refresh

Sau `clone_now`:

1. Khóa nút và hiển thị Đang clone.
2. Hiển thị toast/notice theo status.
3. Refresh `status`, `facets` và `overview` song song.
4. Nếu Tra cứu đã được mở, reload search hiện tại.
5. Nếu Lịch sử đang mở, reload runs và run detail đang chọn.
6. Mở Lịch sử khi status là NEEDS_REVIEW hoặc FAILED như hành vi hiện tại.

## 13. State và persistence

State toàn cục chỉ gồm:

- Current view.
- Theme.
- Density.
- Meta/status/facets/overview cache.
- Trạng thái clone.

State riêng của feature:

- Search query, filters, offset, selected row và open SKU.
- Selected run.
- Selected brand/series trong scene.

Giữ các khóa localStorage dưới namespace `pp.*`:

- `pp.theme`
- `pp.density`
- `pp.panelW`
- `pp.hideEmpty`

Không lưu search result hoặc dữ liệu sản phẩm vào localStorage.

## 14. Responsive

- `>= 1100px`: nav rail đầy đủ, scene + KPI rail, drawer đẩy bảng.
- `768–1099px`: nav rail thu gọn, scene chiếm toàn chiều rộng, KPI chuyển thành dải ngang, drawer phủ.
- `< 768px`: scene dùng camera đơn giản, giảm geometry động, KPI xếp dọc; bảng vẫn cuộn ngang và Model sticky.
- Nếu viewport quá nhỏ cho scene hữu ích, ưu tiên fallback 2D thay vì thu nhỏ chữ.

## 15. Accessibility

- Mọi chức năng scene có đường dùng tương đương qua legend/HUD DOM.
- Canvas có accessible label; không đặt text quan trọng chỉ trong canvas.
- Focus order theo nav → command bar → content → drawer.
- Focus visible rõ ở cả hai theme.
- Trạng thái không chỉ dùng màu; luôn có icon, nhãn hoặc hình dạng.
- Toast dùng `role=status` hoặc `role=alert` đúng mức độ.
- Giữ shortcut `/`, `ArrowUp`, `ArrowDown`, `Escape` và shortcut mật độ hiện tại.
- Theme, text, input và status phải đạt WCAG AA.

## 16. Error handling

- API client chuẩn hóa lỗi JSON, lỗi HTTP và phản hồi không đọc được.
- Mỗi page có loading, empty và error state riêng.
- App-level error boundary không bao trọn Python API; lỗi page không được làm app shell biến mất.
- `WarehouseCanvas` có error boundary riêng và tự chuyển fallback 2D.
- Clone failure giữ nút hoạt động lại sau khi kết thúc và điều hướng đến Lịch sử.
- Không nuốt lỗi silent; thông tin kỹ thuật chi tiết chỉ hiện trong notice phù hợp, không nhồi vào toast.

## 17. Testing

### 17.1 Python

Giữ và chạy toàn bộ test hiện có. Bổ sung:

- Route `overview` được định tuyến đúng.
- Aggregation hãng/series/presence đúng.
- Empty database và chưa có run trả response ổn định.
- Endpoint chỉ đọc và không thay đổi database.
- Static server phục vụ Vite build và asset module đúng MIME type.

### 17.2 React

Vitest + React Testing Library kiểm tra:

- Boot và loading/error states.
- Điều hướng ba màn.
- Theme Dark/Light và localStorage.
- Density và panel width persistence.
- Tìm kiếm debounce, filters, reset và load more.
- Keyboard navigation và đóng drawer.
- Ẩn ô trống.
- Lịch sử run và detail.
- Clone statuses và refresh orchestration.
- WebGL failure chuyển sang 2D fallback.
- Anime.js scope cleanup khi unmount.

Scene geometry không cần pixel-perfect unit test. Kiểm tra component logic, mapping dữ liệu và fallback; chất lượng hình ảnh được xác nhận bằng browser screenshot ở các viewport chuẩn.

### 17.3 Browser verification

Kiểm tra ít nhất:

- Desktop 1440×900, dark và light.
- Desktop 1280×800, dark và light.
- Tablet 1024×768.
- Mobile 390×844 hoặc fallback 2D.
- Reduced motion.
- WebGL disabled.
- Dữ liệu trống.
- Run NEEDS_REVIEW và FAILED.

## 18. Migration và rollback

1. Chụp baseline và chạy test bản hiện tại.
2. Chuyển frontend cũ sang `web-legacy` theo thao tác có thể hoàn tác.
3. Tạo source React trong `frontend`.
4. Build React vào `web`.
5. Giữ Python server và entry point hiện tại.
6. Thêm endpoint `overview` và tests.
7. Xác nhận parity Tra cứu/Lịch sử trước khi bật Tổng quan làm màn mặc định.
8. Chỉ bỏ fallback legacy sau khi mọi test và browser verification đạt.

Rollback trong giai đoạn chuyển đổi là đổi `WEB_DIR` trở lại `web-legacy`; không cần đổi database.

## 19. Tiêu chí hoàn thành

Bản nâng cấp được coi là hoàn thành khi:

- App vẫn mở bằng double-click và chạy hoàn toàn offline.
- Tổng quan hiển thị digital warehouse đúng hãng, series và số liệu run.
- Dark Spatial Lab và Light Technical Daylight khớp định hướng mockup.
- Đổi theme cập nhật đồng thời DOM và scene, được lưu qua lần mở sau.
- Tra cứu và Lịch sử đạt parity chức năng với bản hiện tại.
- Scene dừng khi rời Tổng quan và có fallback 2D khi WebGL lỗi.
- Reduced motion hoạt động.
- Không có CDN hoặc request ra internet.
- Toàn bộ test Python và React pass.
- Browser verification không có overflow, chữ quá nhỏ hoặc mất focus ở các viewport đã nêu.
- Bảng tra cứu vẫn phản hồi nhanh khi scene đã từng được mở.

## 20. Tài liệu kỹ thuật tham chiếu (cũ)

- React: <https://react.dev/reference/react>
- Three.js WebGLRenderer: <https://threejs.org/docs/pages/WebGLRenderer.html>
- React Three Fiber: <https://r3f.docs.pmnd.rs/>
- Anime.js Scope: <https://animejs.com/documentation/scope/>
- Anime.js module imports: <https://animejs.com/documentation/getting-started/module-imports/>

---

## 21. Sửa đổi phạm vi — Sắp xếp và Bộ chọn cột

**Ngày:** 2026-08-27 · **Trạng thái:** đã duyệt

### 21.1 Lý do

Bản thiết kế gốc để sắp xếp và chọn cột ra ngoài phạm vi, nhưng tài liệu nền
(`2026-08-27-clone-master-data-design.md`, mục 13) xếp chúng là hạng mục **số 1
và số 2** đáng làm trước, còn màn Tổng quan chỉ đứng thứ 4.

Làm bây giờ rẻ hơn làm sau: `ProductTable` và `FilterBar` dù sao cũng đang được
viết lại từ đầu. Hoãn lại nghĩa là viết lại cùng một component hai lần.

### 21.2 Sắp xếp theo cột

Sắp xếp chạy ở **server** bằng SQL. Bảng có 1.598 dòng nhưng chỉ tải 100 dòng
mỗi lần; sắp xếp phía client sẽ chỉ sắp xếp trong trang hiện tại, tức là sai.

- Bấm tiêu đề cột xoay ba trạng thái: tăng → giảm → bỏ sắp xếp (về `model`).
- Chỉ báo hướng nằm trong tiêu đề, kèm nhãn cho screen reader.
- Sắp xếp giữ nguyên khi đổi filter và khi Tải thêm.
- Khoá sắp xếp lưu ở `pp.sort`.

**Ô trống luôn xuống cuối, ở cả hai hướng.** Khoảng hai phần ba trong 55 cột là
trống ở mỗi SKU. Nếu theo mặc định SQL, sắp xếp `fob_usd` tăng dần sẽ đổ đầy
trang đầu bằng dòng trống — đúng về mặt SQL nhưng vô dụng khi dùng. Thực hiện
bằng khoá sắp xếp phụ đứng trước:

```sql
ORDER BY (col IS NULL OR col = '') ASC, col <chiều>, p.model COLLATE NOCASE
```

Cột `text` dùng `COLLATE NOCASE`; cột `num`/`int` sắp xếp theo giá trị số.
`p.model` là khoá phá hoà cố định để phân trang ổn định — thiếu nó, hai dòng
cùng giá trị có thể đổi chỗ giữa các lần Tải thêm và sinh ra dòng lặp.

**Chống SQL injection:** khoá sắp xếp phải nằm trong `columns.CORE_BY_KEY`,
chiều chỉ nhận `asc`/`desc`. Giá trị lạ rơi về mặc định, không nội suy vào SQL.

### 21.3 Bộ chọn cột hiển thị

- Chọn tự do trong **47 cột lõi**; cột `extra` không được đưa vào (nằm trong
  JSON nên không sắp xếp và không lọc đáng tin được).
- **Tám preset** dùng lại đúng `columns.GROUPS` đã có: Định danh, Mô tả, Đóng
  gói, Tài liệu, Giá nhập, Giá bán, Phân quyền — Tủ Bảng, Phân quyền — Đại Lý.
  Preset luôn kèm `model` để bảng không mất cột định danh.
- Cột `model` không bỏ chọn được; nó là cột sticky và là danh tính của dòng.
- Đổi thứ tự cột bằng kéo thả trong danh sách đã chọn.
- Ô tìm kiếm lọc theo nhãn khi cần tìm nhanh trong 47 cột.
- Lưu ở `pp.tableCols`; nút Đặt lại đưa về `DEFAULT_TABLE_KEYS`.

**Nhãn trùng:** 16 cột phân quyền dùng lặp đúng bốn nhãn (`TBP`, `BUH`, `GDKD`,
`TGD`, và bốn bản `%`). Trong bộ chọn và tiêu đề bảng phải hiện nhãn đầy đủ có
tiền tố nhóm — `Tủ Bảng · TBP` so với `Đại Lý · TBP` — nếu không người dùng
không phân biệt được tám cột giống hệt nhau.

### 21.4 Thay đổi API

`search` nhận thêm:

| Tham số | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `order` | string | `model` | khoá cột lõi, hoặc `relevance`/`recent` |
| `direction` | string | `asc` | `asc` hoặc `desc` |

`meta` trả thêm `presets` (nhãn + danh sách khoá) và `full_label` cho mỗi cột.

Không thay đổi schema SQLite. Không thêm endpoint mới ngoài `overview`.

### 21.5 Bổ sung tiêu chí hoàn thành

- Sắp xếp được mọi cột lõi ở cả hai chiều, ô trống luôn ở cuối.
- Sắp xếp giữ đúng khi Tải thêm, không sinh dòng lặp hoặc dòng bị bỏ sót.
- Khoá sắp xếp lạ không chạm được vào SQL.
- Chọn cột, đổi thứ tự và preset hoạt động, được nhớ qua lần mở sau.
- Nhãn cột phân quyền phân biệt được giữa hai kênh.
