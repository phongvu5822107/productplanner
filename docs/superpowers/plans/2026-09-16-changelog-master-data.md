# Changelog mới cho Master_Data — Kế hoạch triển khai

> **Trạng thái: ĐÃ SHIP — đối soát 2026-09-18.**
> Bằng chứng: `C.TRACKED_KEYS`, `C.coerce`, 5 cột `pct_*`/`list_factor`;
> bảng `changes` trong `SCHEMA`, `cell_changes` đã biến mất;
> `history.value_at/sku_history`, `overview.recent_changes`, `db.migrate`;
> `changeLabel`/`changeTone` trong `runStatus.ts`; `setRunDetailChanges` trong mock server.
> Commit: `0ffb3ab`, `ca32e81`, `ede7197`, `92abb07`, `6f2bf07`, `8e7cb3c`.
> **Ngoại lệ:** Task 5 Step 4 (bàn giao cho người dùng) để trống theo đúng ghi chú
> "không tự làm" trong plan.


> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Changelog chỉ ghi model thêm/xoá, thay đổi của 7 cột theo dõi và tham số dòng 2, trong bảng `changes` mới thay cho `cell_changes` 617 nghìn dòng.

**Architecture:** `columns.py` nâng 5 cột từ `extra` lên cột lõi và khai báo `TRACKED_KEYS`. `clone.py` vẫn cập nhật toàn bộ gương `products` nhưng chỉ ghi log cho khoá theo dõi, sự kiện model và tham số. `db.py` dựng bảng `changes` và nâng cấp DB v1 một chiều (xoá `cell_changes`, thêm cột, điền từ `extra`, VACUUM). `history.py`/`overview.py` đọc `changes` nhưng giữ nguyên hình dạng JSON nên frontend chỉ đổi nhãn.

**Tech Stack:** Python 3.10+ stdlib + openpyxl, SQLite, React 19 + Vitest.

**Spec:** `docs/superpowers/specs/2026-09-16-changelog-master-data-design.md`

## Global Constraints

- `TRACKED_KEYS = ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff", "pct_marketing", "pct_other", "list_factor"]`; `TRACKED_KEYS ⊆ CORE_KEYS`.
- Bốn loại sự kiện, đúng chuỗi: `MODEL_ADDED`, `MODEL_REMOVED`, `VALUE`, `PARAM`. Không còn `NEW_SKU`, `CELL_UPDATE`, `GONE`, `RETURNED`.
- Hình dạng JSON trả về giữ tên trường cũ: `change_type` (= `kind`), `column_key` (= `field`), `column_label` (= `label`), `old_value`, `new_value`, `model`, `model_norm`, `changed_at`.
- Cột ngoài `TRACKED_KEYS`, `extra`, 16 cột phân quyền: cập nhật vào `products`, **không** ghi log. `MODEL_ADDED` không kèm giá trị ô.
- Trống ↔ có giá trị là một thay đổi (`old_value`/`new_value` NULL ở phía trống). So sánh bằng `to_text` (số làm tròn 6 chữ số).
- Model rời rồi quay lại → `MODEL_ADDED`, cùng `sku_id`, đếm vào `rows_new`; `rows_returned` luôn 0.
- `run_detail` trả toàn bộ, thứ tự PARAM → model → VALUE, trong nhóm theo `id`.
- Nâng cấp DB một chiều, không giữ lịch sử cũ; `SCHEMA_VERSION = 2`; `VACUUM` sau khi commit.
- `db.py` không import `clone.py` (import vòng) — `coerce` chuyển sang `columns.py`.
- Chú thích, thông báo, tên test: tiếng Việt theo phong cách hiện có.

## Ghi chú môi trường

- Repo cloud: `/home/claude/productplanner`, nhánh `changelog-master-data` (từ `main` 5497907). Test: `python3 -m unittest discover -s tests`; `cd frontend && npx tsc -b && npx vitest run && npm run build`. Stage `web/` như một khối sau build.
- Commit message tiếng Việt, đa dòng, kết bằng hai dòng attribution của session.

---

## Cấu trúc file

| File | Trách nhiệm |
|---|---|
| `app/columns.py` | 5 cột lõi mới, `TRACKED_KEYS`, `GROUPS`, `coerce` (chuyển từ clone) |
| `app/db.py` | Schema v2 (`changes`), `SCHEMA_VERSION = 2`, `migrate()` + VACUUM |
| `app/clone.py` | Log theo `TRACKED_KEYS`, sự kiện model, PARAM; import `coerce` từ columns |
| `app/history.py` | `run_detail`/`sku_history`/`value_at` đọc `changes`; bỏ `expand_*` |
| `app/overview.py` | `recent_changes` đọc `changes` |
| `frontend/src/services/{types,runStatus}.ts`, `features/history/HistoryPanel.tsx`, `features/search/ProductCard.tsx`, `test/{server,fixtures,app.test}.ts(x)` | 4 loại sự kiện |
| `tests/test_cot_theo_doi.py` (mới), `tests/test_db_migrate.py` (mới), `tests/test_clone.py`, `tests/test_clone_savepoint.py`, `tests/test_lich_su_extra.py` (xoá) | kiểm thử |
| `README.md`, `web/` | tài liệu, build |

---

### Task 1: `columns.py` — 5 cột lõi, `TRACKED_KEYS`, `coerce`

**Files:**
- Modify: `app/columns.py` (`_CORE` sau `pct_import`; `GROUPS["Giá nhập"]`; thêm `TRACKED_KEYS`; thêm `coerce`)
- Modify: `app/clone.py` (bỏ `coerce`, import từ columns)
- Test: `tests/test_cot_theo_doi.py` (mới)

**Interfaces:**
- Produces: `C.TRACKED_KEYS: list[str]`; `C.coerce(value, kind)` (cùng hành vi `clone.coerce` cũ; `clone.coerce` vẫn trỏ tới nó); 5 `Column` mới với key `pct_ship`, `pct_sales_staff`, `pct_marketing`, `pct_other`, `list_factor`, kind `num`, so theo tên.

- [x] **Step 1: Test đỏ — `tests/test_cot_theo_doi.py`**

```python
"""Bảy cột theo dõi và năm cột lõi mới rời khỏi extra."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import columns as C  # noqa: E402

NAM_COT_MOI = {
    "pct_ship": "% Chi phí vận chuyển\n(từ kho đến khách hàng)",
    "pct_sales_staff": "% Chi phí lương nhân sự trực tiếp bán hàng",
    "pct_marketing": "% Chi phí Marketing",
    "pct_other": "% Chi phí khác (dịch vụ, commission...)",
    "list_factor": "Hệ số giá list",
}


class TestCotTheoDoi(unittest.TestCase):
    def test_tracked_keys_dung_bay_cot(self):
        self.assertEqual(C.TRACKED_KEYS, ["fob_usd", "pct_import", "pct_ship",
                                          "pct_sales_staff", "pct_marketing",
                                          "pct_other", "list_factor"])

    def test_tracked_la_tap_con_cua_core(self):
        self.assertTrue(set(C.TRACKED_KEYS) <= set(C.CORE_KEYS))

    def test_nam_cot_moi_la_cot_loi_kieu_so(self):
        for key in NAM_COT_MOI:
            with self.subTest(key=key):
                col = C.CORE_BY_KEY[key]
                self.assertEqual(col.kind, "num")
                self.assertFalse(col.by_position)

    def test_nam_cot_moi_map_theo_ten_ke_ca_xuong_dong(self):
        header = ["Hãng", "Model"] + list(NAM_COT_MOI.values())
        hm = C.map_headers(header)
        for i, key in enumerate(NAM_COT_MOI, start=3):
            self.assertEqual(hm.resolved.get(key), i, key)
        self.assertEqual(hm.extra, [])

    def test_nam_cot_moi_o_nhom_gia_nhap(self):
        nhom = dict(C.GROUPS)["Giá nhập"]
        for key in NAM_COT_MOI:
            self.assertIn(key, nhom)

    def test_coerce_nam_o_columns_va_clone_dung_lai(self):
        from app import clone
        self.assertIs(clone.coerce, C.coerce)
        self.assertEqual(C.coerce("1,5", "num"), 15.0)
        self.assertIsNone(C.coerce("#N/A", "num"))
        self.assertIsNone(C.coerce("", "text"))
        self.assertEqual(C.coerce(True, "int"), 1)


if __name__ == "__main__":
    unittest.main()
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_cot_theo_doi 2>&1 | tail -3`
Expected: `AttributeError: module 'app.columns' has no attribute 'TRACKED_KEYS'` (và các lỗi tương tự).

- [x] **Step 3: Sửa `app/columns.py`**

Trong `_CORE`, ngay sau dòng `("pct_import", "Chi phí nhập khẩu", "num", None),` thêm:

```python
    # Năm cột chi phí bán hàng và hệ số giá list. Trước đây nằm trong extra;
    # nâng lên cột lõi vì chúng là đầu vào tay của người dùng và là thứ cần
    # theo dõi lịch sử (xem TRACKED_KEYS).
    ("pct_ship",           "% Chi phí vận chuyển (từ kho đến khách hàng)", "num", None),
    ("pct_sales_staff",    "% Chi phí lương nhân sự trực tiếp bán hàng",  "num", None),
    ("pct_marketing",      "% Chi phí Marketing",                          "num", None),
    ("pct_other",          "% Chi phí khác (dịch vụ, commission...)",      "num", None),
    ("list_factor",        "Hệ số giá list",                               "num", None),
```

(`norm_header` gộp xuống dòng thành một dấu cách nên tiêu đề Excel có `\n` vẫn khớp.)

`GROUPS`: dòng `("Giá nhập", [...])` thành:

```python
    ("Giá nhập", ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                  "pct_marketing", "pct_other", "list_factor",
                  "price_nk_usd", "price_nk_vnd", "cost_vnd"]),
```

Sau `REQUIRED_KEYS = [...]` thêm:

```python
# Cột được ghi changelog. Mọi cột khác vẫn được clone vào products nhưng
# không sinh dòng log nào: 16 cột phân quyền là công thức, đổi một tham số là
# 2.400 dòng × 16 cột "thay đổi" — đó là lý do bảng log cũ phình tới 130 MB.
TRACKED_KEYS = ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                "pct_marketing", "pct_other", "list_factor"]
```

Cuối file thêm hàm `coerce` (chuyển nguyên văn từ `clone.py`, kể cả docstring):

```python
def coerce(value, kind):
    """Ép giá trị ô Excel về kiểu của cột. Ô trống luôn thành None.

    Phân biệt None (chưa có dữ liệu) với 0 (đã xác nhận bằng không) — hai thứ
    khác nhau và phải giữ khác nhau suốt từ đây lên giao diện.

    Nằm ở đây chứ không ở clone.py vì migration trong db.py cũng cần nó, và
    db.py không thể import clone.py (clone import db — vòng).
    """
    if value is None:
        return None
    if kind == "text":
        s = str(value).strip()
        return s or None
    if isinstance(value, bool):
        return int(value) if kind == "int" else float(value)
    if isinstance(value, (int, float)):
        return int(value) if kind == "int" else float(value)

    s = str(value).strip().replace(" ", "")
    if not s or s.startswith("#"):     # #REF!, #N/A, #DIV/0!
        return None
    s = s.replace(",", "")
    try:
        return int(float(s)) if kind == "int" else float(s)
    except ValueError:
        return None
```

`app/clone.py`: xoá hàm `coerce` và thay bằng `coerce = C.coerce` ngay dưới `NUM_PRECISION = 6` (giữ tên `clone.coerce` cho code và test đang dùng).

- [x] **Step 4: Chạy xanh — cả bộ**

Run: `python3 -m unittest discover -s tests 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `OK`. `test_cot_phan_quyen.test_khong_cot_nao_roi_mat` tự canh 5 cột mới. Nếu một test cũ dựng workbook có 5 tiêu đề này trong `extra_headers` và đếm số khoá `extra` thì cập nhật số đếm.

- [x] **Step 5: Commit**

```bash
git add app/columns.py app/clone.py tests/test_cot_theo_doi.py
git commit -m "columns: 5 cột lõi mới, TRACKED_KEYS, coerce"
```

---

### Task 2: Bảng `changes` + clone ghi log mới + history/overview đọc

**Files:**
- Modify: `app/db.py` (thêm DDL `changes` vào `SCHEMA`; giữ DDL `cell_changes` tạm để Task 3 xoá)
- Modify: `app/clone.py` (`_change`, `_apply`, `_save_params`)
- Modify: `app/history.py` (`run_detail`, `sku_history`, `value_at`; xoá `expand_extra_change`, `expand_changes`)
- Modify: `app/overview.py` (`recent_changes`)
- Test: `tests/test_clone.py` (viết lại phần log), `tests/test_clone_savepoint.py` (`changes`), xoá `tests/test_lich_su_extra.py`

**Interfaces:**
- Produces: bảng `changes(id, run_id, kind, sku_id, model_norm, field, label, old_value, new_value, changed_at)`; `clone.run()` trả `rows_returned = 0`; `history.run_detail(conn, run_id)["changes"]` là list dict có `change_type`, `column_key`, `column_label`, `old_value`, `new_value`, `model`, `model_norm`, `sku_id`, `id`; `history.sku_history(conn, sku_id, limit=200)` cùng khoá + `started_at`; `history.value_at(conn, model_norm, column_key, run_id)`; `overview.recent_changes(conn, run_id, limit)`.

- [x] **Step 1: Test đỏ — sửa `tests/test_clone.py`**

Helper `changes()` trong `CloneCase`: `q = "SELECT * FROM changes"`. Thay toàn bộ class `TestPhatHienThayDoi`, `TestVongDoiSku`, `TestTuaNguoc` bằng:

```python
class TestPhatHienThayDoi(CloneCase):
    def test_sua_cot_theo_doi_sinh_dung_mot_dong(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 15})])
        r = self.run_clone()

        rows = self.changes(r["run_id"])
        self.assertEqual(len(rows), 1)
        row = rows[0]
        self.assertEqual(row["kind"], "VALUE")
        self.assertEqual(row["field"], "fob_usd")
        self.assertEqual(row["label"], "FOB")
        self.assertEqual((row["old_value"], row["new_value"]), ("12.0", "15.0"))
        self.assertEqual(row["sku_id"], self.product("ABC-100")["sku_id"])
        self.assertEqual((r["rows_changed"], r["cells_changed"]), (1, 1))

    def test_sua_cot_khong_theo_doi_cap_nhat_nhung_khong_log(self):
        """Giá List là công thức. Gương vẫn phải đúng, log thì không."""
        make_workbook(self.xlsx, [sku("ABC-100", **{"Giá List": 1000})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"Giá List": 1200})])
        r = self.run_clone()
        self.assertEqual(self.product("ABC-100")["list_price"], 1200)
        self.assertEqual(self.changes(r["run_id"]), [])
        self.assertEqual((r["rows_changed"], r["cells_changed"]), (1, 0))

    def test_sua_extra_khong_log(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"Ghi chú lạ": "a"})],
                      extra_headers=[(50, "Ghi chú lạ")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"Ghi chú lạ": "b"})],
                      extra_headers=[(50, "Ghi chú lạ")])
        r = self.run_clone()
        self.assertIn('"b"', self.product("ABC-100")["extra"])
        self.assertEqual(self.changes(r["run_id"]), [])

    def test_so_sanh_sau_khi_ep_kieu_khong_sinh_thay_doi_gia(self):
        """26.5 và 26.50 là một. So chuỗi thô sẽ có hàng nghìn thay đổi giả."""
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 26.5})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 26.50})])
        r = self.run_clone(force=True)
        self.assertEqual(r["cells_changed"], 0)

    def test_khoang_trang_thua_trong_chuoi_khong_tinh_la_doi(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"Mô tả": "Aptomat 100A"})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"Mô tả": "  Aptomat 100A "})])
        self.assertEqual(self.run_clone(force=True)["cells_changed"], 0)

    def test_trong_sang_co_gia_tri_va_nguoc_lai(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        r2 = self.run_clone()
        row = self.changes(r2["run_id"])[0]
        self.assertEqual((row["kind"], row["old_value"], row["new_value"]), ("VALUE", None, "12.0"))
        make_workbook(self.xlsx, [sku("ABC-100")])
        r3 = self.run_clone()
        row = self.changes(r3["run_id"])[0]
        self.assertEqual((row["old_value"], row["new_value"]), ("12.0", None))

    def test_sku_moi_mot_dong_model_added_khong_kem_o(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100"), sku("NEW-1", **{"FOB": 5, "Giá List": 9})])
        r = self.run_clone()
        rows = self.changes(r["run_id"])
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["kind"], "MODEL_ADDED")
        self.assertEqual(rows[0]["sku_id"], self.product("NEW-1")["sku_id"])
        self.assertIsNone(rows[0]["field"])
        self.assertIsNone(rows[0]["old_value"])
        self.assertEqual((r["rows_new"], r["cells_changed"]), (1, 1))

    def test_cells_changed_dem_so_dong_log(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 1}), sku("XYZ-200", **{"FOB": 1})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 2, "Chi phí nhập khẩu": 0.04}),
                                  sku("XYZ-200", **{"FOB": 3})],
                      extra_headers=[(21, "Chi phí nhập khẩu")])
        r = self.run_clone()
        self.assertEqual(r["cells_changed"], 3)
        self.assertEqual(len(self.changes(r["run_id"])), 3)


class TestVongDoiSku(CloneCase):
    def test_sku_bien_mat_khong_bi_xoa(self):
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100")])
        r = self.run_clone()

        row = self.product("XYZ-200")
        self.assertIsNotNone(row, "SKU biến mất khỏi Excel không được xoá khỏi DB")
        self.assertEqual(row["is_present"], 0)
        self.assertEqual(r["rows_gone"], 1)
        logs = self.changes(r["run_id"])
        self.assertEqual([x["kind"] for x in logs], ["MODEL_REMOVED"])
        self.assertEqual(logs[0]["sku_id"], row["sku_id"])

    def test_sku_quay_lai_la_model_added_cung_sku_id(self):
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200")])
        self.run_clone()
        truoc = self.product("XYZ-200")["sku_id"]
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200")])
        r = self.run_clone()

        self.assertEqual(self.product("XYZ-200")["is_present"], 1)
        self.assertEqual(self.product("XYZ-200")["sku_id"], truoc)
        self.assertEqual((r["rows_new"], r["rows_returned"]), (1, 0))
        logs = self.changes(r["run_id"])
        self.assertEqual([x["kind"] for x in logs], ["MODEL_ADDED"])

    def test_sku_id_khong_doi_qua_cac_lan_clone(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        first = self.product("ABC-100")["sku_id"]
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 99})])
        self.run_clone()
        self.assertEqual(self.product("ABC-100")["sku_id"], first)

    def test_ma_chuan_hoa_bo_khoang_trang_va_dau(self):
        make_workbook(self.xlsx, [sku("TGB1NLE-63Y/3P C16 30mA")])
        self.run_clone()
        self.assertIsNotNone(self.product("TGB1NLE-63Y/3PC1630MA"))


class TestThamSoDong2(CloneCase):
    HDR = [(23, "Giá NK (VND)"), (35, "Bán Lẻ")]

    def _wb(self, rows, params):
        make_workbook(self.xlsx, rows, extra_headers=self.HDR, params=params)

    def test_lan_dau_khong_sinh_param(self):
        self._wb([sku("ABC-100")], {"W": 26500, "AI": 0.3})
        r = self.run_clone()
        self.assertEqual([x["kind"] for x in self.changes(r["run_id"])], ["MODEL_ADDED"])

    def test_doi_ty_gia_sinh_mot_dong_param(self):
        self._wb([sku("ABC-100")], {"W": 26500, "AI": 0.3})
        self.run_clone()
        self._wb([sku("ABC-100")], {"W": 26800, "AI": 0.3})
        r = self.run_clone()
        rows = self.changes(r["run_id"])
        self.assertEqual(len(rows), 1)
        row = rows[0]
        self.assertEqual(row["kind"], "PARAM")
        self.assertIsNone(row["sku_id"])
        self.assertEqual((row["field"], row["label"]), ("23", "Giá NK (VND)"))
        self.assertEqual((row["old_value"], row["new_value"]), ("26500.0", "26800.0"))
        self.assertEqual(r["cells_changed"], 1)

    def test_tham_so_mat_va_moi(self):
        self._wb([sku("ABC-100")], {"W": 26500})
        self.run_clone()
        self._wb([sku("ABC-100")], {"AI": 0.3})
        r = self.run_clone()
        rows = {x["field"]: x for x in self.changes(r["run_id"])}
        self.assertEqual((rows["23"]["old_value"], rows["23"]["new_value"]), ("26500.0", None))
        self.assertEqual((rows["35"]["old_value"], rows["35"]["new_value"]), (None, "0.3"))
        self.assertEqual(rows["35"]["label"], "Bán Lẻ")

    def test_tham_so_khong_doi_khong_log(self):
        self._wb([sku("ABC-100")], {"W": 26500})
        self.run_clone()
        self._wb([sku("ABC-100", **{"FOB": 1})], {"W": 26500.0})
        r = self.run_clone()
        self.assertEqual([x["kind"] for x in self.changes(r["run_id"])], ["VALUE"])


class TestTuaNguoc(CloneCase):
    def test_tua_nguoc_change_log_ve_trang_thai_cu(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 10})])
        r1 = self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 15})])
        self.run_clone()

        from app import history
        self.assertEqual(history.value_at(self.conn, "ABC-100", "fob_usd", r1["run_id"]), "10.0")

    def test_lich_su_sku_va_run_detail_dung_hinh_dang_cu(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 10})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        r = self.run_clone()
        from app import history
        hist = history.sku_history(self.conn, self.product("ABC-100")["sku_id"])
        self.assertEqual(hist[0]["change_type"], "VALUE")
        self.assertEqual((hist[0]["column_key"], hist[0]["column_label"]), ("fob_usd", "FOB"))
        self.assertIn("started_at", hist[0])
        det = history.run_detail(self.conn, r["run_id"])
        self.assertEqual(det["changes"][0]["model"], "ABC-100")
        self.assertEqual(det["changes"][0]["change_type"], "VALUE")

    def test_run_detail_xep_param_truoc_model_truoc_value_va_khong_cat(self):
        make_workbook(self.xlsx, [sku(f"M-{i}", **{"FOB": 1}) for i in range(5)],
                      extra_headers=[(23, "Giá NK (VND)")], params={"W": 1})
        self.run_clone()
        make_workbook(self.xlsx, [sku(f"M-{i}", **{"FOB": 2}) for i in range(4)] + [sku("NEW-1")],
                      extra_headers=[(23, "Giá NK (VND)")], params={"W": 2})
        r = self.run_clone()
        from app import history
        kinds = [c["change_type"] for c in history.run_detail(self.conn, r["run_id"])["changes"]]
        self.assertEqual(kinds, ["PARAM", "MODEL_ADDED", "MODEL_REMOVED"] + ["VALUE"] * 4)
```

`tests/test_clone_savepoint.py`: dòng `SELECT COUNT(*) c FROM cell_changes WHERE run_id=?` → `FROM changes`.

Xoá file `tests/test_lich_su_extra.py` (`git rm`).

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_clone tests.test_clone_savepoint 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: nhiều `OperationalError: no such table: changes`.

- [x] **Step 3: `app/db.py` — thêm bảng `changes`**

Trong `SCHEMA`, ngay sau khối `cell_changes` (giữ khối đó, Task 3 xoá), thêm:

```sql
CREATE TABLE IF NOT EXISTS changes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id      INTEGER NOT NULL REFERENCES sync_runs(run_id),
  kind        TEXT NOT NULL,
  sku_id      INTEGER REFERENCES products(sku_id),
  model_norm  TEXT,
  field       TEXT,
  label       TEXT,
  old_value   TEXT,
  new_value   TEXT,
  changed_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chg_run ON changes(run_id);
CREATE INDEX IF NOT EXISTS idx_chg_sku ON changes(sku_id, id);
```

Docstring đầu file: thay dòng `cell_changes  từng ô đã đổi` bằng
`changes       sự kiện: model thêm/xoá, ô theo dõi đổi, tham số đổi`.

- [x] **Step 4: `app/clone.py` — ghi log mới**

Thay hàm `_change` bằng:

```python
KIND_ADDED, KIND_REMOVED, KIND_VALUE, KIND_PARAM = (
    "MODEL_ADDED", "MODEL_REMOVED", "VALUE", "PARAM")


def _log(conn, run_id, kind, *, sku_id=None, model_norm=None,
         field=None, label=None, old=None, new=None):
    conn.execute(
        "INSERT INTO changes(run_id, kind, sku_id, model_norm, field, label, "
        "old_value, new_value, changed_at) VALUES(?,?,?,?,?,?,?,?,?)",
        (run_id, kind, sku_id, model_norm, field, label, old, new, now()))
```

Trong `_apply`:

- Nhánh SKU mới: bỏ vòng `for col in C.CORE` ghi NEW_SKU, thay bằng
  `_log(conn, run_id, KIND_ADDED, sku_id=sku_id, model_norm=model_norm)` và
  `counts["cells_changed"] += 1`.
- Nhánh quay lại: bỏ `counts["rows_returned"] += 1` và dòng `_change(... "RETURNED")`; thay bằng:

```python
        returned = not old["is_present"]
        if returned:
            counts["rows_new"] += 1
            counts["cells_changed"] += 1
            _log(conn, run_id, KIND_ADDED, sku_id=sku_id, model_norm=model_norm)
```

- Phần so `diffs`: chỉ tính cột theo dõi cho log, nhưng `rows_changed` vẫn đếm mọi dòng có hash đổi:

```python
        for col in C.CORE:
            if col.key not in C.TRACKED_KEYS:
                continue
            before = to_text(old[col.key], col.kind)
            after = current[col.key]
            if before != after:
                _log(conn, run_id, KIND_VALUE, sku_id=sku_id, model_norm=model_norm,
                     field=col.key, label=col.label, old=before, new=after)
                counts["cells_changed"] += 1
        counts["rows_changed"] += 1
        _update(conn, run_id, sku_id, current, extra_text, digest, excel_row)
```

(xoá khối so `extra` cũ và biến `diffs`.)

- Nhánh rời đi: `_change(... "GONE")` → `_log(conn, run_id, KIND_REMOVED, sku_id=row["sku_id"], model_norm=row["model_norm"])` và cộng `counts["cells_changed"] += len(gone)` sau vòng lặp.

`_save_params` nhận thêm `run_id`, `header_map`, `counts` và so trước khi ghi:

```python
def _save_params(conn, run_id, params, header_map, counts):
    """Dòng 2 chứa tỷ giá và các mức % chiết khấu. Lưu riêng, không vào
    products. Ô nào khác lần trước thì ghi một dòng PARAM cấp lần chạy —
    một dòng, không phải 2.400 dòng theo SKU như log cũ."""
    prefix = "excel_param.col"
    cu = {int(r["key"][len(prefix):]): r["value"] for r in conn.execute(
        "SELECT key, value FROM settings WHERE key LIKE ?", (prefix + "%",))}
    da_co_tham_so = bool(cu)

    def chuoi(v):
        if v is None:
            return None
        n = C.coerce(v, "num")
        return to_text(n, "num") if n is not None else str(v)

    for idx in sorted(set(cu) | set(params)):
        truoc = chuoi(cu.get(idx))
        sau = chuoi(params.get(idx))
        if da_co_tham_so and truoc != sau:
            _log(conn, run_id, KIND_PARAM, field=str(idx),
                 label=header_map.headers.get(idx), old=truoc, new=sau)
            counts["cells_changed"] += 1
        if idx in params:
            D.set_setting(conn, f"{prefix}{idx}", params[idx])
        else:
            conn.execute("DELETE FROM settings WHERE key = ?", (f"{prefix}{idx}",))
    conn.commit()
```

Trong `run()`: `_save_params(conn, params)` → `_save_params(conn, run_id, params, header_map, counts)`, và gọi nó **trước** `_finish_run(... counts ...)` (đã đúng thứ tự). Lưu ý: giá trị cũ trong `settings` là chuỗi (`set_setting` ép `str`), nên `chuoi()` ép cả hai bên qua `coerce`/`to_text` để `26500` và `"26500"` là một.

Docstring đầu file `clone.py`: thêm nguyên tắc `5. Log chỉ ghi khoá trong columns.TRACKED_KEYS, sự kiện model, tham số dòng 2. Cột khác chỉ được cập nhật.`

- [x] **Step 5: `app/history.py` — đọc `changes`**

Xoá `expand_extra_change`, `expand_changes` và import `json`. Thêm hàm ánh xạ:

```python
SELECT_CHANGE = """
    SELECT c.id, c.run_id, c.sku_id, c.model_norm, c.kind AS change_type,
           c.field AS column_key, c.label AS column_label,
           c.old_value, c.new_value, c.changed_at, p.model, p.brand, p.series
    FROM changes c LEFT JOIN products p ON p.sku_id = c.sku_id
"""

# PARAM lên đầu (ảnh hưởng cả danh mục), rồi model thêm/xoá, rồi từng ô.
ORDER_KIND = ("CASE c.kind WHEN 'PARAM' THEN 0 WHEN 'MODEL_ADDED' THEN 1 "
              "WHEN 'MODEL_REMOVED' THEN 1 ELSE 2 END")
```

`run_detail`: `changes = conn.execute(SELECT_CHANGE + f"WHERE c.run_id=? ORDER BY {ORDER_KIND}, c.id", (run_id,)).fetchall()`, không `LIMIT`; trả `"changes": [dict(r) for r in changes]`. Cập nhật docstring `runs()` không đổi.

`sku_history` (viết SQL tường minh, không ghép chuỗi từ `SELECT_CHANGE`):

```python
def sku_history(conn, sku_id, limit=200):
    rows = conn.execute("""
        SELECT c.id, c.run_id, c.sku_id, c.model_norm, c.kind AS change_type,
               c.field AS column_key, c.label AS column_label,
               c.old_value, c.new_value, c.changed_at, r.started_at
        FROM changes c JOIN sync_runs r ON r.run_id = c.run_id
        WHERE c.sku_id = ? ORDER BY c.id DESC LIMIT ?""", (sku_id, limit)).fetchall()
    return [dict(r) for r in rows]
```

`value_at`: `SELECT old_value FROM changes WHERE sku_id=? AND field=? AND kind='VALUE' AND run_id > ? ORDER BY run_id ASC, id ASC LIMIT 1`; phần còn lại giữ (`from .clone import to_text`).

`stats` không đổi.

- [x] **Step 6: `app/overview.py` — `recent_changes`**

```python
def recent_changes(conn, run_id, limit=MAX_RECENT):
    if run_id is None:
        return []
    return _rows(conn, """
        SELECT c.model_norm, p.model, p.brand, p.series,
               c.kind AS change_type, c.field AS column_key, c.label AS column_label,
               c.old_value, c.new_value, c.changed_at
        FROM changes c
        LEFT JOIN products p ON p.sku_id = c.sku_id
        WHERE c.run_id = ?
        ORDER BY c.id DESC LIMIT ?
    """, (run_id, limit))
```

- [x] **Step 7: Chạy xanh — cả bộ**

Run: `python3 -m unittest discover -s tests 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `OK`. `test_api.test_search_va_product` cần `detail["history"]` khác rỗng — SKU mới có 1 dòng MODEL_ADDED nên vẫn đúng.

- [x] **Step 8: Commit**

```bash
git add app/db.py app/clone.py app/history.py app/overview.py tests/test_clone.py tests/test_clone_savepoint.py
git rm -q tests/test_lich_su_extra.py
git commit -m "Changelog: bảng changes, chỉ ghi model thêm/xoá, 7 cột theo dõi, tham số dòng 2"
```

---

### Task 3: Nâng cấp DB v1 → v2

**Files:**
- Modify: `app/db.py` (bỏ DDL `cell_changes`; `SCHEMA_VERSION = 2`; `migrate()`; gọi trong `init()`; VACUUM)
- Test: `tests/test_db_migrate.py` (mới)

**Interfaces:**
- Produces: `db.migrate(conn) -> bool` (True nếu đã nâng cấp); `db.init(conn)` gọi nó; `db.open_db` không đổi chữ ký.

- [x] **Step 1: Test đỏ — `tests/test_db_migrate.py`**

```python
"""Nâng cấp DB v1 (cell_changes, 5 cột nằm trong extra) lên v2. Một chiều."""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402

COT_MOI = ["pct_ship", "pct_sales_staff", "pct_marketing", "pct_other", "list_factor"]


def _ddl_products_v1():
    cols = ",\n  ".join(f'"{c.key}" {db._SQL_TYPE[c.kind]}'
                        for c in C.CORE if c.key != "model" and c.key not in COT_MOI)
    return f"""
CREATE TABLE products (
  sku_id INTEGER PRIMARY KEY AUTOINCREMENT, model_norm TEXT NOT NULL UNIQUE,
  model TEXT NOT NULL, {cols}, extra TEXT, row_hash TEXT, excel_row INTEGER,
  first_seen_run INTEGER, last_seen_run INTEGER, is_present INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE sync_runs (run_id INTEGER PRIMARY KEY AUTOINCREMENT, started_at TEXT NOT NULL,
  finished_at TEXT, trigger TEXT NOT NULL, source_path TEXT, source_mtime REAL,
  source_size INTEGER, source_sha256 TEXT, status TEXT NOT NULL, rows_read INTEGER DEFAULT 0,
  rows_new INTEGER DEFAULT 0, rows_changed INTEGER DEFAULT 0, rows_gone INTEGER DEFAULT 0,
  rows_returned INTEGER DEFAULT 0, cells_changed INTEGER DEFAULT 0, note TEXT, error TEXT);
CREATE TABLE cell_changes (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  sku_id INTEGER NOT NULL, model_norm TEXT NOT NULL, column_key TEXT, column_label TEXT,
  old_value TEXT, new_value TEXT, change_type TEXT NOT NULL, changed_at TEXT NOT NULL);
CREATE INDEX idx_changes_sku ON cell_changes(sku_id, run_id);
CREATE TABLE schema_log (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  position INTEGER, header_text TEXT, mapped_to TEXT, status TEXT NOT NULL);
CREATE TABLE run_warnings (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  kind TEXT NOT NULL, model TEXT, excel_row INTEGER, detail TEXT);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
INSERT INTO settings VALUES ('db_version', '1');
"""


EXTRA_V1 = {
    "% Chi phí vận chuyển\n(từ kho đến khách hàng)": "0.005",
    "% Chi phí lương nhân sự trực tiếp bán hàng": "0.03",
    "% Chi phí Marketing": "0.02",
    "% Chi phí khác (dịch vụ, commission...)": "0.03",
    "Hệ số giá list": "2.2",
    "SO T1": "5",
}


class TestNangCap(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "v1.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_products_v1())
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC100','ABC-100','Tengen',?,1,'t','t')", (json.dumps(EXTRA_V1, ensure_ascii=False),))
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, is_present, created_at, updated_at) "
            "VALUES('XYZ200','XYZ-200','Tengen',1,'t','t')")
        conn.execute("INSERT INTO sync_runs(started_at, trigger, status) VALUES('t','test','OK')")
        conn.executemany(
            "INSERT INTO cell_changes(run_id, sku_id, model_norm, column_key, old_value, new_value, "
            "change_type, changed_at) VALUES(1,1,'ABC100','x',?,?,'CELL_UPDATE','t')",
            [("a" * 200, "b" * 200)] * 20000)
        conn.commit()
        conn.close()
        self.size_v1 = self.path.stat().st_size

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _bang(self, conn):
        return {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}

    def test_open_db_nang_cap_mot_lan(self):
        conn = db.open_db(self.path)
        try:
            self.assertNotIn("cell_changes", self._bang(conn))
            self.assertIn("changes", self._bang(conn))
            self.assertEqual(db.get_setting(conn, "db_version"), "2")
            cols = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
            self.assertTrue(set(COT_MOI) <= cols)
        finally:
            conn.close()

    def test_nam_cot_dien_tu_extra_va_khoa_bien_khoi_extra(self):
        conn = db.open_db(self.path)
        try:
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC100'").fetchone()
            self.assertEqual(row["pct_ship"], 0.005)
            self.assertEqual(row["pct_sales_staff"], 0.03)
            self.assertEqual(row["list_factor"], 2.2)
            self.assertEqual(json.loads(row["extra"]), {"SO T1": "5"})
            row2 = conn.execute("SELECT * FROM products WHERE model_norm='XYZ200'").fetchone()
            self.assertIsNone(row2["pct_ship"])
            self.assertIsNone(row2["extra"])
        finally:
            conn.close()

    def test_vacuum_thu_nho_file(self):
        conn = db.open_db(self.path)
        conn.close()
        self.assertLess(self.path.stat().st_size, self.size_v1 // 2)

    def test_mo_lan_hai_khong_lam_gi(self):
        db.open_db(self.path).close()
        conn = db.open_db(self.path)
        try:
            self.assertFalse(db.migrate(conn))
        finally:
            conn.close()

    def test_db_moi_khong_can_nang_cap(self):
        conn = db.open_db(":memory:")
        try:
            self.assertFalse(db.migrate(conn))
            self.assertNotIn("cell_changes", self._bang(conn))
            self.assertEqual(db.get_setting(conn, "db_version"), "2")
        finally:
            conn.close()

    def test_clone_ngay_sau_nang_cap_khong_sinh_value_gia(self):
        """Năm cột đã được điền từ extra, nên lần clone kế không thấy chúng đi
        từ trống lên giá trị."""
        conn = db.open_db(self.path)
        try:
            xlsx = self.tmp / "m.xlsx"
            hdr = [(24, "% Chi phí vận chuyển\n(từ kho đến khách hàng)"),
                   (25, "% Chi phí lương nhân sự trực tiếp bán hàng"),
                   (26, "% Chi phí Marketing"), (27, "% Chi phí khác (dịch vụ, commission...)"),
                   (34, "Hệ số giá list"), (57, "SO T1")]   # 33 đã là "Giá List" trong BASIC_HEADERS
            make_workbook(xlsx, [sku("ABC-100", **{
                "% Chi phí vận chuyển\n(từ kho đến khách hàng)": 0.005,
                "% Chi phí lương nhân sự trực tiếp bán hàng": 0.03,
                "% Chi phí Marketing": 0.02, "% Chi phí khác (dịch vụ, commission...)": 0.03,
                "Hệ số giá list": 2.2, "SO T1": 5}), sku("XYZ-200")], extra_headers=hdr)
            r = clone.run(conn, str(xlsx), trigger="test")
            self.assertEqual(r["status"], "OK")
            kinds = [x[0] for x in conn.execute("SELECT kind FROM changes WHERE run_id=?", (r["run_id"],))]
            self.assertEqual(kinds, [])
        finally:
            conn.close()


if __name__ == "__main__":
    unittest.main()
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_db_migrate 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: FAIL/ERROR (`cell_changes` vẫn còn, `migrate` không tồn tại).

- [x] **Step 3: `app/db.py`**

- `SCHEMA_VERSION = 2`; `DEFAULT_SETTINGS["db_version"] = str(SCHEMA_VERSION)`.
- Xoá khối `CREATE TABLE IF NOT EXISTS cell_changes ...` và 3 index của nó khỏi `SCHEMA`.
- Thêm `import json` và sau `rebuild_fts` thêm:

```python
def _co_bang(conn, name):
    return conn.execute(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (name,)).fetchone() is not None


def _dien_cot_tu_extra(conn, keys):
    """Chuyển giá trị 5 cột từ products.extra sang cột riêng, xoá khoá khỏi extra.

    Không làm bước này thì lần clone kế thấy 5 cột đi từ NULL lên giá trị trên
    mọi dòng và sinh ~12 nghìn dòng VALUE giả."""
    theo_ten = {C.norm_header(C.CORE_BY_KEY[k].label): k for k in keys}
    rows = conn.execute("SELECT sku_id, extra FROM products WHERE extra IS NOT NULL").fetchall()
    for r in rows:
        try:
            d = json.loads(r["extra"])
        except (TypeError, ValueError):
            continue
        if not isinstance(d, dict):
            continue
        gan = {}
        for nhan in list(d):
            key = theo_ten.get(C.norm_header(nhan))
            if key:
                gan[key] = C.coerce(d.pop(nhan), "num")
        if not gan:
            continue
        sets = ", ".join(f'"{k}" = ?' for k in gan)
        conn.execute(f"UPDATE products SET {sets}, extra = ? WHERE sku_id = ?",
                     [*gan.values(), json.dumps(d, ensure_ascii=False, sort_keys=True) if d else None,
                      r["sku_id"]])


def migrate(conn):
    """Nâng cấp DB bản cũ. Một chiều: xoá cell_changes, thêm cột lõi còn thiếu,
    điền từ extra, ghi db_version. Trả về True nếu có làm gì.

    Xoá lịch sử cũ là quyết định có chủ đích: 617 nghìn dòng trong đó phần
    lớn là cột công thức, và người dùng đã chọn bắt đầu lại."""
    co_cu = _co_bang(conn, "cell_changes")
    hien_co = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
    thieu = [c.key for c in C.CORE if c.key != "model" and c.key not in hien_co]
    if not co_cu and not thieu:
        return False

    if co_cu:
        conn.execute("DROP TABLE cell_changes")
    for key in thieu:
        conn.execute(f'ALTER TABLE products ADD COLUMN "{key}" {_SQL_TYPE[C.CORE_BY_KEY[key].kind]}')
    if thieu:
        _dien_cot_tu_extra(conn, thieu)
    set_setting(conn, "db_version", str(SCHEMA_VERSION))
    conn.commit()
    # VACUUM không chạy được trong transaction — sau commit. Thu hồi ~130 MB
    # của bảng vừa xoá; không có nó file vẫn to nguyên.
    conn.execute("VACUUM")
    return True
```

`init()`:

```python
def init(conn):
    """Dựng schema. Chạy được nhiều lần, không phá dữ liệu sẵn có."""
    conn.executescript(SCHEMA)
    migrate(conn)
    if has_fts5(conn):
        conn.executescript(FTS_SCHEMA)
    for key, value in DEFAULT_SETTINGS.items():
        ...
```

(`migrate` chạy SAU `SCHEMA` để bảng `changes` đã có, và TRƯỚC `FTS_SCHEMA` — trigger FTS chỉ nhắc các cột cũ nên thứ tự nào cũng được, nhưng đặt trước cho rõ.) Với `PRAGMA table_info` cần `conn.row_factory` — dùng chỉ số `r[1]` như trên để không phụ thuộc.

- [x] **Step 4: Chạy xanh — cả bộ**

Run: `python3 -m unittest discover -s tests 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `OK`. Nếu `test_vacuum_thu_nho_file` đỏ vì WAL: sau `VACUUM` gọi `conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")`.

- [x] **Step 5: Quét nguồn — thêm vào `TestCuaSoRieng` trong `tests/test_giao_dien.py`**

```python
    def test_app_khong_con_cell_changes(self):
        for p in (ROOT / "app").glob("*.py"):
            if p.name == "db.py":
                continue   # migration nhắc tới để xoá nó
            self.assertNotIn("cell_changes", read(p), p.name)
```

Run: `python3 -m unittest tests.test_giao_dien 2>&1 | tail -1` → `OK`.

- [x] **Step 6: Commit**

```bash
git add app/db.py tests/test_db_migrate.py tests/test_giao_dien.py
git commit -m "db: nâng cấp v2 — xoá cell_changes, thêm 5 cột, điền từ extra, VACUUM"
```

---

### Task 4: Frontend — 4 loại sự kiện

**Files:**
- Modify: `frontend/src/services/types.ts` (`Change.change_type`, `model` nullable), `frontend/src/services/runStatus.ts`, `frontend/src/features/history/HistoryPanel.tsx`, `frontend/src/features/search/ProductCard.tsx`
- Modify: `frontend/src/test/server.ts` (fixtures `VALUE`, hook `setRunDetailChanges`), `frontend/src/test/app.test.tsx`
- Build: `web/`

**Interfaces:**
- Consumes: JSON của Task 2 (`change_type` ∈ 4 giá trị; `model` null với PARAM).
- Lệch spec (có chủ đích): spec mục 6 nói `OverviewPanel` hiển thị dòng PARAM, nhưng `OverviewPanel.tsx` hiện không render `recent_changes` ở đâu cả. Không thêm gì vào Overview; backend `recent_changes` vẫn trả PARAM cho sau này.
- Produces: `changeLabel(kind)`: `MODEL_ADDED → 'Thêm'`, `MODEL_REMOVED → 'Xoá'`, `VALUE → 'Đổi giá trị'`, `PARAM → 'Tham số'`; `changeTone`: added `ok`, removed `err`, param `info`, value `warn`. `FakeServer.setRunDetailChanges(list: Change[])`.

- [x] **Step 1: Test đỏ — `frontend/src/test/app.test.tsx`**

Trong `server.ts`: `change_type: 'CELL_UPDATE'` → `'VALUE'` (2 chỗ); thêm `let runChanges: unknown[] | null = null`, handler `run_detail` dùng `changes: runChanges ?? [{...cũ}]`, và trong object trả về `setRunDetailChanges: (l) => { runChanges = l }` (thêm vào interface `FakeServer`).

Thêm describe mới:

```ts
describe('Lịch sử: bốn loại sự kiện', () => {
  async function openRun(user: ReturnType<typeof userEvent.setup>) {
    await user.click(nav(/^Lịch sử/))
    const p = panel(/Lịch sử clone/)
    await user.click(await within(p).findByRole('button', { name: /7 mới/ }))
    await waitFor(() => expect(srv.names()).toContain('run_detail'))
    return p
  }

  it('dòng tham số hiện nhãn Tham số và tiêu đề, không có model', async () => {
    srv.setRunDetailChanges([{
      id: 1, model_norm: null, model: null, change_type: 'PARAM',
      column_key: '23', column_label: 'Giá NK (VND)', old_value: '26500.0', new_value: '26800.0',
    }])
    const user = await boot()
    const p = await openRun(user)
    expect(await within(p).findByText(/Tham số/)).toBeInTheDocument()
    expect(within(p).getByText('Giá NK (VND)')).toBeInTheDocument()
    expect(within(p).getByText('26500.0')).toBeInTheDocument()
  })

  it('dòng model thêm/xoá hiện nhãn Thêm / Xoá, không có cũ → mới', async () => {
    srv.setRunDetailChanges([
      { id: 1, model_norm: 'NEW1', model: 'NEW-1', change_type: 'MODEL_ADDED',
        column_key: null, column_label: null, old_value: null, new_value: null },
      { id: 2, model_norm: 'OLD1', model: 'OLD-1', change_type: 'MODEL_REMOVED',
        column_key: null, column_label: null, old_value: null, new_value: null },
    ])
    const user = await boot()
    const p = await openRun(user)
    expect(await within(p).findByText('Thêm')).toBeInTheDocument()
    expect(within(p).getByText('Xoá')).toBeInTheDocument()
    expect(within(p).queryByText('trống')).not.toBeInTheDocument()
  })

  it('card chi tiết dùng nhãn mới cho VALUE', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520G1-4T')
    await user.click(await screen.findByText('MV520G1-4T0.75B'))
    expect(await screen.findByText('Đổi giá trị')).toBeInTheDocument()
    expect(screen.getByText(/86,00/)).toBeInTheDocument()
  })
})
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run 2>&1 | grep -E "×|Tests "`
Expected: 3 bài mới đỏ.

- [x] **Step 3: Sửa frontend**

`types.ts`:

```ts
export type ChangeKind = 'MODEL_ADDED' | 'MODEL_REMOVED' | 'VALUE' | 'PARAM'

export interface Change {
  ...
  model?: string | null
  model_norm: string | null
  change_type: ChangeKind | string
  ...
}
```

`runStatus.ts`:

```ts
const CHANGE_LABEL: Record<string, string> = {
  MODEL_ADDED: 'Thêm',
  MODEL_REMOVED: 'Xoá',
  VALUE: 'Đổi giá trị',
  PARAM: 'Tham số',
}

export function changeTone(kind: string): 'ok' | 'warn' | 'err' | 'info' {
  if (kind === 'MODEL_ADDED') return 'ok'
  if (kind === 'MODEL_REMOVED') return 'err'
  if (kind === 'PARAM') return 'info'
  return 'warn'
}
```

`HistoryPanel.tsx`, phần `<li>`:

```tsx
                        <li key={c.id ?? i}>
                          {c.change_type === 'PARAM'
                            ? <span className="hchg__m">Tham số</span>
                            : <span className="mono hchg__m">{c.model ?? c.model_norm}</span>}
                          {c.change_type === 'VALUE' || c.change_type === 'PARAM' ? (
                            <>
                              <span className="hchg__c">{c.column_label ?? c.column_key ?? '—'}</span>
                              <span className="hchg__d">
                                <span className="old">{c.old_value || 'trống'}</span>
                                {' → '}
                                <span className="new">{c.new_value || 'trống'}</span>
                              </span>
                            </>
                          ) : (
                            <span className="hchg__c">{changeLabel(c.change_type)}</span>
                          )}
                        </li>
```

(import `changeLabel` từ `@/services/runStatus`; bỏ chú thích về `extra` bung nhiều dòng; `"Không ô nào đổi"` → `"Không có sự kiện nào trong lần chạy này."`; chữ `còn N ô nữa` → `còn N sự kiện nữa`.)

`ProductCard.tsx`: `h.change_type === 'CELL_UPDATE'` → `h.change_type === 'VALUE'`.

- [x] **Step 4: Xanh + build**

Run: `cd frontend && npx tsc -b && npx vitest run 2>&1 | grep -E "×|Tests " && npm run build 2>&1 | tail -2`
Expected: `Tests  119 passed (119)`; build xong.

Run: `python3 -m unittest discover -s tests 2>&1 | tail -1` → `OK`.

- [x] **Step 5: Commit**

```bash
git add frontend/src web
git commit -m "Frontend: nhãn cho bốn loại sự kiện changelog"
```

---

### Task 5: README, xác minh cuối

**Files:**
- Modify: `README.md`

- [x] **Step 1: Sửa README**

1. Mục **"Lịch sử clone"**: thay bằng:

```
### Lịch sử clone

Mọi lần chạy, mới nhất trước. Bấm một dòng để xem sự kiện của lần đó. Có bốn
loại:

| Sự kiện | Nghĩa |
|---|---|
| **Thêm** | Model mới xuất hiện trong Excel, hoặc quay lại sau khi đã rời |
| **Xoá** | Model không còn trong Excel (vẫn giữ trong DB, ẩn khỏi tra cứu) |
| **Đổi giá trị** | Một trong bảy cột theo dõi đổi: FOB, Chi phí nhập khẩu, bốn cột % chi phí bán hàng, Hệ số giá list |
| **Tham số** | Một ô ở dòng 2 đổi: tỷ giá hoặc các mức % chiết khấu |

**Chỉ bảy cột đó được ghi lịch sử.** Mọi cột khác vẫn được clone vào DB đầy
đủ, nhưng đổi thì không ghi. Lý do: 16 cột lợi nhuận phân quyền và các cột
giá VND là công thức — đổi một tham số là 2.400 dòng × 16 cột "thay đổi", và
bảng log cũ đã phình tới 130 MB toàn nhiễu như thế. Danh sách theo dõi nằm ở
`TRACKED_KEYS` trong `app/columns.py`.

Trống → có giá trị và ngược lại đều là một thay đổi. Model mới không kèm giá
trị từng ô — giá trị hiện tại nằm ở card chi tiết.

Lịch sử giữ vô hạn. Một đợt cập nhật giá toàn hãng ~2.400 dòng (~200 KB),
clone hằng ngày vài chục dòng.
```

2. Mục **"Card chi tiết"**: câu "và lịch sử thay đổi của riêng SKU đó" → "và lịch sử của riêng SKU đó (thêm/xoá, bảy cột theo dõi)".
3. Mục **"Dữ liệu nằm ở đâu"**: thêm đoạn:

```
**Nâng cấp từ bản trước (v1 → v2) là một chiều.** Lần mở đầu tiên với bản
này xoá bảng `cell_changes` cũ, thêm năm cột, rồi thu gọn file. Bản code cũ
không mở được DB đã nâng cấp. Muốn giữ lịch sử cũ thì copy `data/productplanner.db`
đi chỗ khác TRƯỚC khi mở.
```

4. Mục **"Cấu trúc dữ liệu"**: "47 cột" → "52 cột" (giữ "tám nhóm"); câu về "10 cột còn lại" → "Các cột còn lại (`SO T1`…`SO T12`, `Stock bán được MN/MB`…) vào phần mở rộng." Thêm câu: "Bảy cột trong `TRACKED_KEYS` là những cột được ghi changelog."
5. Bảng test: bỏ dòng `test_lich_su_extra.py`; thêm `test_cot_theo_doi.py` (6) và `test_db_migrate.py` (6); cập nhật `test_clone.py` và `test_giao_dien.py` bằng `grep -c "    def test_"`; tổng Python và Vitest theo kết quả chạy thật; hai dòng trong sơ đồ thư mục.
6. Sơ đồ thư mục: `history.py` mô tả "lịch sử clone, tua ngược changelog".

- [x] **Step 2: Xác minh cuối**

```bash
python3 -m unittest discover -s tests 2>&1 | tail -3
cd frontend && npx tsc -b && npx vitest run 2>&1 | grep "Tests " && npm run build 2>&1 | tail -2
git status --short
```

Expected: `OK`; Vitest xanh; build xong; chỉ README (và `web/` nếu hash đổi).

- [x] **Step 3: Commit**

```bash
git add README.md web
git commit -m "README: changelog bốn loại sự kiện, bảy cột theo dõi, nâng cấp DB"
```

- [x] **Step 4: Bàn giao cho người dùng** (không tự làm)

1. Sao lưu `data/productplanner.db`.
2. Mở app một lần → nâng cấp chạy, DB co từ ~133 MB xuống vài MB.
3. Bấm Clone ngay → khung Lịch sử: lần chạy này không có sự kiện VALUE cho 5 cột mới; card chi tiết hiện nhóm Giá nhập với 5 trường mới.
4. Sửa FOB một mã trong Excel, đổi tỷ giá W2, Clone ngay → thấy 1 dòng Đổi giá trị và 1 dòng Tham số.
