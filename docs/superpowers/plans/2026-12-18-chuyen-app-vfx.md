# Hiệu ứng chuyển app Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Khi chuyển giữa Product Planner, FlowDeck và AutoZalo (và khi khởi động exe, tải lại trang) có cảnh out/in theo mẫu duyệt, tổng ≤ 3 s.

**Architecture:** Một module TypeScript thuần dùng chung (`frontend-chung/chuyen-app/`, không phụ thuộc React) gồm: phần tính nhịp, đo/lưu skeleton, bản ghi nối qua `sessionStorage`, hiệu ứng chữ, icon nét, lớp phủ DOM, cảnh out, cảnh in. App cũ chạy cảnh out rồi `location.assign`; một đoạn script nhúng đầu `<body>` của app mới (plugin Vite dựng từ cùng mã) vẽ ngay khung nối trước khi bundle tải; bundle nhận lớp phủ đó và chạy cảnh in khi app gọi `sanSang()`.

**Tech Stack:** TypeScript 5.9, Vite 7, Vitest 3 + jsdom 27, Web Animations API, React 18 (FlowDeck) / 19 (Product Planner, AutoZalo), Rust (chỉ test quét nguồn; server chỉ đổi ở Task 13 nếu cần).

**Spec:** `docs/superpowers/specs/2026-12-18-chuyen-app-vfx-design.md` (mẫu duyệt: artifact "Mẫu chuyển app", bản 4).

## Global Constraints

- Tổng ≤ **3.000 ms** tính từ `t0`; cảnh out **1.300 ms**; cảnh in **1.550 ms** danh định; `R < 620` thì bỏ cảnh in; `620 ≤ R < 1.550` thì mọi mốc nhân `k = R / 1.550`.
- Icon ở giữa to **5,2 lần** icon góc; khung icon skeleton **hình tròn**, lề **−16%** (đường kính 1,32 × cỡ icon), màu khối trong.
- Tối đa **20 khối** skeleton; thứ tự vai trò: 0 thanh trên, 1 vùng trái, 2 vùng giữa, 3 vùng phải, 4 vùng dưới, 5 khối tiêu đề, rồi khối trong.
- Bản ghi nối: đọc xong xoá; quá **5.000 ms** hoặc hỏng thì bỏ qua. Chốt chặn: lớp hiệu ứng tự gỡ ở `t0 + 3.500 ms`.
- Chờ dữ liệu: khối và khung tròn nhấp nháy độ mờ 1 → 0,62 → 1, chu kỳ **900 ms**. Khối hiện lệch **12 ms**/khối (out, mỗi khối 500 ms); khối tan lệch **10 ms**/khối (in, mỗi khối 450 ms).
- Nét icon: thu/vẽ tới `độ dài + 3`, `stroke-dasharray = "L L+6"`, tổng lệch **35%** thời gian pha; thu nét: nét sau thu trước; vẽ nét: nét đầu vẽ trước.
- Thanh/cột: mọc từ 0, gốc trái/đáy, lệch tổng ≤ **100 ms**, mỗi thanh **80%** thời gian pha. Mã model: bảng ký tự `ABCDEFGHJKLMNPQRSTUVWXYZ0123456789`; out đảo 0–600 ms.
- Icon Product Planner: SVG nét màu **`#E48AA9`**, `stroke-width="1.6"` trên khung 24.
- Không chạy khi: cửa sổ `(max-width: 700px)`, `prefers-reduced-motion: reduce`, trang ẩn, không có `Element.prototype.animate` (khi đó chuyển trang ngay như hiện nay).
- Không bao giờ đụng `input`, `textarea`, `[contenteditable]`. Không thêm thư viện mới; không đổi API, DB.
- Xong hiệu ứng, chữ trên màn **đúng y chữ app vẽ**; React đổi chữ giữa chừng thì giữ chữ của React.
- Luật project: không xoá file, chuyển vào `to_delete/` gần nhất (kể cả file `.lock` git để lại sau commit trong môi trường không cho xoá).
- Tên hàm, biến, file theo kiểu project: tiếng Việt không dấu.
- Mã trong `frontend-chung/chuyen-app/` (trừ test) **không import gói npm nào**, kể cả kiểu từ `vite`/`esbuild`: ba app type-check các file này từ thư mục của chúng, nơi không có `frontend-chung/node_modules`. `vite-plugin.ts` lấy esbuild bằng `createRequire(path.join(process.cwd(), 'package.json'))('esbuild')` (esbuild của app đang build, có sẵn qua vite), kiểu viết tay tối thiểu, chỉ dùng `node:` builtin, không dùng kiểu DOM.
- Mã dùng chung phải qua cờ chặt nhất của ba app: `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (import kiểu dùng `import type`).
- Không khai báo `declare global` cho `window.__ppSettings`/`window.__ppVfx` (Product Planner đã có khai báo riêng): đọc qua ép kiểu cục bộ.

## Review Focus

- Bấm chọn app lần thứ hai khi cảnh out đang chạy: chỉ một lần chuyển, không ghi bản ghi nối hai lần (test ở Task 7).
- F5 ngay sau khi vừa chuyển app: bản ghi đã bị xoá khi đọc, lần tải lại là cảnh in kiểu khởi động, không phải "chuyển từ app kia" (test ở Task 6).
- `localStorage` hỏng JSON hoặc đầy (`setItem` ném lỗi): dùng skeleton mặc định, không ném lỗi, không chặn chuyển app (test ở Task 3).
- App đến lỗi tải dữ liệu hoặc không bao giờ gọi `sanSang()`: lúc `R` còn 620 thì gỡ lớp hiệu ứng, màn lỗi/đang tải của app hiện ra, không treo (test ở Task 8).
- Phần tử đánh dấu số nhưng chữ là `—`, hoặc có phần tử con (`<b>1.234<small>₫</small></b>`): bỏ qua, không làm hỏng chữ (test ở Task 4).

---

### Task 1: Dự án `frontend-chung` và nhịp

**Files:**
- Create: `frontend-chung/package.json`, `frontend-chung/package-lock.json` (sinh bằng `npm install`), `frontend-chung/tsconfig.json`, `frontend-chung/vitest.config.ts`, `frontend-chung/.gitignore` (`node_modules/`)
- Create: `frontend-chung/chuyen-app/kieu.ts`, `frontend-chung/chuyen-app/nhip.ts`
- Test: `frontend-chung/chuyen-app/test/nhip.test.ts`

**Interfaces:**
- Produces (`kieu.ts`):
  - `type AppId = 'planner' | 'flowdeck' | 'autozalo'`
  - `interface Khoi { x: number; y: number; w: number; h: number; r: number; trong: boolean; o: number }` — x, y, w, h theo % cửa sổ; r px (999 = tròn); o 0 hoặc 1
  - `interface Mau { nen: string; khoi: string; khoiTrong: string }`
  - `interface BanLuu { khoi: Khoi[]; mau: Mau }`
  - `interface BanGhiNoi { tu: AppId; den: AppId; t0: number; khoi: Khoi[]; mau: Mau }` — t0 là `Date.now()`
  - `interface TrangThaiCho { app: AppId; t0: number; nguon: 'noi' | 'khoi-dong' }` — đặt ở `window.__ppVfx`
- Produces (`nhip.ts`):
  - `OUT = 1300`, `IN = 1550`, `CAP = 3000`, `NGUONG_BO = 620`, `TO = 5.2`, `SO_KHOI = 20`, `HAN_NOI = 5000`, `CHOT_CHAN = 3500`, `YEN_DOM = 150`, `CHU_KY_CHO = 900`
  - `MOC_OUT = { noiDung: [0, 800], khoiHien: { lech: 12, dai: 500 }, ma: [0, 600], iconBay: [200, 1000], thuNet: [750, 1100], khungTron: [750, 1050], bienDang: [800, 1300] }`
  - `MOC_IN = { veNet: [0, 550], khungMo: [250, 550], iconVe: [450, 1050], khoiTan: { tu: 350, lech: 10, dai: 450 }, noiDungHien: [350, 1000], chu: [550, 1550] }`
  - `EASE = { noiDungRa: 'cubic-bezier(.4,0,.2,1)', khoiHien: 'ease-out', iconRa: 'cubic-bezier(.3,0,.2,1)', net: 'cubic-bezier(.45,0,.25,1)', bienDang: 'cubic-bezier(.65,0,.35,1)', iconVe: 'cubic-bezier(.5,0,.2,1)', khoiTan: 'ease-out', noiDungHien: 'cubic-bezier(.2,.7,.2,1)', thanh: 'cubic-bezier(.2,.8,.2,1)' }`
  - `conLai(t0: number, bayGio: number): number` — `CAP − (bayGio − t0)`
  - `cheDoIn(R: number): { loai: 'du' | 'rut' | 'bo'; k: number }`

- [ ] **Step 1: Tạo khung dự án**

`package.json`: `{"name":"frontend-chung","private":true,"type":"module","scripts":{"test":"vitest run"},"devDependencies":{"@types/node":"^26.4.0","jsdom":"^27.0.0","typescript":"^5.9.0","vite":"^7.1.0","vitest":"^3.2.0"}}`. `vitest.config.ts`: `environment: 'jsdom'`, `include: ['chuyen-app/test/**/*.test.ts']`. `tsconfig.json`: `target ES2022`, `lib ["ES2022","DOM","DOM.Iterable"]`, `module ESNext`, `moduleResolution bundler`, `noEmit`, `skipLibCheck`, các cờ chặt ở Global Constraints, `types ["node","vitest/globals"]`, `include ["chuyen-app"]`. Chạy `cd frontend-chung && npm install`.

- [ ] **Step 2: Viết test hỏng**

```ts
import {test,expect} from 'vitest';
import {conLai,cheDoIn,OUT,IN,CAP,TO,MOC_OUT,MOC_IN} from '../nhip';
test('con_lai_tinh_tu_t0',()=>{expect(conLai(1000,2300)).toBe(1700)});
test('du_nhip_khi_con_tu_1550',()=>{expect(cheDoIn(1550)).toEqual({loai:'du',k:1});expect(cheDoIn(2600)).toEqual({loai:'du',k:1})});
test('rut_ngan_theo_ty_le',()=>{expect(cheDoIn(775)).toEqual({loai:'rut',k:.5});expect(cheDoIn(620).loai).toBe('rut')});
test('duoi_620_bo_canh_in',()=>{expect(cheDoIn(619)).toEqual({loai:'bo',k:0})});
test('tong_danh_dinh_3000_khi_tai_150',()=>{expect(OUT+150+IN).toBe(CAP)});
test('moc_khop_spec',()=>{expect(MOC_OUT.iconBay).toEqual([200,1000]);expect(MOC_OUT.bienDang).toEqual([800,1300]);expect(MOC_IN.chu).toEqual([550,1550]);expect(TO).toBe(5.2)});
```

- [ ] **Step 3: Chạy test, thấy hỏng**

Run: `cd frontend-chung && npm test` — Expected: FAIL, không tìm thấy `../nhip`.

- [ ] **Step 4: Viết `kieu.ts`, `nhip.ts` theo Interfaces**

- [ ] **Step 5: Chạy test, thấy qua**

Run: `cd frontend-chung && npm test` — Expected: 6 passed.

- [ ] **Step 6: Commit**

```bash
git add frontend-chung
git commit -m "feat(chuyen-app): dự án dùng chung, nhịp cảnh out/in"
```

---

### Task 2: Điều kiện chạy và bản ghi nối

**Files:**
- Create: `frontend-chung/chuyen-app/dieuKien.ts`, `frontend-chung/chuyen-app/noi.ts`
- Test: `frontend-chung/chuyen-app/test/dieuKien.test.ts`, `frontend-chung/chuyen-app/test/noi.test.ts`

**Interfaces:**
- Consumes: `BanGhiNoi`, `HAN_NOI` (Task 1)
- Produces:
  - `NARROW = '(max-width: 700px)'`, `GIAM = '(prefers-reduced-motion: reduce)'`
  - `lyDoKhongChay(w: Window = window): 'khong-animate' | 'hep' | 'giam-chuyen-dong' | 'an' | 'vfxAn' | null` — theo thứ tự: thiếu `w.Element.prototype.animate`; `matchMedia(NARROW)` khớp; `matchMedia(GIAM)` khớp; `w.document.visibilityState === 'hidden'`; `__ppSettings['__vfxAn'] === true`
  - `duocChay(w: Window = window): boolean` — `lyDoKhongChay(w) === null`
  - `KHOA_NOI = 'pp.chuyenApp.noi'`
  - `ghiNoi(b: BanGhiNoi): void` (lỗi storage thì bỏ qua)
  - `docNoi(bayGio: number): BanGhiNoi | null` — luôn xoá khoá; null khi thiếu, JSON hỏng, thiếu trường, `bayGio − t0 > HAN_NOI`

- [ ] **Step 1: Viết test hỏng**

`dieuKien.test.ts` — mỗi test đặt `Element.prototype.animate = vi.fn()` (trừ test đầu) và `window.matchMedia` giả:
- `khong_co_web_animations_thi_khong_chay`: xoá `animate` → `lyDoKhongChay()` là `'khong-animate'`, `duocChay()` false
- `cua_so_hep_700_thi_khong_chay`: matchMedia khớp `'(max-width: 700px)'` → `'hep'`
- `giam_chuyen_dong_thi_khong_chay`: khớp `'(prefers-reduced-motion: reduce)'` → `'giam-chuyen-dong'`
- `trang_an_thi_khong_chay`: `Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true})` → `'an'`
- `co_vfxAn_thi_khong_chay`: `__ppSettings = {__vfxAn: true}` → `'vfxAn'`
- `binh_thuong_thi_chay`: → `null`, `duocChay()` true

`noi.test.ts`:
```ts
const b={tu:'planner',den:'flowdeck',t0:1000,khoi:[],mau:{nen:'#000',khoi:'#111',khoiTrong:'#222'}} as const;
test('ghi_roi_doc_la_xoa',()=>{ghiNoi(b);expect(docNoi(1500)).toEqual(b);expect(sessionStorage.getItem(KHOA_NOI)).toBeNull()});
test('doc_lan_hai_tra_null',()=>{ghiNoi(b);docNoi(1500);expect(docNoi(1600)).toBeNull()});
test('qua_5000_ms_bo_qua',()=>{ghiNoi(b);expect(docNoi(6001)).toBeNull()});
test('json_hong_tra_null_khong_nem',()=>{sessionStorage.setItem(KHOA_NOI,'{');expect(docNoi(1500)).toBeNull()});
test('setItem_nem_loi_thi_bo_qua',()=>{vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('day')});expect(()=>ghiNoi(b)).not.toThrow()});
```

- [ ] **Step 2: Chạy test, thấy hỏng** — Run: `cd frontend-chung && npm test` — Expected: FAIL (thiếu module).
- [ ] **Step 3: Viết `dieuKien.ts`, `noi.ts` theo Interfaces**
- [ ] **Step 4: Chạy test, thấy qua** — Expected: mọi test Task 1–2 passed.
- [ ] **Step 5: Commit** — `git add frontend-chung/chuyen-app && git commit -m "feat(chuyen-app): điều kiện chạy, bản ghi nối"`

---

### Task 3: Skeleton: đo, chuẩn hoá, mặc định, lưu

**Files:**
- Create: `frontend-chung/chuyen-app/skeleton.ts`
- Test: `frontend-chung/chuyen-app/test/skeleton.test.ts`

**Interfaces:**
- Consumes: `Khoi`, `Mau`, `BanLuu`, `AppId`, `SO_KHOI` (Task 1)
- Produces:
  - `chuanHoa(ds: Khoi[]): Khoi[]` — cắt/đệm đúng 20; khối đệm `{x: cx, y: cy, w: 0, h: 0, r: 8, trong: true, o: 0}` với (cx, cy) là tâm khối 2 (thiếu khối 2 thì tâm cửa sổ 50, 50)
  - `doSkeleton(goc: ParentNode, vw: number, vh: number): Khoi[]` — đã chuẩn hoá
  - `macDinh(app: AppId): Khoi[]` — đã chuẩn hoá, giá trị lấy từ mẫu duyệt (mảng `SK` trong trang mẫu: planner 14 khối, flowdeck 17, autozalo 16)
  - `docMau(el: Element): Mau` — đọc `--vfx-nen`, `--vfx-khoi`, `--vfx-khoi-trong`; thiếu thì theo `data-theme` dark/light: tối `{nen:'#14161a', khoi:'#262b33', khoiTrong:'#333a44'}`, sáng `{nen:'#eceef2', khoi:'#dfe3e8', khoiTrong:'#cbd1d9'}`
  - `KHOA_SKELETON = 'pp.chuyenApp.skeleton.'`; `luuSkeleton(app: AppId, b: BanLuu): void`; `docSkeleton(app: AppId): BanLuu | null`

Luật đo (`doSkeleton`):
- Khối ngoài: `[data-vfx-khoi="0"]` … `"5"` → đặt đúng chỉ số vai trò; thiếu vai trò nào thì khối đệm ở chỗ đó.
- Khối trong (từ chỉ số 6, tối đa 14), theo thứ tự DOM: `[data-vfx-khoi="trong"]` và n con trực tiếp đầu tiên đang thấy của `[data-vfx-khoi-con="n"]` (bỏ con `aria-hidden="true"`).
- Chỉ lấy phần tử đang thấy: rect có `w > 0`, `h > 0`, giao với `0..vw × 0..vh`.
- `r`: `parseFloat(getComputedStyle(el).borderTopLeftRadius)`; nếu ≥ `min(w,h)/2` (px) hoặc có `data-vfx-tron` thì 999.

- [ ] **Step 1: Viết test hỏng**

Dựng DOM giả, `getBoundingClientRect` giả bằng `vi.spyOn(el,'getBoundingClientRect')`:
- `chuan_hoa_dem_den_20_o_tam_khoi_2`: vào 3 khối (khối 2 = `{x:20,y:10,w:60,h:80}`) → độ dài 20; `[3]` là `{x:50,y:50,w:0,h:0,o:0}`
- `do_theo_vai_tro`: thanh trên rect `{0,0,1280,64}` trong cửa sổ 1280×800 → `[0]` `{x:0,y:0,w:100,h:8}`; thiếu vai trò 1 → `[1].o === 0`
- `khoi_con_lay_n_con_dau_dang_thay`: `data-vfx-khoi-con="3"` có 5 con (con 2 rect rỗng) → lấy con 1, 3, 4 làm khối 6, 7, 8
- `bo_phan_tu_ngoai_khung_nhin`: rect `{left:1300,...}` → không thành khối
- `bo_tron_999`: style `border-radius:50%` trên khối vuông 100×100 → `r === 999`
- `mac_dinh_ba_app`: `macDinh('planner')[2]` là `{x:21,y:11,w:58,h:74}`; `macDinh('autozalo')[8].r === 999`; mỗi app độ dài 20
- `luu_doc_hai_chieu`; `json_hong_tra_null`; `setItem_nem_loi_khong_nem`
- `doc_mau_tu_bien_css`: `document.documentElement.style.setProperty('--vfx-nen','#101010')` → `docMau(document.documentElement).nen === '#101010'`

- [ ] **Step 2: Chạy test, thấy hỏng** — Run: `cd frontend-chung && npm test` — Expected: FAIL.
- [ ] **Step 3: Viết `skeleton.ts` theo Interfaces và luật đo**
- [ ] **Step 4: Chạy test, thấy qua**
- [ ] **Step 5: Commit** — `git commit -m "feat(chuyen-app): skeleton đo từ giao diện, mặc định, lưu"` (add `frontend-chung/chuyen-app`)

---

### Task 4: Chữ (số, ngày giờ, mã) và thanh

**Files:**
- Create: `frontend-chung/chuyen-app/chu.ts`, `frontend-chung/chuyen-app/thanh.ts`
- Test: `frontend-chung/chuyen-app/test/chu.test.ts`, `frontend-chung/chuyen-app/test/thanh.test.ts`

**Interfaces:**
- Consumes: `EASE`, `MOC_OUT` (Task 1)
- Produces (`chu.ts`):
  - `BANG_MA = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'`
  - `tachSo(s: string): { truoc: string; so: number; thapPhan: number; sau: string } | null` — số vi-VN (chấm nghìn, phẩy thập phân); tiền tố/hậu tố là phần không phải chữ số hai đầu; không có chữ số thì null
  - `viSo(v: number, thapPhan: number): string`
  - `soTai(s: string, e: number): string`, `ngayTai(s: string, e: number): string`
  - `maVaoTai(s: string, e: number, r: () => number): string`, `maRaTai(s: string, e: number, r: () => number): string`
  - `hienDuoc(el: Element, vw: number, vh: number): boolean`
  - `chayChu(goc: ParentNode, huong: 'vao' | 'ra', batDau: number, thoiGian: number, opt?: { bayGio?: () => number; khung?: (f: FrameRequestCallback) => number; r?: () => number }): { huy(): void }`
- Produces (`thanh.ts`): `chayThanh(goc: ParentNode, tre: number, thoiGian: number, vw: number, vh: number): Animation[]`

Luật `chayChu`:
- Chọn `[data-vfx="so"|"ngay"|"ma"]` đang thấy (`hienDuoc`), không nằm trong `[data-vfx-tinh]`, không phải/không nằm trong `input`, `textarea`, `[contenteditable]`, và có **đúng một** nút con là nút chữ. `huong === 'ra'` chỉ lấy `ma`.
- Easing ease-out cubic `e = 1 − (1 − p)³`. Trước `batDau` (hướng vào) phần tử hiện trạng thái `e = 0`.
- Mỗi khung hình: nếu `nodeValue` khác giá trị vừa ghi thì dừng phần tử đó, giữ nguyên chữ hiện có. Hết thời gian: hướng vào ghi lại chữ gốc; hướng ra để nguyên chữ đã đảo.
- `so` với `tachSo` null (ví dụ `—`) thì bỏ qua.

Luật `chayThanh`: `[data-vfx-thanh="x"|"y"]` đang thấy, ngoài `[data-vfx-tinh]`; đặt `transformOrigin` `0 50%` (x) / `50% 100%` (y); `animate([{transform:'scaleX(0)'|'scaleY(0)'},{transform:'none'}], {delay: tre + i × lech, duration: 0.8 × thoiGian, easing: EASE.thanh, fill: 'backwards'})`, `lech = min(100, 0.2 × thoiGian) / (n − 1)`.

- [ ] **Step 1: Viết test hỏng**

```ts
test('tach_so_vi',()=>{expect(tachSo('18.452.300.000')).toEqual({truoc:'',so:18452300000,thapPhan:0,sau:''});expect(tachSo('12,4')).toMatchObject({so:12.4,thapPhan:1});expect(tachSo('45%')).toMatchObject({so:45,sau:'%'});expect(tachSo('−3 ₫')).toMatchObject({truoc:'−',so:3,sau:' ₫'});expect(tachSo('—')).toBeNull()});
test('so_tai',()=>{expect(soTai('18.452.300.000',0)).toBe('0');expect(soTai('18.452.300.000',1)).toBe('18.452.300.000');expect(soTai('12,4',.5)).toBe('6,2');expect(soTai('45%',1)).toBe('45%')});
test('ngay_tai',()=>{expect(ngayTai('17/12/2026 08:31',0)).toBe('00/00/0000 00:00');expect(ngayTai('17/12/2026 08:31',1)).toBe('17/12/2026 08:31');expect(ngayTai('3 phút trước',0)).toBe('0 phút trước')});
test('ma_vao_chot_trai_sang_phai',()=>{const r=()=>0;expect(maVaoTai('TGB1-63 3P 32A',0,r)).toBe('AAAA-AA AA AAA');expect(maVaoTai('TGB1-63 3P 32A',.25,r)).toBe('TGBA-AA AA AAA');expect(maVaoTai('TGB1-63 3P 32A',1,r)).toBe('TGB1-63 3P 32A')});
test('ma_ra_dao_phai_sang_trai',()=>{expect(maRaTai('TGB1-63 3P 32A',.25,()=>0)).toBe('TGB1-63 3P AAA')});
test('bang_ma_bo_I_O',()=>{expect(BANG_MA).toBe('ABCDEFGHJKLMNPQRSTUVWXYZ0123456789')});
```
`chayChu` với `khung`/`bayGio` giả (gọi tay từng khung hình), cửa sổ 1280×800, rect giả trong khung nhìn:
- `chay_so_tu_0_den_goc`: `<b data-vfx="so">1.000</b>`, `batDau 0`, `thoiGian 1000` → t=0 `'0'`; t=1000 `'1.000'`
- `react_doi_chu_giua_chung_thi_dung`: t=500 đặt `nodeValue='2.000'` → các khung sau và lúc kết thúc vẫn `'2.000'`
- `bo_qua_tinh_input_long_nhau_va_gach`: phần tử trong `[data-vfx-tinh]`, `<input data-vfx="so" value="5">`, `<b data-vfx="so">1.234<small>₫</small></b>`, `<b data-vfx="so">—</b>` → chữ không đổi ở mọi khung
- `huong_ra_chi_dao_ma`: số đứng yên, mã đổi
- `ngoai_khung_nhin_dung_yen`: rect `top: 900` → không đổi

`thanh.test.ts`: `Element.prototype.animate = vi.fn()`; 3 cột `y`, `tre 550`, `thoiGian 1000` → delay `[550, 600, 650]`, duration `800`, keyframe đầu `{transform:'scaleY(0)'}`, `style.transformOrigin === '50% 100%'`.

- [ ] **Step 2: Chạy test, thấy hỏng** — Expected: FAIL.
- [ ] **Step 3: Viết `chu.ts`, `thanh.ts` theo Interfaces và luật**
- [ ] **Step 4: Chạy test, thấy qua**
- [ ] **Step 5: Commit** — `git commit -m "feat(chuyen-app): số chạy, ngày giờ lăn, mã đảo ký tự, thanh mọc"`

---

### Task 5: Icon nét

**Files:**
- Create: `frontend-chung/chuyen-app/icon.ts`
- Test: `frontend-chung/chuyen-app/test/icon.test.ts`

**Interfaces:**
- Consumes: `AppId`, `EASE` (Task 1)
- Produces:
  - `ICON_SVG: Record<AppId, string>` — chuỗi `<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">…</svg>`. `flowdeck`, `autozalo`: chép đúng nét và màu từ `frontend/src/components/AppIcon.tsx` (`#6366F1`, `#0068FF`, nét 2). `planner`: thùng hàng vẽ lại khớp `frontend/public/logo.png` (bản phác trong trang mẫu là điểm xuất phát), `stroke="#E48AA9" stroke-width="1.6"`.
  - `thuNet(svg: SVGSVGElement, tre: number, thoiGian: number): Animation[]`
  - `veNet(svg: SVGSVGElement, tre: number, thoiGian: number): Animation[]`
  - `anNet(svg: SVGSVGElement): void`, `hienNet(svg: SVGSVGElement): void`

Nét là mọi `path`, `rect`, `line`, `circle`, `polyline` trong svg. Với độ dài `L = getTotalLength()`: `strokeDasharray = \`${L} ${L+6}\``; thu: offset `0 → L+3`; vẽ: `L+3 → 0`; `lech = 0.35 × thoiGian / (n − 1)`, mỗi nét `thoiGian − lech × (n − 1)`; easing `EASE.net`; `fill: 'both'`.

- [ ] **Step 1: Viết test hỏng**

- `ba_icon_la_svg_net`: mỗi chuỗi parse ra `svg` có ≥ 3 nét; `planner` có `stroke="#E48AA9"` và `stroke-width="1.6"`
- `thu_net_nguoc_thu_tu`: svg 3 path, `getTotalLength` giả trả 10, 20, 30; `thuNet(svg, 750, 350)` → path 3 delay `750`, path 1 delay `750 + 122.5`; duration `227.5`; keyframe path 1 `[{strokeDashoffset:0},{strokeDashoffset:13}]`; `strokeDasharray` path 1 `'10 16'`
- `ve_net_dung_thu_tu`: `veNet(svg, 0, 550)` → path 1 delay `0`, keyframe `[{strokeDashoffset:13},{strokeDashoffset:0}]`
- `an_hien_net`: `anNet` đặt `strokeDashoffset = '13'` (path 1); `hienNet` xoá `strokeDasharray`, `strokeDashoffset`

- [ ] **Step 2: Chạy test, thấy hỏng**
- [ ] **Step 3: Viết `icon.ts`**
- [ ] **Step 4: Chạy test, thấy qua**
- [ ] **Step 5: Commit** — `git commit -m "feat(chuyen-app): icon nét ba app, thu nét và vẽ nét"`

---

### Task 6: Lớp phủ, script trước khi tải, plugin Vite

**Files:**
- Create: `frontend-chung/chuyen-app/lopPhu.ts`, `frontend-chung/chuyen-app/truocKhiTai.ts`, `frontend-chung/chuyen-app/vite-plugin.ts`
- Test: `frontend-chung/chuyen-app/test/lopPhu.test.ts`, `frontend-chung/chuyen-app/test/truocKhiTai.test.ts`, `frontend-chung/chuyen-app/test/vite-plugin.test.ts`

**Interfaces:**
- Consumes: Task 1–5 (`chuanHoa`, `docSkeleton`, `macDinh`, `docMau`, `docNoi`, `duocChay`, `ICON_SVG`, `anNet`, `TO`, `SO_KHOI`)
- Produces (`lopPhu.ts`):
  - `ID_LOP = 'pp-chuyen-app'`
  - `interface LopPhu { goc: HTMLElement; khoi: HTMLElement[]; bay: HTMLElement; khungTron: HTMLElement; icon: HTMLElement; ve(ds: Khoi[], mau: Mau): void; datIcon(app: AppId, net: 'hien' | 'an'): void; go(): void }`
  - `taoLopPhu(doc: Document = document): LopPhu` — có sẵn `#pp-chuyen-app` thì dùng lại; `position: fixed; inset: 0; z-index: 2147483647; pointer-events: none`; 20 khối `position: absolute`; mọi style đặt inline (lớp phủ phải đúng trước khi CSS của app tải)
  - `hopBay(iconGoc: DOMRect | null, vw: number, vh: number): { trai: number; tren: number; co: number; bienGoc: string }` — `co = cỡ icon góc × TO`, căn giữa cửa sổ; `bienGoc = translate(dx px, dy px) scale(1/TO)` đưa tâm về tâm icon góc; thiếu icon góc thì coi là `{left: 12, top: 10, width: 27, height: 27}`
  - `anGoc(doc: Document = document): void` — `html[data-vfx="cho"]` + một thẻ `<style id="pp-chuyen-app-an">` với `html[data-vfx=cho] #root{opacity:0}`; `hienGoc(doc)` gỡ cả hai
- Produces (`truocKhiTai.ts`): `truocKhiTai(app: AppId, w: Window = window): TrangThaiCho | null`
  1. `docNoi(Date.now())` (luôn xoá bản ghi).
  2. `lyDoKhongChay(w)` khác null → `console.debug('pp-vfx bỏ qua:', lyDo)`, trả null, không vẽ gì.
  3. Bản ghi có `den === app` → khối, màu, t0 lấy từ bản ghi, `nguon: 'noi'`; ngược lại → `docSkeleton(app) ?? {khoi: macDinh(app), mau: docMau(html)}`, `t0 = Math.round(performance.timeOrigin)`, `nguon: 'khoi-dong'`.
  4. `taoLopPhu().ve(khoi, mau)`; `datIcon(app, 'an')`; khung tròn độ mờ 1; bay đặt ở giữa (`transform: none`); `anGoc()`; `w.__ppVfx = {app, t0, nguon}`; trả về giá trị đó.
- Produces (`vite-plugin.ts`): `chuyenAppHtml(app: AppId): { name: string; transformIndexHtml: { order: 'pre'; handler(html: string): Promise<string> } }` (khớp kiểu plugin của Vite theo cấu trúc, không import `vite`) — `handler` thay `<body>` đầu tiên bằng `<body><script>…</script>`, script là IIFE dựng bằng `esbuild.build({stdin: {contents: \`import {truocKhiTai} from './truocKhiTai';truocKhiTai(${JSON.stringify(app)})\`, resolveDir: <thư mục chuyen-app>}, bundle: true, format: 'iife', minify: true, write: false})`.

- [ ] **Step 1: Viết test hỏng**

`lopPhu.test.ts`:
- `tao_mot_lan`: gọi `taoLopPhu()` hai lần → một `#pp-chuyen-app`, 20 khối
- `ve_khoi_va_mau`: `ve([{x:21,y:11,w:58,h:74,r:16,trong:false,o:1},…], {nen:'#101010',khoi:'#202020',khoiTrong:'#303030'})` → khối 0 `left:'21%'`, `width:'58%'`, `borderRadius:'16px'`, `backgroundColor` là `#202020`; lớp nền `#101010`
- `khung_tron_le_16`: `khungTron.style.inset === '-16%'`, `borderRadius === '50%'`
- `hop_bay_gap_5_2`: `hopBay({left:12,top:10,width:27,height:27} as DOMRect,1280,800)` → `co` ≈ `140.4`, `trai` ≈ `569.8`, `bienGoc` chứa `translate(-614.5px, -376.5px)` và `scale(0.1923`
- `an_hien_goc`: `anGoc()` → `document.documentElement.dataset.vfx === 'cho'`; `hienGoc()` gỡ thuộc tính và thẻ style

`truocKhiTai.test.ts` (đặt `Element.prototype.animate = vi.fn()` và matchMedia không khớp):
- `co_ban_ghi_noi_dung_cua_no`: `ghiNoi({tu:'flowdeck',den:'planner',t0:Date.now(),…})` → `truocKhiTai('planner')` trả `{app:'planner',nguon:'noi'}`; khối vẽ từ bản ghi; `sessionStorage` không còn khoá
- `f5_sau_khi_chuyen_la_khoi_dong`: gọi `truocKhiTai` lần hai → `nguon: 'khoi-dong'`
- `ban_ghi_cua_app_khac_bo_qua`: `den: 'autozalo'` mà trang là `planner` → `nguon: 'khoi-dong'`
- `khong_duoc_chay_thi_khong_ve`: matchMedia khớp 700px → trả null, không có `#pp-chuyen-app`, không có `data-vfx`, bản ghi vẫn bị xoá

`vite-plugin.test.ts`: `await chuyenAppHtml('planner').transformIndexHtml.handler(...)` trên `<!doctype html><html><head></head><body><div id="root"></div></body></html>` → thẻ script nằm trước `<div id="root">`, nội dung không chứa `import `, có `"planner"`.

- [ ] **Step 2: Chạy test, thấy hỏng**
- [ ] **Step 3: Viết `lopPhu.ts`, `truocKhiTai.ts`, `vite-plugin.ts`**
- [ ] **Step 4: Chạy test, thấy qua**
- [ ] **Step 5: Commit** — `git commit -m "feat(chuyen-app): lớp phủ, khung nối trước khi app tải, plugin Vite"`

---

### Task 7: Cảnh out và `di()`

**Files:**
- Create: `frontend-chung/chuyen-app/canhOut.ts`, `frontend-chung/chuyen-app/index.ts`
- Test: `frontend-chung/chuyen-app/test/canhOut.test.ts`

**Interfaces:**
- Consumes: Task 1–6
- Produces:
  - `di(tu: AppId, den: AppId, url: string, diChuyen: (url: string) => void): Promise<void>` (export từ `index.ts`)
  - `index.ts` cũng export `ICON_SVG`, `type AppId`, và (Task 8) `khoiDong`, `sanSang`

Hành vi `di`:
- `!duocChay()` → gọi `diChuyen(url)` **đồng bộ** (trước `await` nào), xong. (Giữ nguyên các test AppSwitch hiện có trong jsdom.)
- Đang có một cảnh out → lần gọi sau trả về ngay, không làm gì.
- Ngược lại: `t0 = Date.now()`; A = `doSkeleton(document, vw, vh)`; màu A = `docMau(html)`; B = `docSkeleton(den)?.khoi ?? macDinh(den)`; màu B = `docSkeleton(den)?.mau ?? mauA`; icon góc = `document.querySelector('[data-vfx-icon-goc]')`; `#root` đặt `inert` và `aria-busy="true"`; lớp phủ: khối vẽ A ở độ mờ 0, icon `tu` hiện nét, khung tròn độ mờ 0, bay ở `bienGoc`. Rồi theo `MOC_OUT` và `EASE`:
  - 0–800: `#root` `[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.97)'}]`; khối i `[{opacity:0,transform:'scale(1.03)'},{opacity:A[i].o,transform:'none'}]`, delay `12 × i`, duration 500; `chayChu(document,'ra',now,600)`
  - 200–1.000: bay `[{transform: bienGoc}, {transform: 'none'}]`
  - 750–1.100: `thuNet(svg, 750, 350)`; khung tròn độ mờ 0 → 1 trong 750–1.050
  - 800–1.300: khối i biến dạng `left, top, width, height, borderRadius, opacity, backgroundColor` từ A[i] sang B[i] (màu khối ngoài/trong theo `mauA` → `mauB`); nền lớp phủ `mauA.nen` → `mauB.nen`
- Ở 1.300 ms: `ghiNoi({tu, den, t0, khoi: B, mau: mauB})` rồi `diChuyen(url)`.
- Lỗi bất kỳ: gỡ lớp phủ, gỡ `inert`/`aria-busy`, vẫn `diChuyen(url)`.

- [ ] **Step 1: Viết test hỏng**

Dùng `vi.useFakeTimers()`, `Element.prototype.animate = vi.fn(()=>({cancel(){},finished:Promise.resolve()}))`, `document.body.innerHTML = '<div id="root"><span data-vfx-icon-goc></span></div>'`:
- `khong_duoc_chay_thi_chuyen_ngay`: xoá `animate`; `di('planner','flowdeck','/flowdeck/',spy)` → `spy` đã gọi ngay sau lệnh gọi (chưa `await`), không có khoá `pp.chuyenApp.noi`
- `chuyen_o_1300_va_ghi_noi`: `advanceTimersByTime(1299)` → chưa gọi; `+1` → gọi `'/flowdeck/'`; `JSON.parse(sessionStorage.getItem('pp.chuyenApp.noi'))` có `tu:'planner'`, `den:'flowdeck'`, `khoi.length === 20`
- `icon_bay_200_den_1000`: có lần `animate` trên phần tử bay với `{delay:200,duration:800,easing:'cubic-bezier(.3,0,.2,1)'}`
- `goc_app_inert_trong_luc_chuyen`: sau 100 ms `#root` có `inert` và `aria-busy="true"`
- `bam_hai_lan_chi_chuyen_mot_lan`: gọi `di` hai lần liền → sau 1.300 ms `spy` gọi đúng 1 lần
- `loi_giua_chung_van_chuyen_trang`: `animate` ném lỗi → `spy` vẫn được gọi; không còn `#pp-chuyen-app`; `#root` hết `inert`

- [ ] **Step 2: Chạy test, thấy hỏng**
- [ ] **Step 3: Viết `canhOut.ts`, `index.ts` (export `di`)**
- [ ] **Step 4: Chạy test, thấy qua**
- [ ] **Step 5: Commit** — `git commit -m "feat(chuyen-app): cảnh out và di()"`

---

### Task 8: Cảnh in, `khoiDong()` và `sanSang()`

**Files:**
- Create: `frontend-chung/chuyen-app/canhIn.ts`
- Modify: `frontend-chung/chuyen-app/index.ts` (export `khoiDong`, `sanSang`)
- Test: `frontend-chung/chuyen-app/test/canhIn.test.ts`

**Interfaces:**
- Consumes: Task 1–7; `window.__ppVfx` do `truocKhiTai` đặt
- Produces:
  - `khoiDong(app: AppId): void` — gọi một lần trong `main.tsx`, trước `createRoot`. Không có `window.__ppVfx` → chỉ gắn việc lưu skeleton. Có → nhấp nháy khối và khung tròn (chu kỳ 900 ms) tới khi cảnh in bắt đầu; hẹn bỏ cảnh in ở `t0 + CAP − NGUONG_BO`; hẹn chốt chặn ở `t0 + CHOT_CHAN`.
  - `sanSang(): void` — gọi được nhiều lần, chỉ lần đầu có tác dụng.

Hành vi cảnh in:
- Hẹn bỏ và chốt chặn chỉ tác dụng nếu cảnh in chưa bắt đầu / lớp phủ còn.
- Bắt đầu khi đã `sanSang()` và DOM trong `#root` yên `YEN_DOM` (150) ms (MutationObserver: `childList`, `subtree`, `characterData`), hoặc khi `R ≤ IN` (bắt đầu luôn).
- Lúc bắt đầu: `cheDoIn(R)` → `bo`: gỡ lớp phủ, `hienGoc()`, gỡ `inert`/`aria-busy`; `du`/`rut`: chạy `MOC_IN` nhân `k`: `veNet(svg, 0, 550k)`, khung tròn mờ 250k–550k, bay `[{transform:'none'},{transform: hopBay(iconGoc lúc này).bienGoc}]` 450k–1.050k (không có icon góc: bay mờ dần tại chỗ), khối tan, `#root` hiện từ `{opacity:0, transform:'scale(.985)'}`, `chayChu(root,'vao',now+550k,1000k)`, `chayThanh(root,550k,1000k,vw,vh)`.
- Hết `IN × k`: gỡ lớp phủ, `hienGoc()`, gỡ `inert`/`aria-busy`, trả focus về `[data-vfx-icon-goc]` nếu focus đang ở `body`; `luuSkeleton(app, {khoi: doSkeleton(document,vw,vh), mau: docMau(html)})`; `performance.mark('pp-vfx-xong')` và `console.debug` tổng ms tính từ `t0`.
- Lỗi bất kỳ trong cảnh in: gỡ lớp phủ, `hienGoc()`, gỡ `inert`/`aria-busy` (app hiện bình thường).
- Lưu skeleton cả khi không có cảnh in: sau `sanSang()` + DOM yên, và khi `resize` (debounce 300 ms); cửa sổ khớp `NARROW` thì không lưu.

- [ ] **Step 1: Viết test hỏng**

`vi.useFakeTimers()`, `vi.setSystemTime(10_000)`, stub `animate`, chạy `truocKhiTai('planner')` với `ghiNoi({…, den:'planner', t0: 10_000})` rồi `khoiDong('planner')`:
- `chua_san_sang_luc_con_620_thi_bo`: `advanceTimersByTime(2380)` → không còn `#pp-chuyen-app`, `html` không có `data-vfx`
- `san_sang_cho_dom_yen_150`: t=500 `sanSang()`, t=600 thêm phần tử vào `#root` → cảnh in chưa chạy ở t=740, đã chạy ở t=750 (có lần `animate` của nét icon)
- `dom_khong_yen_thi_bat_dau_khi_con_1550`: thêm phần tử mỗi 50 ms → cảnh in bắt đầu ở t=1.450
- `rut_ngan_theo_k`: `sanSang()` ở t=2.225 (R = 775 ≤ 1.550 nên bắt đầu ngay) → `k = 0.5`; lần `animate` của bay có `delay: 225`, `duration: 300`
- `loi_trong_canh_in_thi_go_lop`: `animate` ném lỗi khi cảnh in bắt đầu → không còn `#pp-chuyen-app`, `html` không có `data-vfx`, `#root` không `inert`
- `ket_thuc_luu_skeleton_va_tra_goc`: chạy đủ → `localStorage['pp.chuyenApp.skeleton.planner']` có 20 khối; `#root` không `inert`; `performance.mark` được gọi với `'pp-vfx-xong'`
- `khong_co_icon_goc_thi_mo_tai_cho`: bỏ `[data-vfx-icon-goc]` → keyframe cuối của bay có `opacity: 0`
- `cua_so_hep_khong_luu_skeleton`: matchMedia 700px khớp, bắn `resize`, `advanceTimersByTime(300)` → không có khoá skeleton

- [ ] **Step 2: Chạy test, thấy hỏng**
- [ ] **Step 3: Viết `canhIn.ts`, export từ `index.ts`**
- [ ] **Step 4: Chạy toàn bộ test dùng chung** — Run: `cd frontend-chung && npm test && npx tsc --noEmit` — Expected: mọi test passed, không lỗi kiểu.
- [ ] **Step 5: Commit** — `git commit -m "feat(chuyen-app): cảnh in, khoiDong, sanSang"`

---

### Task 9: Product Planner: nối module, icon, nút tròn, skeleton, sẵn sàng

**Files:**
- Modify: `frontend/vite.config.ts` (alias `'@chung': fileURLToPath(new URL('../frontend-chung', import.meta.url))`, plugin `chuyenAppHtml('planner')` import từ `../frontend-chung/chuyen-app/vite-plugin.ts`, `server.fs.allow: ['.', '../frontend-chung']`)
- Modify: `frontend/tsconfig.app.json` (`paths`: `"@chung/*": ["../frontend-chung/*"]`)
- Modify: `frontend/src/main.tsx` (`khoiDong('planner')` ở đầu file, trước `await taiThietKe` và `createRoot`)
- Modify: `frontend/src/components/AppIcon.tsx` (render `ICON_SVG[id]` trong `<span className={className} aria-hidden="true">` bằng `dangerouslySetInnerHTML`; chuỗi là hằng của module, không phải dữ liệu ngoài)
- Modify: `frontend/src/components/AppSwitch.tsx` (thay `dieuHuong.assign(app.url)` bằng `await di('planner', app.id, app.url, dieuHuong.assign)`; icon trong nút và icon tĩnh (từ xa) có `data-vfx-icon-goc`)
- Modify: `frontend/src/components/appswitch.css` (`.app-switch__nut { border-radius: 50% }`; `.app-switch__icon svg { width: 100%; height: 100%; display: block }`)
- Modify: `frontend/src/styles/tokens.css` (`--vfx-nen`, `--vfx-khoi`, `--vfx-khoi-trong` ở `:root` và nền tối, dựng từ token có sẵn, gợi ý: nền `var(--ink-0)`, khối `var(--raise)`, khối trong `var(--raise-2)`; khối phải tách khỏi nền rõ như mẫu)
- Modify: `frontend/src/app/AppShell.tsx` (`header.top` → `data-vfx-khoi="0"`; `.search` → `data-vfx-khoi="5"`)
- Modify: `frontend/src/cockpit/Drum.tsx` (mặt `dist === 0` → `data-vfx-khoi="2"`; mặt `dist === 1` bên trái → `"1"`, bên phải → `"3"`; mọi mặt `dist !== 0` → `data-vfx-tinh`; `nav.drum__nav` → `data-vfx-khoi="4"`)
- Modify: `frontend/src/components/Panel.tsx` (`section.panel` → `data-vfx-khoi-con="8"`)
- Modify: component đầu tiên dưới `AppProvider` đọc được `booting` của `useApp()` (vd `frontend/src/app/AppShell.tsx`): `useEffect(()=>{ if(!booting) sanSang() }, [booting])`
- Move: `frontend/public/logo.png` → `to_delete/logo.png`
- Modify: `rust/tests/giao_dien.rs` (test mới)
- Test: `frontend/src/test/chuyen-app.test.tsx` (sửa), `frontend/src/test/vfx-khung.test.tsx` (mới)

**Interfaces:**
- Consumes: `di`, `khoiDong`, `sanSang`, `ICON_SVG` từ `@chung/chuyen-app` (Task 7–8)

- [ ] **Step 1: Viết test hỏng**

`chuyen-app.test.tsx`: hai test đang chờ `img[src$="logo.png"]` đổi thành `expect(nut.querySelector('svg')).not.toBeNull()` và `expect(nut.querySelector('[data-vfx-icon-goc]')).not.toBeNull()`; giữ nguyên `chon_flowdeck_luu_roi_dieu_huong` và `ba_muc_chon_autozalo` (jsdom không có `animate` nên `di` chuyển ngay).

`vfx-khung.test.tsx` (khởi động như `boot()` của `app.test.tsx`: `installServer()`, `render(<App/>)`, chờ nút Clone):
- `vai_tro_skeleton`: có đúng một phần tử cho mỗi `data-vfx-khoi` `"0"`, `"2"`, `"4"`, `"5"`; `"1"`, `"3"` có khi khung đang mở không ở đầu/cuối trống
- `mat_ben_tinh`: mọi `.face:not(.is-front)` có `data-vfx-tinh`; `.face.is-front` không có
- `san_sang_sau_boot`: `vi.mock('@chung/chuyen-app', …)` với `sanSang` là spy → gọi đúng 1 lần sau khi nút Clone hiện

`rust/tests/giao_dien.rs`:
```rust
#[test]
fn test_chuyen_app_cung_diem_ngat_700() {
    let t = doc(&goc().join("frontend-chung/chuyen-app/dieuKien.ts"));
    assert!(t.contains("'(max-width: 700px)'"), "module chuyển app lệch điểm ngắt 700px của useNarrow.ts");
}
```

- [ ] **Step 2: Chạy test, thấy hỏng** — Run: `cd frontend && npm test -- chuyen-app vfx-khung` — Expected: FAIL.
- [ ] **Step 3: Sửa các file ở danh sách Files; chuyển `logo.png` vào `to_delete/`**
- [ ] **Step 4: Chạy test, thấy qua** — Run: `cd frontend && npm test && npx tsc -b` và `cd rust && cargo test --test giao_dien` — Expected: tất cả passed (gồm cả test cũ).
- [ ] **Step 5: Commit** — `git add frontend/vite.config.ts frontend/tsconfig.app.json frontend/src rust/tests/giao_dien.rs && git add -A frontend/public` (ghi nhận `logo.png` đã chuyển đi; `to_delete/` không vào git) — `git commit -m "feat(planner): hiệu ứng chuyển app: nối module, icon SVG, nút tròn, skeleton"`

---

### Task 10: Product Planner: đánh dấu số, ngày giờ, mã, thanh ở mọi khung

**Files:**
- Create: `frontend/src/components/Vfx.tsx`
- Modify: `frontend/src/app/AppShell.tsx`, `frontend/src/components/List.tsx`, `frontend/src/cockpit/Drum.tsx` (số đếm trên thanh đáy), `frontend/src/features/overview/OverviewPanel.tsx`, `frontend/src/features/overview/StatusChart.tsx`, `frontend/src/features/history/HistoryPanel.tsx`, `frontend/src/features/stock/StockPanel.tsx`, `frontend/src/features/search/ResultsPanel.tsx`, `frontend/src/features/search/ProductCard.tsx`, `frontend/src/features/review/ReviewPanel.tsx`, `frontend/src/features/review/TraKetQua.tsx`, `frontend/src/features/pl/PlKetQua.tsx`, `frontend/src/features/dathang/DatHangKetQua.tsx`, `frontend/src/features/issues/IssueSheet.tsx`, `frontend/src/features/todo/*` (hạn, ngày nhắc), `frontend/src/features/bom/*` (số, mã trong kết quả)
- Test: `frontend/src/test/vfx-danh-dau.test.tsx`

**Interfaces:**
- Produces (`Vfx.tsx`): `So`, `Ngay`, `Ma`: `({children}: {children: ReactNode}) => JSX.Element` — render `<span data-vfx="so|ngay|ma">{children}</span>`

Luật đánh dấu:
- Chữ JSX từ `num`, `count`, `money`, `pct` → `So`; từ `when`, `ago` và ngày giờ tự định dạng → `Ngay`; chuỗi mã model → `Ma`. Phần tử đã chứa đúng một giá trị (vd `<b className="kpi__v">{money(v)}</b>`) thì gắn thẳng thuộc tính, không bọc thêm span.
- Không đánh dấu giá trị nằm trong thuộc tính (`title`, `aria-label`, `placeholder`, `value`).
- Thanh hãng ở Tổng quan → `data-vfx-thanh="x"`; cột của biểu đồ Trạng thái tồn kho → `data-vfx-thanh="y"`.

- [ ] **Step 1: Viết test hỏng**

`vfx-danh-dau.test.tsx`, với mỗi khung mở được bằng `nav(...)` (Tổng quan, Kết quả sau khi gõ từ khoá có kết quả trong fixtures, Lịch sử, Tồn kho, Việc, Review sau khi tra một mã fixtures):
```ts
const SO_TRON=/^\s*[−+-]?\d{1,3}(\.\d{3})*(,\d+)?\s*(%|₫)?\s*$/;
const NGAY=/^\s*\d{1,2}\/\d{1,2}(\/\d{2,4})?(\s+\d{1,2}:\d{2})?\s*$|^\s*\d{1,2}:\d{2}\s*$/;
function soBoSot(goc:Element){const ra:string[]=[];const w=document.createTreeWalker(goc,NodeFilter.SHOW_TEXT);
 for(let n=w.nextNode();n;n=w.nextNode()){const t=n.nodeValue??'',p=n.parentElement!;
  if(p.closest('input,textarea,[contenteditable],[data-vfx],[aria-hidden="true"]'))continue;
  if(SO_TRON.test(t)||NGAY.test(t))ra.push(t)}return ra}
```
- `khung_<ten>_khong_bo_sot_so`: `expect(soBoSot(document.querySelector('.face.is-front')!)).toEqual([])` và `expect(soBoSot(document.querySelector('.drum__nav')!)).toEqual([])`
- `khung_<ten>_so_doc_duoc`: mọi `[data-vfx="so"]` trong mặt trước có `tachSo(textContent) !== null`
- `tong_quan_co_thanh_va_ngay`: mặt trước Tổng quan có `[data-vfx-thanh="x"]`, `[data-vfx-thanh="y"]`, `[data-vfx="ngay"]`
- `ton_kho_va_ket_qua_co_ma`: mặt trước Tồn kho và Kết quả có `[data-vfx="ma"]`, chữ trùng mã trong fixtures

- [ ] **Step 2: Chạy test, thấy hỏng** — Run: `cd frontend && npm test -- vfx-danh-dau` — Expected: FAIL, liệt kê các số bỏ sót.
- [ ] **Step 3: Viết `Vfx.tsx`, đánh dấu ở các file trong danh sách cho tới khi `soBoSot` rỗng ở mọi khung**
- [ ] **Step 4: Chạy toàn bộ test PP** — Run: `cd frontend && npm test && npx tsc -b` — Expected: passed (các test cũ dùng `getByText` vẫn qua vì chữ không đổi).
- [ ] **Step 5: Commit** — `git commit -m "feat(planner): đánh dấu số, ngày giờ, mã, thanh cho hiệu ứng chuyển app"`

---

### Task 11: FlowDeck: nối module, icon, nút tròn, skeleton, sẵn sàng

**Files:**
- Modify: `frontend-flowdeck/vite.config.ts` (alias `@chung`, plugin `chuyenAppHtml('flowdeck')`, `server.fs.allow: ['.', '../frontend-chung']`), `frontend-flowdeck/tsconfig.json` (`baseUrl: "."`, `paths: {"@chung/*": ["../frontend-chung/*"]}`)
- Modify: `frontend-flowdeck/src/main.tsx` (`khoiDong('flowdeck')`), `src/components/AppIcon.tsx`, `src/components/AppSwitch.tsx` (`await di('flowdeck', app.id, app.url, dieuHuong.assign)`; `data-vfx-icon-goc`), `src/components/appswitch.css` (nút tròn), `src/styles/global.css` (`--vfx-nen: var(--bg)`, `--vfx-khoi: var(--panel)`, `--vfx-khoi-trong: var(--panel-2)` cho sáng và tối)
- Modify (vai trò skeleton): `src/App.tsx` (`header.fd-toolbar` `"0"`, `.fd-canvas-wrap` `"2"`, ô tên workflow trên thanh `"5"`), `src/components/Palette.tsx` (`aside.fd-palette` `"1"`; vùng danh sách mục `data-vfx-khoi-con="3"`), `src/components/Inspector.tsx` (gốc `"3"`; vùng trường `data-vfx-khoi-con="2"`), `src/components/LogConsole.tsx` (gốc khi mở `"4"`), `src/nodes/CustomNode.tsx` (gốc `.fd-node` `data-vfx-khoi="trong"`)
- Modify: `src/App.tsx` — `sanSang()` khi `refreshLists()` xong và: không có workflow cần khôi phục, hoặc `loadWorkflow` khôi phục xong và `useNodesInitialized()` là true
- Move: `frontend-flowdeck/public/logo-planner.png` → `to_delete/logo-planner-flowdeck.png`
- Test: `frontend-flowdeck/src/test/chuyen-app.test.tsx` (sửa), `frontend-flowdeck/src/test/vfx.test.tsx` (mới)

**Interfaces:**
- Consumes: `di`, `khoiDong`, `sanSang`, `ICON_SVG` (Task 7–8)

- [ ] **Step 1: Viết test hỏng**

- `chuyen-app.test.tsx`: chỗ chờ `img` của Product Planner đổi thành `svg`; giữ test lưu-rồi-đi (lưu lỗi thì không gọi `dieuHuong.assign`).
- `vfx.test.tsx`: render `App` với API giả như `app.test.tsx`: có `[data-vfx-khoi="0"]`, `"1"`, `"2"`; không có `[data-vfx="so"]` (FlowDeck không chạy số); `sanSang` (spy qua `vi.mock('@chung/chuyen-app')`) gọi đúng 1 lần sau khi danh sách workflow nạp xong; với trạng thái khôi phục có `workflowId` thì gọi sau khi workflow nạp xong.

- [ ] **Step 2: Chạy test, thấy hỏng** — Run: `cd frontend-flowdeck && npm test` — Expected: FAIL.
- [ ] **Step 3: Sửa các file; chuyển `logo-planner.png`**
- [ ] **Step 4: Chạy test, thấy qua** — Run: `cd frontend-flowdeck && npm test && npx tsc -b` — Expected: passed.
- [ ] **Step 5: Commit** — `git add frontend-flowdeck/vite.config.ts frontend-flowdeck/tsconfig.json frontend-flowdeck/src && git add -A frontend-flowdeck/public && git commit -m "feat(flowdeck): hiệu ứng chuyển app: nối module, icon SVG, nút tròn, skeleton"`

---

### Task 12: AutoZalo: nối module, đánh dấu, sẵn sàng

**Files:**
- Modify: `frontend-autozalo/vite.config.ts`, `frontend-autozalo/tsconfig.json` (như Task 11, plugin `chuyenAppHtml('autozalo')`)
- Modify: `src/main.tsx` (`khoiDong('autozalo')`), `src/components/AppIcon.tsx`, `src/components/AppSwitch.tsx` (`await di('autozalo', …)`, `data-vfx-icon-goc`), `src/components/appswitch.css` (nút tròn), `src/styles/app.css` (`--vfx-nen: var(--nen-1)`, `--vfx-khoi`, `--vfx-khoi-trong` lấy từ màu ô và màu lõm hiện có, cho sáng và tối)
- Modify (vai trò skeleton): `src/components/ThanhTren.tsx` (`header.thanh-tren` `"0"`, `.ten-app` `"5"`), `src/App.tsx` (`.hai-o-so` qua `OSoLieu` `"1"`, `section.o-ket-noi` `"2"`, `.o-phai` `"3"`, `section.o-su-kien` `"4"` và `data-vfx-tinh`), `src/components/OSuKienDaGhi.tsx` (`section.o-ghi` `"trong"`), `src/components/OKetNoi.tsx` (`button.nut-ket-noi` `"trong"` + `data-vfx-tron`), `src/components/OSoLieu.tsx` (hai `b.so-lon` `"trong"`), `src/components/OTinTheoNgay.tsx` (`ol.bieu-do` `"trong"`, khối Top 3 nhóm `"trong"`), `src/components/SuKien.tsx` (danh sách dòng `data-vfx-khoi-con="4"`)
- Modify (đánh dấu chữ và thanh): `OSoLieu.tsx` (`b.so-lon` → `data-vfx="so"`), `OSuKienDaGhi.tsx` (tổng và số từng loại → `data-vfx="so"`; dòng `autozalo.db · …` không đánh dấu), `OTinTheoNgay.tsx` (`span.so-cot` → `data-vfx="so"`, `span.cot` → `data-vfx-thanh="y"`, số và thanh của Top 3 nhóm → `data-vfx="so"`, `data-vfx-thanh="x"`)
- Modify: `src/App.tsx` — `useEffect(()=>{ if(tk || loiTk) sanSang() }, [tk, loiTk])`
- Move: `frontend-autozalo/public/logo-planner.png` → `to_delete/logo-planner-autozalo.png`
- Test: `frontend-autozalo/src/test/chuyen-app.test.tsx` (sửa), `frontend-autozalo/src/test/vfx.test.tsx` (mới)

**Interfaces:**
- Consumes: `di`, `khoiDong`, `sanSang`, `ICON_SVG` (Task 7–8); `tachSo` (Task 4) trong test

- [ ] **Step 1: Viết test hỏng**

`vfx.test.tsx` (API giả `giaApi.ts`, thống kê mẫu có sẵn):
- `so_lieu_danh_dau`: hai `b.so-lon` có `data-vfx="so"` và `tachSo(textContent) !== null`
- `tin_theo_ngay_cot_va_top3`: mọi `span.cot` có `data-vfx-thanh="y"`; Top 3 nhóm có `[data-vfx-thanh="x"]` và `[data-vfx="so"]`
- `su_kien_truc_tiep_tinh`: `section.o-su-kien` có `data-vfx-tinh`; bên trong không có `[data-vfx]`
- `san_sang_khi_co_thong_ke`: spy `sanSang` gọi đúng 1 lần sau lần `autozalo_thong_ke` đầu; route lỗi thì vẫn gọi 1 lần
- `chuyen-app.test.tsx`: icon Product Planner là `svg`

- [ ] **Step 2: Chạy test, thấy hỏng** — Run: `cd frontend-autozalo && npm test` — Expected: FAIL.
- [ ] **Step 3: Sửa các file; chuyển `logo-planner.png`**
- [ ] **Step 4: Chạy test, thấy qua** — Run: `cd frontend-autozalo && npm test && npx tsc -b` — Expected: passed.
- [ ] **Step 5: Commit** — `git add frontend-autozalo/vite.config.ts frontend-autozalo/tsconfig.json frontend-autozalo/src && git add -A frontend-autozalo/public && git commit -m "feat(autozalo): hiệu ứng chuyển app: nối module, đánh dấu số và thanh"`

---

### Task 13: Khởi động ẩn

**Files:**
- Kiểm tra trước; chỉ sửa nếu bước 2 thất bại: `rust/src/server.rs` (`nhung_setting_voi`), chỗ desktop biết cửa sổ đang ẩn (`rust/src/desktop/mod.rs`, `Phien.an`), test Rust trong `rust/tests/`

**Interfaces:**
- Consumes: `duocChay` đã đọc `window.__ppSettings['__vfxAn']` (Task 2)

- [ ] **Step 1: Build bản chạy thử** — Run: `cd frontend && npm run build`, tương tự hai app kia, rồi `.\build.bat` — Expected: `ProductPlanner.exe` mới.
- [ ] **Step 2: Kiểm WebView2** — Chạy `ProductPlanner.exe --hidden --debug`; trong 2 s mở từ khay rồi mở DevTools (F12). Expected đạt: console có `pp-vfx bỏ qua: an` (Task 6) và không thấy cảnh in. Đạt thì bỏ qua bước 3–5.
- [ ] **Step 3 (chỉ khi bước 2 không đạt): Viết test Rust hỏng** — `nhung_setting_voi` với cờ "cửa sổ đang ẩn" bật → HTML chứa `"__vfxAn":true`; tắt → không chứa.
- [ ] **Step 4: Thêm cờ** — desktop đặt cờ trong `AppState` lúc khởi động ẩn, xoá khi cửa sổ hiện lần đầu; `nhung_setting` thêm `"__vfxAn": true` vào payload khi cờ bật. Chạy `cd rust && cargo test` — Expected: passed.
- [ ] **Step 5: Commit** — `git commit -m "feat(server): báo trang tải lúc cửa sổ ẩn để bỏ hiệu ứng chuyển app"`

---

### Task 14: Tài liệu, build, nghiệm thu

**Files:**
- Modify: `README.md` (mục mới "Chuyển app": diễn biến, khi nào không chạy; dòng 16/12 ở Hiện trạng thêm hiệu ứng; bảng "Muốn sửa → Mở" thêm `frontend-chung/chuyen-app/`; Cấu trúc thư mục thêm `frontend-chung/`; mục Phát triển thêm `cd frontend-chung && npm ci && npm test`)
- Modify (build): `web/`, `web-flowdeck/`, `web-autozalo/`

- [ ] **Step 1: Sửa README theo danh sách trên**
- [ ] **Step 2: Build ba giao diện** — Run: `cd frontend && npm run build`, `cd frontend-flowdeck && npm run build`, `cd frontend-autozalo && npm run build` — Expected: build xong; `web*/index.html` có thẻ `<script>` ngay sau `<body>`.
- [ ] **Step 3: Chạy toàn bộ test** — Run: `cd frontend-chung && npm test`, ba `npm test` của app, `cd rust && cargo test` — Expected: tất cả passed.
- [ ] **Step 4: Nghiệm thu tay trên máy (`ProductPlanner.exe --debug`)** — theo mục "Nghiệm thu tay" của spec: 6 chiều chuyển app × sáng/tối; Product Planner với từng khung đang mở và ít nhất 2 thiết kế; tổng ms in ra ở console (`pp-vfx-xong`) ≤ 3.000; không chớp ở chỗ nối; khởi động exe; F5; mở từ khay (không hiệu ứng); cửa sổ ≤ 700px; tắt "Hiệu ứng hoạt hình" của Windows; FlowDeck có thay đổi chưa lưu; bấm Clone ngay trước khi chuyển sang Product Planner; so số, ngày giờ, mã sau hiệu ứng với dữ liệu thật. Ghi kết quả vào cuối plan này.
- [ ] **Step 5: Commit** — `git add README.md web web-flowdeck web-autozalo docs/superpowers/plans/2026-12-18-chuyen-app-vfx.md && git commit -m "feat: hiệu ứng chuyển app — build, tài liệu, nghiệm thu"`

---

## Kết quả nghiệm thu tay

Trạng thái 18/12/2026: **chưa làm** — cần chạy `ProductPlanner.exe --debug` trên Windows (bản build trong nhánh
`chuyen-app-vfx`: `web/`, `web-flowdeck/`, `web-autozalo/` đã build; exe cần `build.bat`). Tự động đã qua: test dùng
chung, ba app, `cargo test` (gồm cờ `__vfxAn` của khởi động ẩn, Task 13 bước 3–5 làm luôn vì không chạy được WebView2
trong môi trường phát triển).

Ghi kết quả vào ô "Kết quả" (đạt / không đạt + ghi chú):

| # | Kiểm | Kết quả |
|---|---|---|
| 1 | 6 chiều chuyển app (PP↔FD, PP↔AZ, FD↔AZ) × nền sáng/tối | |
| 2 | Product Planner với từng khung đang mở (Tổng quan, Kết quả, Lịch sử, Tồn kho, Việc, BOM, Review) và ít nhất 2 thiết kế | |
| 3 | Console `pp-vfx xong sau N ms` ≤ 3.000 | |
| 4 | Không chớp nền / không thấy chỗ nối giữa trang cũ và trang mới; icon giữa cùng cỡ ở hai trang | |
| 5 | Khởi động exe (cảnh in); F5 (cảnh in) | |
| 6 | Mở từ khay, mở exe lần nữa: không hiệu ứng | |
| 7 | `ProductPlanner.exe --hidden --debug`, trong 2 s mở từ khay: không thấy cảnh in; console có `pp-vfx bỏ qua: vfxAn` (hoặc `an`) | |
| 8 | Cửa sổ ≤ 700px: không hiệu ứng, chuyển app ngay | |
| 9 | Windows tắt "Hiệu ứng hoạt hình": không hiệu ứng | |
| 10 | FlowDeck có thay đổi chưa lưu rồi chuyển app: workflow được lưu | |
| 11 | Bấm Clone ngay trước khi chuyển sang Product Planner: số mới không bị hiệu ứng ghi đè | |
| 12 | Số, ngày giờ, mã sau hiệu ứng khớp dữ liệu thật ở mọi khung (PP viết số kiểu 1,598 · 88.2) | |
| 13 | Màu skeleton đủ tách khỏi nền ở cả ba app, sáng và tối (AutoZalo: pha màu chữ vào màu ô) | |
