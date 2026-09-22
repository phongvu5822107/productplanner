# Bento Tổng quan + trống xoay không cố định số mặt — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trống xoay còn bốn mặt và không còn chép cứng số mặt; màn Tổng quan xếp lại theo bento và hiện giá trị tồn kho bằng tiền; panel Tồn kho có cột Hãng.

**Architecture:** Vị trí một mặt trống = thứ tự của nó trong mảng `faces`, mặt định danh bằng `id` chữ. Hai cảnh báo mất mặt trống nhưng giữ thẻ trong Tổng quan, bấm vào thì bật lớp nổi dùng lại cơ chế của card SKU. Giá trị tồn kho tính bằng SQL aggregation trong `overview.brands()` và `stock.summary()`, làm tròn từng dòng trước khi cộng.

**Tech Stack:** Python 3.10 + sqlite3 + openpyxl · React 19 + TypeScript + Vite · unittest · Vitest + Testing Library

**Spec:** `docs/superpowers/specs/2026-09-22-bento-va-trong-xoay-dong-design.md`

## Global Constraints

- Không đụng schema SQLite. `SCHEMA_VERSION` giữ nguyên `3`. Không viết migration.
- Mọi số liệu Tổng quan chỉ đếm SKU `is_present = 1`.
- Giá trị tồn kho: `SUM(ROUND(COALESCE(price_nk_vnd,0) * COALESCE(stock_total,0)))` — làm tròn TỪNG DÒNG trước khi cộng.
- Backend hai endpoint `issues/missing_price` và `issues/duplicates` giữ nguyên, client vẫn phải gọi cả hai (test parity trong `test_giao_dien.py`).
- Không sửa file trong `web/` bằng tay; build lại ở task cuối.
- Mọi chuỗi hiển thị bằng tiếng Việt, khớp giọng văn hiện có.
- Ô trống và số 0 là hai giá trị khác nhau ở mọi chỗ: trống hiện `—`.

## Review Focus

1. **Hãng không có tồn kho** (`Hao Phuong`, 5 SKU, `stock_total` toàn NULL) — thẻ hãng phải hiện `—`, không phải `0 tỷ` hay ô trống. *Test ở Task 1 và Task 6.*
2. **Danh mục chưa clone lần nào** — `value_total` và mọi `stock_value` phải là `0`, Tổng quan không được vỡ. *Test ở Task 1.*
3. **Xoay khi chỉ còn một mặt** — `faces.length === 1`, phím `←` `→` không được đẩy chỉ số ra ngoài mảng. *Test ở Task 3.*
4. **`at` trỏ tới một id không tồn tại** — danh sách mặt đổi giữa chừng; Drum phải về mặt đầu tiên thay vì render rỗng. *Test ở Task 3.*
5. **Bấm vào thẻ cảnh báo khi số đếm bằng 0** — lớp nổi vẫn mở và hiện câu "không có dòng nào", không phải khung trắng. *Test ở Task 5.*

---

## Task 1: Backend — giá trị tồn kho

**Files:**
- Modify: `app/overview.py` (hàm `brands`)
- Modify: `app/stock.py` (hàm `summary`)
- Modify: `tests/helpers.py` (thêm hằng số header giá NK)
- Test: `tests/test_stock_api.py`, `tests/test_tong_quan.py`

**Interfaces:**
- Consumes: bảng `products` cột `price_nk_vnd`, `stock_total`, `brand`, `is_present`
- Produces: `overview.brands()` trả thêm khoá `stock_value: int`; `stock.summary()` trả thêm khoá `value_total: int`

- [ ] **Step 1: Thêm header giá NK vào helpers**

Trong `tests/helpers.py`, ngay dưới `STOCK_HEADERS`:

```python
# Cột "Giá NK (VND)" cho test giá trị tồn kho. Chỉ số 31 còn trống trong
# BASIC_HEADERS; `columns.py` dò cột theo TÊN nên chỉ số nào cũng được.
PRICE_NK_HEADERS = [(31, "Giá NK (VND)")]
```

- [ ] **Step 2: Viết test đỏ cho `stock.summary`**

Sửa dòng import ở đầu `tests/test_stock_api.py`:

```python
from tests.helpers import PRICE_NK_HEADERS, STOCK_HEADERS, make_workbook, sku  # noqa: E402
```

Thêm vào cuối file, trước `if __name__`:

```python
class TestGiaTriTonKho(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def dung(self, rows):
        make_workbook(self.xlsx, rows,
                      extra_headers=STOCK_HEADERS + PRICE_NK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def test_value_total_bang_tong_gia_nhan_ton(self):
        self.dung([
            sku("A-1", brand="Tengen", **ton(2, 3, 5), **{"Giá NK (VND)": 1000}),
            sku("B-2", brand="Tengen", **ton(0, 4, 4), **{"Giá NK (VND)": 250}),
        ])
        self.assertEqual(stock.summary(self.conn)["value_total"], 5 * 1000 + 4 * 250)

    def test_ton_bang_0_khong_cong_gi(self):
        """Tồn 0 là ô đã điền, khác ô trống — nhưng giá trị vẫn là 0 đồng."""
        self.dung([sku("A-1", brand="Tengen", **ton(0, 0, 0), **{"Giá NK (VND)": 9999})])
        self.assertEqual(stock.summary(self.conn)["value_total"], 0)

    def test_o_trong_khong_lam_vo_tong(self):
        """SKU thiếu tồn hoặc thiếu giá đều đóng góp 0, không phải None."""
        self.dung([
            sku("A-1", brand="Tengen", **ton(1, 1, 2), **{"Giá NK (VND)": 500}),
            sku("B-2", brand="Tengen"),
            sku("C-3", brand="Tengen", **ton(9, 9, 18)),
            sku("D-4", brand="Tengen", **{"Giá NK (VND)": 700}),
        ])
        self.assertEqual(stock.summary(self.conn)["value_total"], 2 * 500)

    def test_sku_da_roi_excel_khong_duoc_tinh(self):
        self.dung([
            sku("A-1", brand="Tengen", **ton(1, 1, 2), **{"Giá NK (VND)": 500}),
            sku("B-2", brand="Tengen", **ton(5, 5, 10), **{"Giá NK (VND)": 100}),
        ])
        self.dung([sku("A-1", brand="Tengen", **ton(1, 1, 2), **{"Giá NK (VND)": 500})])
        self.assertEqual(stock.summary(self.conn)["value_total"], 2 * 500)

    def test_database_rong_tra_ve_0(self):
        empty = db.open_db(":memory:")
        try:
            self.assertEqual(stock.summary(empty)["value_total"], 0)
        finally:
            empty.close()
```

- [ ] **Step 3: Chạy, xác nhận đỏ**

Run: `python -m unittest tests.test_stock_api -v`
Expected: FAIL — `KeyError: 'value_total'`

- [ ] **Step 4: Sửa `app/stock.py`**

Thay cả hàm `summary`:

```python
def summary(conn):
    """skus = SKU có Tổng > 0; total_mb/total_mn = tổng theo miền; value_total
    = tiền vốn đang nằm trong kho.

    ROUND áp cho TỪNG DÒNG rồi mới SUM. `price_nk_vnd` là REAL: cộng vài trăm
    số dấu phẩy động rồi làm tròn ở cuối sẽ trôi vài đồng lẻ, và hai lần chạy
    cùng một dữ liệu có thể ra hai con số khác nhau ở hàng đơn vị. Tiền không
    phải đại lượng đo được — nó phải lặp lại y hệt.
    """
    row = conn.execute("""
        SELECT SUM(CASE WHEN stock_total > 0 THEN 1 ELSE 0 END) AS skus,
               SUM(stock_mb) AS total_mb, SUM(stock_mn) AS total_mn,
               SUM(ROUND(COALESCE(price_nk_vnd, 0) * COALESCE(stock_total, 0)))
                   AS value_total
        FROM products WHERE is_present = 1
    """).fetchone()
    return {"skus": row["skus"] or 0,
            "total_mb": row["total_mb"] or 0,
            "total_mn": row["total_mn"] or 0,
            "value_total": int(row["value_total"] or 0)}
```

- [ ] **Step 5: Chạy, xác nhận xanh**

Run: `python -m unittest tests.test_stock_api -v`
Expected: PASS

- [ ] **Step 6: Viết test đỏ cho `overview.brands`**

Thêm vào `tests/test_tong_quan.py`, trong class chứa `test_tong_khop_so_sku`:

```python
    def test_moi_hang_co_gia_tri_ton(self):
        for b in overview.build(self.conn)["brands"]:
            self.assertIn("stock_value", b)
            self.assertIsInstance(b["stock_value"], int)

    def test_hang_khong_co_ton_thi_gia_tri_bang_0_khong_phai_None(self):
        """None lọt ra JSON thành null và frontend in 'null tỷ'.

        Lỗi chỉ lộ khi có một hãng không tồn — tức là đúng lúc không ai nhìn.
        """
        for b in overview.build(self.conn)["brands"]:
            self.assertIsNotNone(b["stock_value"])
```

- [ ] **Step 7: Chạy, xác nhận đỏ**

Run: `python -m unittest tests.test_tong_quan -v`
Expected: FAIL — `'stock_value' not found`

- [ ] **Step 8: Sửa `app/overview.py`**

Thay cả hàm `brands`:

```python
def brands(conn):
    """Số SKU ĐANG CÓ và tiền vốn tồn kho theo hãng. SKU đã rời không đếm.

    Hãng trống trong Excel gom vào "Chưa phân loại" thay vì bị bỏ đi — nếu bỏ,
    tổng các hãng sẽ không khớp tổng SKU và không ai tìm ra phần chênh ở đâu.

    `stock_value` dùng CÙNG công thức với `stock.summary()`: ROUND từng dòng
    rồi SUM. Hai chỗ lệch nhau thì tổng trên màn hình không bằng tổng các hãng
    cộng lại, và đó là loại sai không ai tra ra được.
    """
    return _rows(conn, """
        SELECT COALESCE(NULLIF(TRIM(brand), ''), 'Chưa phân loại') AS brand,
               COUNT(*)                                            AS total,
               CAST(SUM(ROUND(COALESCE(price_nk_vnd, 0)
                              * COALESCE(stock_total, 0))) AS INTEGER)
                                                                   AS stock_value
        FROM products
        WHERE is_present = 1
        GROUP BY 1
        ORDER BY total DESC, brand
    """)
```

- [ ] **Step 9: Chạy toàn bộ Python**

Run: `python -m unittest discover -s tests`
Expected: PASS

- [ ] **Step 10: Commit**

```bash
git add app/stock.py app/overview.py tests/helpers.py tests/test_stock_api.py tests/test_tong_quan.py
git commit -m "stock+overview: giá trị tồn kho theo hãng và tổng, ROUND từng dòng"
```

---

## Task 2: Backend — sắp xếp tồn kho theo hãng

**Files:**
- Modify: `app/stock.py` (hằng `ORDERS`)
- Test: `tests/test_ton_kho.py`

**Interfaces:**
- Consumes: `stock.list_stock(conn, q, order, direction, limit, offset)` — chữ ký không đổi
- Produces: `stock.ORDERS` nhận thêm khoá `"brand"` → cột `brand`

- [ ] **Step 1: Viết test đỏ**

Thêm vào cuối `tests/test_ton_kho.py`, trước `if __name__`. Bổ sung import nào còn thiếu ở đầu file (`shutil`, `tempfile`, `Path`, `clone`, `db`, `stock`, `make_workbook`, `sku`, `STOCK_HEADERS`):

```python
class TestSapXepTheoHang(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [
            sku("A-1", brand="Tengen",  **{"Miền bắc": 1, "Tổng": 1}),
            sku("B-2", brand="Megmeet", **{"Miền bắc": 2, "Tổng": 2}),
            sku("C-3", brand="Shizuma", **{"Miền bắc": 3, "Tổng": 3}),
        ], extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_sap_theo_hang_tang_dan(self):
        r = stock.list_stock(self.conn, order="brand", direction="asc")
        self.assertEqual([i["brand"] for i in r["items"]],
                         ["Megmeet", "Shizuma", "Tengen"])
        self.assertEqual(r["order"], "brand")

    def test_sap_theo_hang_giam_dan(self):
        r = stock.list_stock(self.conn, order="brand", direction="desc")
        self.assertEqual([i["brand"] for i in r["items"]],
                         ["Tengen", "Shizuma", "Megmeet"])

    def test_order_la_chuoi_la_thi_ve_total(self):
        """Chống injection: mọi chuỗi lạ rơi về 'total', không ghép vào SQL."""
        r = stock.list_stock(self.conn, order="brand; DROP TABLE products")
        self.assertEqual(r["order"], "total")
```

- [ ] **Step 2: Chạy, xác nhận đỏ**

Run: `python -m unittest tests.test_ton_kho -v`
Expected: FAIL — `order` rơi về `total`, thứ tự hãng sai

- [ ] **Step 3: Sửa `app/stock.py`**

```python
ORDERS = {"total": "stock_total", "mb": "stock_mb", "mn": "stock_mn",
          "model": "model", "brand": "brand"}
```

- [ ] **Step 4: Chạy, xác nhận xanh**

Run: `python -m unittest tests.test_ton_kho -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stock.py tests/test_ton_kho.py
git commit -m "stock: sắp xếp danh sách tồn kho theo hãng"
```

---

## Task 3: Drum không cố định số mặt

**Files:**
- Modify: `frontend/src/cockpit/Drum.tsx`
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Produces:
  - `export type FaceId = string`
  - `export interface Face { id: FaceId; label: string; count?: number; tone?: 'warn' | 'err'; node: ReactNode }`
  - `export function Drum({ faces, at, onSpin }: { faces: Face[]; at: FaceId; onSpin: (id: FaceId) => void })`
  - `export const FAR_DIST = 3`, `export const FADE_FROM = 5`
  - KHÔNG còn export `SLOTS`, `Slot`, `clampSlot`

- [ ] **Step 1: Viết test đỏ**

Thêm vào cuối `frontend/src/test/app.test.tsx`:

```tsx
import { Drum, type Face } from '@/cockpit/Drum'

function faces(n: number): Face[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `f${i}`, label: `Mặt ${i}`, node: <p>noi dung {i}</p>,
  }))
}

describe('Trống xoay không cố định số mặt', () => {
  it('vẽ đúng số mặt được truyền vào, không phải sáu', () => {
    render(<Drum faces={faces(4)} at="f0" onSpin={() => {}} />)
    expect(screen.getAllByRole('button', { name: /^Mặt/ })).toHaveLength(4)
  })

  it('với bốn mặt thì KHÔNG mặt nào bị ẩn', () => {
    // Ngưỡng cũ `dist >= 3` nuốt mất mặt cuối của dãy bốn: đứng ở mặt 0 thì
    // mặt 3 cách đúng 3 nấc. Lỗi này không có triệu chứng nào ngoài việc
    // panel biến mất, nên nó cần một bài test của riêng nó.
    const { container } = render(<Drum faces={faces(4)} at="f0" onSpin={() => {}} />)
    expect(container.querySelectorAll('.face[data-far="1"]')).toHaveLength(0)
  })

  it('với sáu mặt thì luật mờ vẫn bật như cũ', () => {
    const { container } = render(<Drum faces={faces(6)} at="f0" onSpin={() => {}} />)
    expect(container.querySelectorAll('.face[data-far="1"]').length).toBeGreaterThan(0)
  })

  it('mũi tên phải không đẩy ra ngoài mảng', async () => {
    const spun: string[] = []
    render(<Drum faces={faces(2)} at="f1" onSpin={(id) => spun.push(id)} />)
    await userEvent.keyboard('{ArrowRight}')
    expect(spun).toEqual(['f1'])
  })

  it('một mặt duy nhất: hai phím mũi tên đều đứng yên', async () => {
    const spun: string[] = []
    render(<Drum faces={faces(1)} at="f0" onSpin={(id) => spun.push(id)} />)
    await userEvent.keyboard('{ArrowLeft}{ArrowRight}')
    expect(spun).toEqual(['f0', 'f0'])
  })

  it('id không tồn tại thì mặt đầu tiên ra trước, không render rỗng', () => {
    const { container } = render(
      <Drum faces={faces(3)} at="khong-co-that" onSpin={() => {}} />)
    expect(container.querySelector('.face.is-front')).not.toBeNull()
    expect(container.querySelector('.face.is-front')?.getAttribute('data-slot')).toBe('0')
  })
})
```

- [ ] **Step 2: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run src/test/app.test.tsx -t "Trống xoay không cố định"`
Expected: FAIL — `Face` không có `id`

- [ ] **Step 3: Viết lại phần đầu `Drum.tsx`**

Thay khối từ comment mở file tới hết `clampSlot`:

```tsx
/** Trống xoay N mặt.
 *
 *  Mắt người dùng nằm ở TÂM vòng cung, không phải ở ngoài nhìn vào:
 *
 *      translateZ(P) rotateY(θ) translateZ(-R)      với R = P
 *
 *  Đi tới vị trí mắt, xoay quanh chính mắt, rồi lùi ra R. Vì R = P nên mặt
 *  trước rơi đúng mặt phẳng màn hình: hệ số phóng bằng 1,000 và chữ vẽ 1:1,
 *  không nội suy pixel.
 *
 *  ## Vị trí là thứ tự trong mảng
 *
 *  Drum KHÔNG biết trước có bao nhiêu mặt. Vị trí của một mặt là chỉ số của
 *  nó trong `faces`, biên xoay là `0 … faces.length - 1`. Thêm một mặt là
 *  thêm một phần tử vào mảng, không sửa gì trong file này.
 *
 *  Mặt định danh bằng `id` chữ chứ không phải chỉ số, vì `at` là trạng thái
 *  sống: nếu nó là số 3 mà danh sách mặt đổi thì số 3 âm thầm trỏ sang mặt
 *  khác và không có gì báo. Một id thì hoặc tìm thấy, hoặc không.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { SizeDial } from './SizeDial'
import './drum.css'

export type FaceId = string

export interface Face {
  id: FaceId
  /** Nhãn cho thanh điều hướng và cho screen reader */
  label: string
  /** Số đếm hiện cạnh nhãn; bỏ qua nếu không có */
  count?: number
  tone?: 'warn' | 'err'
  node: ReactNode
}

/** Mặt cách từng này nấc trở lên thì mờ hẳn. */
export const FAR_DIST = 3

/** Luật mờ chỉ bật từ dãy này trở lên.
 *
 *  Khoảng cách lớn nhất trong dãy n mặt là n-1. Dãy bốn mặt có khoảng cách
 *  lớn nhất đúng bằng FAR_DIST, nên không ngưỡng cố định nào vừa ẩn được mặt
 *  xa vừa giữ được mặt cuối. Dãy ngắn thì mặt xa nhất vẫn nằm trong khung
 *  nhìn — ẩn nó là mất thông tin, không phải giảm nhiễu. */
export const FADE_FROM = 5

interface Props {
  faces: Face[]
  at: FaceId
  onSpin: (id: FaceId) => void
}
```

- [ ] **Step 4: Viết lại thân `Drum`**

Thay từ `export function Drum(` tới hết `const onNav`:

```tsx
export function Drum({ faces, at, onSpin }: Props) {
  const rig = useRef<HTMLDivElement>(null)
  const [sizing, setSizing] = useState(false)
  const [blown, setBlown] = useState(false)

  // `at` không khớp mặt nào thì về mặt đầu. Xảy ra thật khi danh sách mặt đổi
  // lúc chạy; render rỗng thì người dùng thấy một trống trắng và không có
  // đường nào thoát ra.
  const found = faces.findIndex((f) => f.id === at)
  const cur = found >= 0 ? found : 0
  const fades = faces.length >= FADE_FROM

  const goTo = useCallback((i: number) => {
    const j = Math.max(0, Math.min(faces.length - 1, i))
    const f = faces[j]
    if (f) onSpin(f.id)
  }, [faces, onSpin])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ||
                 el.tagName === 'SELECT' || el.isContentEditable)) return
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1) }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cur, goTo])

  const onFaceClick = useCallback((i: number, e: React.MouseEvent) => {
    if (i === cur) return
    if ((e.target as HTMLElement).closest('button, a, input, select, [role="button"]')) return
    goTo(i)
  }, [cur, goTo])

  const onNav = useCallback((i: number) => {
    if (i !== cur) { goTo(i); return }
    setBlown((v) => !v)
  }, [cur, goTo])
```

- [ ] **Step 5: Sửa JSX**

Ba chỗ. Thuộc tính `--spin`:

```tsx
        style={{ ['--spin' as string]: `calc(${cur} * var(--ANG))` }}
```

Vòng vẽ mặt:

```tsx
          {faces.map((f, i) => {
            const dist = Math.abs(i - cur)
            return (
              <div
                key={f.id}
                className={`face ${dist === 0 ? 'is-front' : ''}`}
                style={{ ['--slot' as string]: i, zIndex: 10 - dist }}
                data-near={dist === 1 ? '1' : '0'}
                data-far={fades && dist >= FAR_DIST ? '1' : '0'}
                data-slot={i}
                inert={blown && dist !== 0}
                onClick={(e) => onFaceClick(i, e)}
              >
                {f.node}
              </div>
            )
          })}
```

Thanh điều hướng:

```tsx
          {faces.map((f, i) => (
            <button
              key={f.id}
              type="button"
              className={`dnav ${i === cur ? 'is-on' : ''} ${
                i === cur && blown ? 'is-blown' : ''}`}
              onClick={() => onNav(i)}
              aria-current={i === cur ? 'true' : undefined}
              aria-expanded={i === cur ? blown : undefined}
            >
              {f.label}
              {f.count !== undefined && (
                <b className={f.tone ? `dnav__n--${f.tone}` : undefined}>{f.count}</b>
              )}
            </button>
          ))}
```

- [ ] **Step 6: Chạy test Drum**

Run: `cd frontend && npx vitest run src/test/app.test.tsx -t "Trống xoay không cố định"`
Expected: PASS (bài khác còn đỏ vì `App.tsx` chưa đổi — Task 4 dọn)

- [ ] **Step 7: Commit**

```bash
git add frontend/src/cockpit/Drum.tsx frontend/src/test/app.test.tsx
git commit -m "drum: vị trí là thứ tự trong mảng, mặt định danh bằng id, sửa ngưỡng mờ"
```

---

## Task 4: App.tsx — bốn mặt

**Files:**
- Modify: `frontend/src/app/App.tsx`
- Modify: `frontend/src/features/overview/OverviewPanel.tsx` (chữ ký prop)
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Consumes: `Face`, `FaceId`, `Drum` từ Task 3; `IssueSheet`, `IssueKind` từ Task 5
- Produces: bốn mặt id `'overview' | 'results' | 'history' | 'stock'`; `OverviewPanel` nhận `onOpenIssue: (kind: 'price' | 'dup') => void` thay cho `onGo`

**Ghi chú thứ tự:** Task 4 tham chiếu `IssueSheet` của Task 5. Làm Task 4 trước thì `tsc` đỏ tới khi Task 5 xong — đó là trạng thái mong đợi, không phải lỗi.

- [ ] **Step 1: Sửa import và state**

```tsx
import { Drum, type Face, type FaceId } from '@/cockpit/Drum'
import { IssueSheet, type IssueKind } from '@/features/issues/IssueSheet'
```

Gỡ hai dòng import `MissingPricePanel` và `DuplicatesPanel`.

```tsx
  const [at, setAt] = useState<FaceId>('overview')
  const [issue, setIssue] = useState<IssueKind | null>(null)
  const spin = useCallback((id: FaceId) => setAt(id), [])
```

- [ ] **Step 2: Thay bốn chỗ dùng số trần**

```tsx
  useEffect(() => {
    if (multi) return
    if (s.active && !wasActive.current) setAt('results')
    if (!s.active && wasActive.current) setAt('overview')
    wasActive.current = s.active
  }, [s.active, multi])

  const toggleMulti = useCallback((on: boolean) => {
    setMulti(on)
    setAt(on ? 'results' : 'overview')
    if (on) s.setQuery('')
    else lk.clear()
  }, [s, lk])

  const runLookup = useCallback(() => { setAt('results'); void lk.run() }, [lk])

  const clearResults = useCallback(() => {
    if (multi) lk.clear()
    else s.reset()
    setAt('overview')
  }, [multi, lk, s])
```

- [ ] **Step 3: Thay mảng `faces`**

```tsx
  const faces: Face[] = [
    { id: 'overview', label: 'Tổng quan',
      node: <OverviewPanel onOpenIssue={setIssue} /> },
    { id: 'results',
      label: multi ? 'Nhiều mã' : 'Kết quả',
      count: multi ? (lk.result?.items.length ?? lk.codes.length) : s.total,
      node: multi ? (
        <LookupPanel
          codes={lk.codes} result={lk.result} loading={lk.loading}
          error={lk.error} onRun={runLookup} onOpen={setOpenSku}
          onClear={clearResults} onExport={exportLookup} tick={tickLookup}
        />
      ) : (
        <ResultsPanel
          query={s.debQuery} active={s.active} items={s.items} total={s.total}
          loading={s.loading} more={s.more} error={s.error}
          onMore={s.loadMore} onOpen={setOpenSku} onClear={clearResults}
          onExport={exportSearch} tick={tickSearch}
        />
      ) },
    { id: 'history', label: 'Lịch sử',
      node: <HistoryPanel /> },
    { id: 'stock', label: 'Tồn kho', count: overview?.stock?.skus ?? 0,
      node: <StockPanel onOpen={setOpenSku} /> },
  ]
```

`spin` không còn ai gọi sau thay đổi này — gỡ luôn nếu `tsc` báo không dùng.

- [ ] **Step 4: Gắn lớp nổi cạnh `ProductCard`**

Ngay dưới chỗ render `ProductCard`:

```tsx
      {issue && <IssueSheet kind={issue} onOpen={setOpenSku}
                            onClose={() => setIssue(null)} />}
```

- [ ] **Step 5: Sửa chữ ký `OverviewPanel`**

Gỡ `import type { Slot } from '@/cockpit/Drum'`. Đổi:

```tsx
export function OverviewPanel({ onOpenIssue }: {
  onOpenIssue: (kind: 'price' | 'dup') => void
}) {
```

Hai nút cảnh báo: `onClick={() => onGo(-1)}` → `onClick={() => onOpenIssue('price')}`; `onClick={() => onGo(-2)}` → `onClick={() => onOpenIssue('dup')}`.

- [ ] **Step 6: Viết test bốn mặt**

```tsx
describe('Bốn mặt', () => {
  it('thanh điều hướng liệt kê đúng bốn khung', async () => {
    render(<App />)
    await screen.findByRole('button', { name: /Tổng quan/ })
    for (const t of ['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho']) {
      expect(screen.getByRole('button', { name: new RegExp(t) })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: /Thiếu giá/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /^Trùng mã$/ })).toBeNull()
  })
})
```

- [ ] **Step 7: Chạy typecheck**

Run: `cd frontend && npx tsc -b --pretty false`
Expected: chỉ còn lỗi "cannot find module IssueSheet" — Task 5 dọn

- [ ] **Step 8: Commit**

```bash
git add frontend/src/app/App.tsx frontend/src/features/overview/OverviewPanel.tsx frontend/src/test/app.test.tsx
git commit -m "app: bốn mặt định danh bằng id, hai cảnh báo rời khỏi trống"
```

---

## Task 5: IssueSheet — lớp nổi cảnh báo

**Files:**
- Create: `frontend/src/features/issues/IssueSheet.tsx`
- Create: `frontend/src/features/issues/issues.css`
- Delete: `frontend/src/features/issues/MissingPricePanel.tsx`
- Delete: `frontend/src/features/issues/DuplicatesPanel.tsx`
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Consumes: `api.missingPrice(limit, offset)`, `api.duplicates()` — backend không đổi
- Produces: `export type IssueKind = 'price' | 'dup'`; `export function IssueSheet({ kind, onOpen, onClose }: { kind: IssueKind; onOpen: (sku: number) => void; onClose: () => void })`

- [ ] **Step 1: Viết test đỏ**

```tsx
describe('Lớp nổi cảnh báo', () => {
  it('bấm thẻ Chưa có Giá List mở danh sách, trống KHÔNG xoay', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: /Chưa có Giá List/ }))
    expect(await screen.findByRole('dialog', { name: /Thiếu Giá List/ })).toBeInTheDocument()
    // Nút Tổng quan vẫn là khung đang mở: lớp nổi không đụng tới trống.
    expect(screen.getByRole('button', { name: /Tổng quan/ }))
      .toHaveAttribute('aria-current', 'true')
  })

  it('Esc đóng lớp nổi', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: /Trùng mã/ }))
    await screen.findByRole('dialog', { name: /Trùng mã/ })
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: /Trùng mã/ })).toBeNull()
  })

  it('số đếm bằng 0 vẫn mở và nói rõ là không có gì', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: /Trùng mã/ }))
    const box = await screen.findByRole('dialog', { name: /Trùng mã/ })
    expect(box.textContent).toMatch(/Không dòng nào bị bỏ qua|dòng/)
  })
})
```

- [ ] **Step 2: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run src/test/app.test.tsx -t "Lớp nổi"`
Expected: FAIL — không có module `IssueSheet`

- [ ] **Step 3: Viết `issues.css`**

```css
/* Lớp nổi cảnh báo. Dùng lại .scrim của card SKU nên chỉ cần khung trong.
 *
 *  Nền ĐỤC, không theo thanh Trong suốt: đây là mặt nằm đè lên một mặt khác,
 *  độ trong cộng dồn hai lần thì chữ nằm thẳng trên panel phía dưới. Cùng lý
 *  do mà card chi tiết SKU tự ghim về đục.
 */
.isheet {
  position: relative;
  width: min(560px, calc(100vw - 48px));
  max-height: min(70vh, 640px);
  display: flex; flex-direction: column; overflow: hidden;
  border-radius: 14px;
  background: var(--surface); border: 1px solid var(--line-2);
  box-shadow: 0 18px 50px rgb(45 20 45 / .28), 0 2px 6px rgb(45 20 45 / .18);
  animation: isheet-in .2s var(--ease);
}
[data-theme='dark'] .isheet {
  box-shadow: 0 18px 50px rgb(0 0 0 / .62), 0 2px 6px rgb(0 0 0 / .45);
}
@keyframes isheet-in {
  from { opacity: 0; transform: translateY(10px) scale(.985); }
  to   { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) { .isheet { animation: none; } }

.isheet .panel {
  height: 100%; min-height: 0;
  background: none; border: none; box-shadow: none;
}
.isheet .panel::after { display: none; }

.isheet__x {
  position: absolute; right: 12px; top: 12px; z-index: 2;
  display: grid; place-items: center; width: 24px; height: 24px;
  border-radius: 7px; cursor: pointer; color: var(--tx-3);
  background: var(--raise); border: 1px solid var(--line);
}
.isheet__x:hover { color: var(--tx); border-color: var(--line-2); }
```

- [ ] **Step 4: Viết `IssueSheet.tsx`**

```tsx
/** Hai danh sách cần xử lý, nổi đè lên trống xoay.
 *
 *  Trước đây chúng là hai mặt của trống. Việc thường ngày giờ là tồn kho và
 *  hai danh sách dọn dữ liệu này không đáng chiếm hai mặt — nhưng cũng không
 *  xoá được: cảnh báo trùng mã là kênh DUY NHẤT báo rằng Excel có dòng bị
 *  clone bỏ qua. `model_norm` là UNIQUE nên trong DB vĩnh viễn không có dòng
 *  trùng nào; con số thật chỉ nằm trong `run_warnings`.
 */
import { useCallback, useEffect, useState } from 'react'
import { X } from '@phosphor-icons/react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, LoadMore, Note, Row } from '@/components/List'
import { brandVar } from '@/services/brands'
import { count, pct, when } from '@/services/format'
import type { Duplicates, MissingItem } from '@/services/types'
import './issues.css'

export type IssueKind = 'price' | 'dup'

const PAGE = 40
const TITLE: Record<IssueKind, string> = { price: 'Thiếu Giá List', dup: 'Trùng mã' }

/** Lấy số dòng đã thắng ra khỏi câu cảnh báo "Trùng với dòng 1198, ...". */
function winner(detail: string | null): string {
  const m = detail?.match(/dòng\s+(\d+)/i)
  return m ? m[1] : '—'
}

export function IssueSheet({ kind, onOpen, onClose }: {
  kind: IssueKind
  onOpen: (sku: number) => void
  onClose: () => void
}) {
  const { overview, dataVersion } = useApp()
  const [items, setItems] = useState<MissingItem[]>([])
  const [total, setTotal] = useState(0)
  const [dup, setDup] = useState<Duplicates | null>(null)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (offset: number) => {
    try {
      if (kind === 'price') {
        const r = await api.missingPrice(PAGE, offset)
        setTotal(r.total)
        setItems((prev) => (offset === 0 ? r.items : [...prev, ...r.items]))
      } else {
        const r = await api.duplicates()
        setDup(r); setTotal(r.count)
      }
      setError(null)
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally { setLoading(false); setMore(false) }
  }, [kind])

  useEffect(() => { setLoading(true); void load(0) }, [load, dataVersion])

  // Esc đóng. Chặn lan lên trên để nó không đồng thời xoá ô tìm kiếm.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const onScrim = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose()
  }, [onClose])

  const sum = overview?.missing_price
  const top = sum?.by_brand[0]
  const worst = sum?.by_brand.find((b) => b.missing === b.total)

  return (
    <div className="scrim is-on" onClick={onScrim} role="presentation">
      <div className="isheet" role="dialog" aria-modal="true" aria-label={TITLE[kind]}>
        <button type="button" className="isheet__x" onClick={onClose} aria-label="Đóng">
          <X size={13} weight="bold" />
        </button>

        <section className="panel">
          <div className="panel__hd">
            <h2 className="panel__t">{TITLE[kind]}</h2>
            <span className={`panel__n panel__n--${kind === 'price' ? 'warn' : 'err'}`}>
              {count(total)}
            </span>
            <span className="panel__sub">
              {kind === 'price'
                ? (overview ? pct(total, overview.totals.total) + ' danh mục' : '')
                : (dup?.started_at ? when(dup.started_at) : 'lần clone gần nhất')}
            </span>
          </div>

          <div className="panel__bd">
            {loading && <Spinner />}
            {!loading && error && <ErrorState message={error} onRetry={() => void load(0)} />}

            {!loading && !error && kind === 'price' && items.length === 0 && (
              <Empty>Mọi SKU đang có đều đã có Giá List.</Empty>
            )}

            {!loading && !error && kind === 'price' && items.length > 0 && (
              <>
                <ListHead left="SKU" right="Hãng" />
                <div className="lst">
                  {items.map((it) => (
                    <Row
                      key={it.sku_id}
                      color={`var(${brandVar(it.brand)})`}
                      title={it.model}
                      sub={it.product_name || it.series}
                      value={it.brand ?? '—'}
                      onClick={() => onOpen(it.sku_id)}
                    />
                  ))}
                </div>
                <LoadMore
                  left={total - items.length}
                  busy={more}
                  onClick={() => { setMore(true); void load(items.length) }}
                />
                {/* Con số 124 tự nó không nói gì. Biết nó dồn vào đâu mới biết làm gì. */}
                {top && (
                  <Note tone="warn">
                    {count(top.missing)} trong số {count(total)} là {top.brand}
                    {top.missing / top.total > .4 && `, gần một nửa hãng này`}.
                    {worst && worst.brand !== top.brand &&
                      ` ${worst.brand} thiếu cả ${worst.total} trên ${worst.total}.`}
                  </Note>
                )}
              </>
            )}

            {!loading && !error && kind === 'dup' && dup && dup.items.length === 0 && (
              <Empty>
                Không dòng nào bị bỏ qua ở lần clone gần nhất.<br />
                Mọi mã trong Excel đều là duy nhất.
              </Empty>
            )}

            {!loading && !error && kind === 'dup' && dup && dup.items.length > 0 && (
              <>
                <ListHead left="Dòng bị bỏ qua" right="Trùng với" />
                <div className="lst">
                  {dup.items.map((d) => (
                    <Row
                      key={d.id}
                      title={`dòng ${d.excel_row ?? '—'}`}
                      sub={d.model}
                      value={`dòng ${winner(d.detail)}`}
                      tone="err"
                    />
                  ))}
                </div>
                {/* Đây là loại lỗi tool không tự chữa được, nên phải nói rõ ai chữa. */}
                <Note tone="err">
                  Dòng trên thắng, dòng dưới bị bỏ qua. {count(dup.items.length)} dòng
                  này cần sửa trong Excel, tool chỉ đọc nên không tự xử lý được.
                </Note>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Xoá hai file panel cũ**

```bash
git rm frontend/src/features/issues/MissingPricePanel.tsx
git rm frontend/src/features/issues/DuplicatesPanel.tsx
```

- [ ] **Step 6: Dọn test cũ**

Trong `app.test.tsx`, gỡ mọi bài xoay tới mặt `Thiếu giá` / `Trùng mã` bằng thanh điều hướng hoặc phím mũi tên. Bài nào kiểm nội dung danh sách thì đổi sang mở lớp nổi trước bằng `userEvent.click` lên thẻ trong Tổng quan.

- [ ] **Step 7: Chạy Vitest và tsc**

Run: `cd frontend && npx tsc -b --pretty false && npx vitest run`
Expected: PASS toàn bộ

- [ ] **Step 8: Commit**

```bash
git add -A frontend/src/features/issues frontend/src/test/app.test.tsx
git commit -m "issues: hai cảnh báo thành lớp nổi, gỡ hai panel khỏi trống"
```

---

## Task 6: Tổng quan bento

**Files:**
- Modify: `frontend/src/features/overview/OverviewPanel.tsx`
- Modify: `frontend/src/features/overview/overview.css`
- Modify: `frontend/src/services/format.ts` (thêm `money`)
- Modify: `frontend/src/services/types.ts`
- Modify: `frontend/src/test/fixtures.ts`
- Create: `frontend/src/test/dinh-dang.test.ts`
- Test: `frontend/src/test/app.test.tsx`, `tests/test_giao_dien.py`

**Interfaces:**
- Consumes: `overview.brands[].stock_value`, `overview.stock.value_total` từ Task 1
- Produces: `export function money(v: number | null | undefined): string`

- [ ] **Step 1: Viết test đỏ cho `money`**

Tạo `frontend/src/test/dinh-dang.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { money } from '@/services/format'

describe('money', () => {
  it('từ một tỷ trở lên rút về tỷ', () => {
    expect(money(12038894786)).toBe('12,04 tỷ')
    expect(money(1000000000)).toBe('1 tỷ')
  })
  it('từ một triệu tới dưới một tỷ rút về tr', () => {
    expect(money(950500000)).toBe('950,5 tr')
    expect(money(1000000)).toBe('1 tr')
  })
  it('dưới một triệu ghi đủ số', () => {
    expect(money(999999)).toBe('999.999')
    expect(money(0)).toBe('0')
  })
  it('trống là gạch ngang, KHÔNG phải 0', () => {
    expect(money(null)).toBe('—')
    expect(money(undefined)).toBe('—')
  })
})
```

- [ ] **Step 2: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run src/test/dinh-dang.test.ts`
Expected: FAIL — `money` chưa tồn tại

- [ ] **Step 3: Thêm `money` vào `format.ts`**

```ts
/** Tiền đồng rút gọn cho ô bento.
 *
 *  Ô bento rộng chừng 150px; 12.038.894.786 tràn ra ngoài và không ai đọc
 *  mười một chữ số để so hai hãng. Số đầy đủ luôn nằm trong `title` của ô.
 *
 *  null/undefined trả '—' chứ không phải '0': hãng không có tồn kho khác hẳn
 *  hãng có tồn trị giá không đồng. Cùng phân biệt mà panel Tồn kho giữ giữa
 *  ô trống và số 0.
 */
export function money(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—'
  const n = Number(v)
  if (!Number.isFinite(n)) return '—'
  if (Math.abs(n) >= 1e9) return `${nf2.format(n / 1e9)} tỷ`
  if (Math.abs(n) >= 1e6) return `${nf2.format(n / 1e6)} tr`
  return nf0.format(n)
}
```

- [ ] **Step 4: Chạy, xác nhận xanh**

Run: `cd frontend && npx vitest run src/test/dinh-dang.test.ts`
Expected: PASS

- [ ] **Step 5: Sửa `types.ts` và `fixtures.ts`**

`types.ts`:

```ts
export interface BrandCount {
  brand: string
  total: number
  /** Tiền vốn tồn kho của hãng: giá NK (VND) × Tổng SL tồn. */
  stock_value: number
}
```

Trong `interface Overview`:

```ts
  stock: { skus: number; total_mb: number; total_mn: number; value_total: number }
```

`fixtures.ts` — thay mảng `brands` của fixture overview và thêm `value_total`:

```ts
  brands: [
    { brand: 'Tengen', total: 1270, stock_value: 7717055279 },
    { brand: 'Shizuma', total: 247, stock_value: 1817431244 },
    { brand: 'Megmeet', total: 76, stock_value: 2504408263 },
    { brand: 'Hao Phuong', total: 5, stock_value: 0 },
  ],
```

Trong khoá `stock:` của fixture overview thêm `value_total: 12038894786`.

- [ ] **Step 6: Viết test đỏ cho bento**

```tsx
describe('Bento Tổng quan', () => {
  it('ô tổng hiện giá trị tồn kho rút gọn', async () => {
    render(<App />)
    expect(await screen.findByText('12,04 tỷ')).toBeInTheDocument()
  })

  it('hãng không có tồn hiện gạch ngang, không phải 0 tỷ', async () => {
    render(<App />)
    const tile = (await screen.findByText('Hao Phuong')).closest('.btile')
    expect(tile?.textContent).toContain('—')
    expect(tile?.textContent).not.toContain('0 tỷ')
  })

  it('số đầy đủ nằm trong title để rê chuột đọc được', async () => {
    render(<App />)
    const v = await screen.findByText('12,04 tỷ')
    expect(v.getAttribute('title')).toMatch(/12\.038\.894\.786/)
  })
})
```

- [ ] **Step 7: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run src/test/app.test.tsx -t "Bento"`
Expected: FAIL — không tìm thấy `12,04 tỷ`

- [ ] **Step 8: Viết lại `OverviewPanel`**

Import và destructuring:

```tsx
import { useApp } from '@/app/store'
import { Spinner } from '@/components/Bits'
import { brandVar } from '@/services/brands'
import { count, money, num, when } from '@/services/format'
import { runSummary } from '@/services/runStatus'
import './overview.css'
```

```tsx
  const { brands, latest_run: run, missing_price: miss,
          duplicates: dup, stock } = overview
  const top = miss.by_brand[0]
```

Thay toàn bộ `<div className="panel__bd">…</div>`:

```tsx
      <div className="panel__bd">
        <div className="bento">
          <div className="btile btile--sum">
            <p className="btile__k">Tổng giá trị tồn kho</p>
            <p className="btile__big mono" title={`${num(stock?.value_total ?? 0)} VNĐ`}>
              {money(stock?.value_total)}
            </p>
            <p className="btile__sub">
              {count(stock?.skus ?? 0)} SKU ·{' '}
              {count((stock?.total_mb ?? 0) + (stock?.total_mn ?? 0))} sản phẩm
            </p>
          </div>

          {brands.map((b) => (
            <div className="btile btile--brand" key={b.brand}
                 style={{ ['--bc' as string]: `var(${brandVar(b.brand)})` }}>
              <p className="btile__k"><i aria-hidden="true" />{b.brand}</p>
              <p className="btile__v mono">{count(b.total)} mã</p>
              <p className="btile__m mono" title={`${num(b.stock_value)} VNĐ`}>
                {b.stock_value ? money(b.stock_value) : '—'}
              </p>
            </div>
          ))}

          <button
            type="button" className="btile btile--alert"
            style={{ ['--ac' as string]: 'var(--warn)' }}
            onClick={() => onOpenIssue('price')}
          >
            <span className="btile__n mono">{count(miss.count)}</span>
            <span className="btile__b">
              <span className="btile__t">Chưa có Giá List</span>
              <span className="btile__d">
                {top
                  ? `${count(top.missing)} dòng là ${top.brand}${
                      top.missing / top.total > .4 ? ', gần một nửa hãng này' : ''}`
                  : 'mọi SKU đều đã có giá'}
              </span>
            </span>
          </button>

          <button
            type="button" className="btile btile--alert"
            style={{ ['--ac' as string]: 'var(--err)' }}
            onClick={() => onOpenIssue('dup')}
          >
            <span className="btile__n mono">{count(dup.count)}</span>
            <span className="btile__b">
              <span className="btile__t">Trùng mã</span>
              <span className="btile__d">
                {dup.count ? 'bị bỏ qua ở lần clone gần nhất' : 'không có dòng nào bị bỏ qua'}
              </span>
            </span>
          </button>

          <div className="btile btile--strip">
            <span className="ostrip__dot" aria-hidden="true" />
            <span>Clone <b>{run ? when(run.started_at) : '—'}</b></span>
            <span>{run ? runSummary(run) : 'chưa có lần chạy nào'}</span>
          </div>
        </div>
      </div>
```

- [ ] **Step 9: Viết lại `overview.css`**

Xoá các khối `.ogrp*`, `.oarc*`, `.bcard*`, `.oalerts`, `.acard*`, `.ostrip` (giữ `.ostrip__dot`). Thêm:

```css
/* Lưới bento.
 *
 *  Bốn cột, ô tổng chiếm 2×2. Thẻ hãng TỰ CHẢY — mỗi thẻ một ô, không thẻ
 *  nào có `nth-child` riêng. Đây là điểm khác vòng cung cũ: vòng cung chép
 *  cứng bốn góc xoay, nên hãng thứ năm xuất hiện trong Excel là nằm thẳng
 *  giữa bốn thẻ nghiêng. Lưới thì hãng thứ năm xuống hàng dưới, xong.
 *
 *  KHÔNG ô nào được đặt `max-width` cố định — đó chính là thứ đã khoá vòng
 *  cung ở đúng bốn thẻ. `test_luoi_bento_khong_khoa_so_o` canh chỗ này.
 */
.bento {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 9px; align-content: start;
}

.btile {
  position: relative; overflow: hidden; text-align: left;
  padding: 11px 12px; border-radius: 12px;
  background: var(--raise); border: 1px solid var(--line);
  font-family: inherit;
  transition: background .18s var(--ease), border-color .18s var(--ease);
  box-shadow:
    0 calc(7px * var(--lift)) calc(20px * var(--lift))
      rgb(45 20 45 / calc(.20 * var(--lift))),
    0 calc(1px * var(--lift)) calc(3px * var(--lift))
      rgb(45 20 45 / calc(.14 * var(--lift)));
}
[data-theme='dark'] .btile {
  box-shadow:
    0 calc(7px * var(--lift)) calc(22px * var(--lift))
      rgb(0 0 0 / calc(.58 * var(--lift))),
    0 calc(1px * var(--lift)) calc(3px * var(--lift))
      rgb(0 0 0 / calc(.42 * var(--lift)));
}

.btile__k {
  display: flex; align-items: center; gap: 5px;
  font-size: 10px; font-weight: 500; letter-spacing: .09em;
  text-transform: uppercase; color: var(--tx-3); white-space: nowrap;
}
.btile__k i { width: 7px; height: 7px; border-radius: 2px; background: var(--bc); flex: none; }

.btile--sum {
  grid-column: span 2; grid-row: span 2;
  display: flex; flex-direction: column; justify-content: center; gap: 4px;
  padding: 16px 18px;
}
.btile__big { font-size: 34px; font-weight: 500; letter-spacing: -1.6px; line-height: 1.05; }
.btile__sub { font-size: 10.5px; color: var(--tx-3); }

.btile--brand::after {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0;
  width: 2px; background: var(--bc);
}
.btile--brand:hover { background: var(--raise-2); border-color: var(--line-2); }
.btile__v { margin-top: 6px; font-size: 17px; font-weight: 500; letter-spacing: -.7px; }
.btile__m { font-size: 12px; color: var(--tx-2); }

.btile--alert {
  grid-column: span 2; cursor: pointer;
  display: flex; align-items: center; gap: 11px;
}
.btile--alert:hover { background: var(--raise-2); border-color: var(--ac); }
.btile__n {
  font-size: 24px; font-weight: 500; line-height: 1;
  letter-spacing: -1.2px; color: var(--ac); flex: none;
}
.btile__b { flex: 1; min-width: 0; }
.btile__t { display: block; font-size: 11.5px; font-weight: 500; color: var(--tx); }
.btile__d { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.5; color: var(--tx-3); }

.btile--strip {
  grid-column: 1 / -1;
  display: flex; align-items: center; gap: 9px; flex-wrap: wrap;
  font-size: 10.5px; color: var(--tx-3);
}
.btile--strip b { color: var(--tx-2); font-weight: 500; }
.ostrip__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ok); flex: none; }

@media (max-width: 620px) {
  .bento { grid-template-columns: repeat(2, 1fr); }
  .btile--sum { grid-column: 1 / -1; grid-row: auto; }
  .btile--alert { grid-column: 1 / -1; }
}
```

- [ ] **Step 10: Thay bài test vòng cung trong `test_giao_dien.py`**

Tìm `test_vong_cung_bon_the_khong_de_nhau`, thay cả hàm:

```python
    def test_luoi_bento_khong_khoa_so_o(self):
        """Ô bento không được có max-width cố định hay nth-child.

        Vòng cung cũ chép cứng bốn góc `nth-child` và `max-width: 230px`; hãng
        thứ năm xuất hiện trong Excel là bố cục hỏng mà không ai báo. Lưới chỉ
        đúng khi ô co giãn theo cột.
        """
        css = (ROOT / "frontend/src/features/overview/overview.css").read_text("utf-8")
        self.assertNotIn(".oarc", css, "vòng cung cũ vẫn còn trong overview.css")
        self.assertNotIn("nth-child", css, "ô bento không được đánh số thứ tự")
        for block in re.findall(r"\.btile[^{]*\{([^}]*)\}", css):
            self.assertNotIn("max-width", block,
                             "ô bento có max-width cố định — lại khoá số ô")
```

Bảo đảm file đã có `import re` và hằng `ROOT` như các bài quét nguồn khác.

- [ ] **Step 11: Chạy đủ ba bộ**

Run: `python -m unittest discover -s tests`
Run: `cd frontend && npx tsc -b --pretty false && npx vitest run`
Expected: PASS cả ba

- [ ] **Step 12: Commit**

```bash
git add frontend/src/features/overview frontend/src/services/format.ts frontend/src/services/types.ts frontend/src/test tests/test_giao_dien.py
git commit -m "tổng quan: bento, giá trị tồn kho bằng tiền, bỏ vòng cung bốn thẻ"
```

---

## Task 7: Panel Tồn kho — cột Hãng

**Files:**
- Modify: `frontend/src/features/stock/StockPanel.tsx`
- Modify: `frontend/src/features/stock/stock.css`
- Modify: `frontend/src/services/types.ts` (`StockOrder`)
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Consumes: `stock.ORDERS['brand']` từ Task 2
- Produces: `StockOrder` nhận thêm `'brand'`

- [ ] **Step 1: Viết test đỏ**

```tsx
describe('Cột Hãng trong Tồn kho', () => {
  it('hiện tên hãng thành chữ', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: /Tồn kho/ }))
    expect(await screen.findByRole('button', { name: /^Hãng/ })).toBeInTheDocument()
  })

  it('không còn tên sản phẩm dưới model', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: /Tồn kho/ }))
    await screen.findByRole('button', { name: /^Hãng/ })
    expect(document.querySelector('.stk__s')).toBeNull()
  })
})
```

- [ ] **Step 2: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run src/test/app.test.tsx -t "Cột Hãng"`
Expected: FAIL — không có nút tiêu đề `Hãng`

- [ ] **Step 3: Sửa `types.ts`**

```ts
export type StockOrder = 'total' | 'mb' | 'mn' | 'model' | 'brand'
```

- [ ] **Step 4: Sửa `StockPanel.tsx`**

`COLS`:

```tsx
const COLS: { key: StockOrder; label: string }[] = [
  { key: 'brand', label: 'Hãng' },
  { key: 'model', label: 'Model' },
  { key: 'mb', label: 'MB' },
  { key: 'mn', label: 'MN' },
  { key: 'total', label: 'Tổng' },
]
```

`sortBy` — cột chữ mặc định tăng dần:

```tsx
    else { setOrder(key); setDirection(key === 'model' || key === 'brand' ? 'asc' : 'desc') }
```

`<thead>` — gỡ ô `<th className="stk__b" aria-label="Hãng" />` (cột hãng giờ có tiêu đề thật) và sửa điều kiện căn phải:

```tsx
                  {COLS.map((c) => (
                    <th key={c.key}
                        className={c.key === 'model' || c.key === 'brand' ? '' : 'n'}
                        aria-sort={order === c.key ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}>
```

`<tbody>` — thay hai ô đầu:

```tsx
                    <td className="stk__b">
                      <i aria-hidden="true" style={{ ['--bc' as string]: `var(${brandVar(it.brand)})` }} />
                      <span className="stk__bn">{it.brand ?? '—'}</span>
                    </td>
                    <td><span className="stk__m">{it.model}</span></td>
```

- [ ] **Step 5: Sửa `stock.css`**

Xoá quy tắc `.stk__s` nếu có (không còn phần tử nào dùng). Thay quy tắc `.stk__b` bằng:

```css
/* Cột Hãng: chấm màu cộng tên. Chấm một mình không đọc được thành chữ và
   không lọt vào ảnh chụp màn hình gửi cho người khác. */
.stk__b { white-space: nowrap; }
.stk__b i {
  display: inline-block; vertical-align: middle; margin-right: 6px;
  width: 7px; height: 7px; border-radius: 2px; background: var(--bc);
}
.stk__bn { font-size: 11px; color: var(--tx-2); vertical-align: middle; }
```

- [ ] **Step 6: Chạy Vitest và tsc**

Run: `cd frontend && npx tsc -b --pretty false && npx vitest run`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add frontend/src/features/stock frontend/src/services/types.ts frontend/src/test/app.test.tsx
git commit -m "tồn kho: cột Hãng sắp xếp được, bỏ tên sản phẩm dưới model"
```

---

## Task 8: README, build, xác minh cuối

**Files:**
- Modify: `README.md`
- Modify: `web/` (sinh ra từ build, không sửa tay)

- [ ] **Step 1: Sửa README**

Bảy chỗ:

1. Sơ đồ sáu khung → bốn khung:

```
  TỔNG QUAN  ·  Kết quả  ·  Lịch sử  ·  Tồn kho
                   (4)                    (37)
```

2. `## Một màn hình, sáu khung` → `## Một màn hình, bốn khung`. "Sáu khung nằm trên một vòng cung" → "Bốn khung". Bỏ câu "**Tồn kho** là mặt thứ sáu, ở ngoài cùng bên phải."

3. "Lúc bung, năm mặt kia mang `inert`" → "ba mặt kia".

4. Mục `### Tổng quan`: thay ba nhóm bằng mô tả bento — ô tổng giá trị tồn kho chiếm góc trái, thẻ hãng có số model và tiền, hai thẻ cảnh báo bấm ra lớp nổi, dải clone dưới cùng.

5. Hai mục `### Thiếu Giá List` và `### Trùng mã`: giữ nội dung, thêm câu mở đầu rằng chúng là lớp nổi bật ra từ thẻ trong Tổng quan, không còn là khung riêng của trống.

6. Mục `## Tồn kho`: mô tả năm cột Hãng · Model · MB · MN · Tổng; nói rõ ô lọc vẫn tìm theo cả tên sản phẩm dù tên không còn hiện.

7. Thêm mục mới sau `## Tồn kho`:

```markdown
### Giá trị tồn kho

Màn Tổng quan quy tồn kho ra tiền: **Giá NK (VND) × Tổng SL tồn**, cộng trên
mọi SKU đang có trong Excel.

Phép nhân làm tròn TỪNG DÒNG rồi mới cộng. `Giá NK (VND)` là số thực; cộng
vài trăm số dấu phẩy động rồi làm tròn ở cuối sẽ trôi vài đồng lẻ, và hai lần
mở tool có thể ra hai con số khác nhau ở hàng đơn vị.

Hãng không có ô tồn nào hiện `—`, không phải `0 tỷ`. Số rút gọn trên thẻ; rê
chuột lên nó để đọc số đầy đủ.

**`Giá NK (VND)` là cột công thức trong Excel.** Tool đọc giá trị đã tính.
Lưu file mà Excel chưa tính lại thì tiền là con số cũ — và khác với sai lệch
số lượng, sai lệch tiền không nhìn ra được bằng mắt.
```

8. Bảng `## Chạy kiểm thử`: cập nhật số test của từng file sau khi chạy thật, và tổng ở hai câu dẫn.

- [ ] **Step 2: Build lại `web/`**

```bash
cd frontend && npm run build
```

- [ ] **Step 3: Xác minh cuối**

```bash
python -m unittest discover -s tests
cd frontend && npx vitest run && npx tsc -b --pretty false
git status --short
```

Expected: cả ba bộ xanh; `git status` chỉ còn `README.md` và `web/`.

- [ ] **Step 4: Commit**

```bash
git add README.md web/
git commit -m "docs+build: bốn khung, bento, giá trị tồn kho"
```

- [ ] **Step 5: Bàn giao cho người dùng** (không tự tick)

Mở tool, kiểm bằng mắt:

- Bốn khung xoay được bằng `←` `→`, không khung nào tàng hình khi đứng ở Tổng quan.
- Ô tổng hiện đúng con số tiền; rê chuột thấy số đầy đủ.
- Bấm hai thẻ cảnh báo bật lớp nổi; `Esc` và bấm nền đóng được; trống không xoay.
- Panel Tồn kho có cột Hãng, bấm tiêu đề sắp xếp được, không còn tên sản phẩm.
- Kéo thanh Trong suốt về 0: ô bento nổi bóng lên như thẻ cũ.
