-- @generated bởi rust/parity/gen/tao_schema.py từ DB do app/db.py (Python) tạo. KHÔNG sửa tay.
CREATE TABLE IF NOT EXISTS products (
  sku_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  model_norm     TEXT NOT NULL UNIQUE,
  model          TEXT NOT NULL,
  "brand" TEXT,
  "category" TEXT,
  "series" TEXT,
  "product_name" TEXT,
  "description" TEXT,
  "specs" TEXT,
  "note" TEXT,
  "weight_box_kg" REAL,
  "box_l_cm" REAL,
  "box_w_cm" REAL,
  "box_h_cm" REAL,
  "pack_qty" INTEGER,
  "weight_carton_kg" REAL,
  "carton_l_cm" REAL,
  "carton_w_cm" REAL,
  "carton_h_cm" REAL,
  "carton_qty" INTEGER,
  "catalogue" TEXT,
  "image" TEXT,
  "fob_usd" REAL,
  "pct_import" REAL,
  "pct_ship" REAL,
  "pct_sales_staff" REAL,
  "pct_marketing" REAL,
  "pct_other" REAL,
  "cost_ship_vnd" REAL,
  "cost_sales_staff_vnd" REAL,
  "cost_marketing_vnd" REAL,
  "cost_other_vnd" REAL,
  "list_factor" REAL,
  "price_nk_usd" REAL,
  "price_nk_vnd" REAL,
  "cost_vnd" REAL,
  "list_price" REAL,
  "price_retail" REAL,
  "price_oem" REAL,
  "price_dealer" REAL,
  "price_panel" REAL,
  "bonus_quarter" REAL,
  "bonus_year" REAL,
  "stock_mb" REAL,
  "stock_mn" REAL,
  "stock_total" REAL,
  "incoming_qty" REAL,
  "so_m01" REAL,
  "so_m02" REAL,
  "so_m03" REAL,
  "so_m04" REAL,
  "so_m05" REAL,
  "so_m06" REAL,
  "so_m07" REAL,
  "so_m08" REAL,
  "so_m09" REAL,
  "so_m10" REAL,
  "so_m11" REAL,
  "so_m12" REAL,
  "so_total" REAL,
  "sale_freq" REAL,
  "sale_months" REAL,
  "sale_status" TEXT,
  "profit_panel_tbp" REAL,
  "profit_panel_buh" REAL,
  "profit_panel_gdkd" REAL,
  "profit_panel_tgd" REAL,
  "pct_profit_panel_tbp" REAL,
  "pct_profit_panel_buh" REAL,
  "pct_profit_panel_gdkd" REAL,
  "pct_profit_panel_tgd" REAL,
  "profit_dealer_tbp" REAL,
  "profit_dealer_buh" REAL,
  "profit_dealer_gdkd" REAL,
  "profit_dealer_tgd" REAL,
  "pct_profit_dealer_tbp" REAL,
  "pct_profit_dealer_buh" REAL,
  "pct_profit_dealer_gdkd" REAL,
  "pct_profit_dealer_tgd" REAL,
  extra          TEXT,
  reserved_qty   REAL,
  row_hash       TEXT,
  excel_row      INTEGER,
  first_seen_run INTEGER,
  last_seen_run  INTEGER,
  is_present     INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_brand    ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_series   ON products(series);
CREATE INDEX IF NOT EXISTS idx_products_present  ON products(is_present);
CREATE TABLE IF NOT EXISTS sync_runs (
  run_id        INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at    TEXT NOT NULL,
  finished_at   TEXT,
  trigger       TEXT NOT NULL,
  source_path   TEXT,
  source_mtime  REAL,
  source_size   INTEGER,
  source_sha256 TEXT,
  status        TEXT NOT NULL,
  rows_read     INTEGER DEFAULT 0,
  rows_new      INTEGER DEFAULT 0,
  rows_changed  INTEGER DEFAULT 0,
  rows_gone     INTEGER DEFAULT 0,
  rows_returned INTEGER DEFAULT 0,
  cells_changed INTEGER DEFAULT 0,
  stock_changed INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  error         TEXT
);
CREATE INDEX IF NOT EXISTS idx_runs_started ON sync_runs(started_at DESC);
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
CREATE TABLE IF NOT EXISTS stock_changes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id     INTEGER NOT NULL REFERENCES sync_runs(run_id),
  sku_id     INTEGER NOT NULL REFERENCES products(sku_id),
  model_norm TEXT    NOT NULL,
  old_mb     REAL,
  new_mb     REAL,
  old_mn     REAL,
  new_mn     REAL,
  old_total  REAL,
  new_total  REAL,
  changed_at TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_stk_sku ON stock_changes(sku_id, id);
CREATE INDEX IF NOT EXISTS idx_stk_run ON stock_changes(run_id);
CREATE TABLE IF NOT EXISTS schema_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id      INTEGER NOT NULL REFERENCES sync_runs(run_id),
  position    INTEGER,
  header_text TEXT,
  mapped_to   TEXT,
  status      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_schema_run ON schema_log(run_id);
CREATE TABLE IF NOT EXISTS run_warnings (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id    INTEGER NOT NULL REFERENCES sync_runs(run_id),
  kind      TEXT NOT NULL,
  model     TEXT,
  excel_row INTEGER,
  detail    TEXT
);
CREATE INDEX IF NOT EXISTS idx_warn_run ON run_warnings(run_id);
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);
-- FTS5
CREATE VIRTUAL TABLE IF NOT EXISTS products_fts USING fts5(
  model, product_name, description, specs, series, brand, category,
  content='products', content_rowid='sku_id', tokenize='unicode61'
);
CREATE TRIGGER IF NOT EXISTS products_ai AFTER INSERT ON products BEGIN
  INSERT INTO products_fts(rowid, model, product_name, description, specs, series, brand, category)
  VALUES (new.sku_id, new.model, new.product_name, new.description, new.specs,
          new.series, new.brand, new.category);
END;
CREATE TRIGGER IF NOT EXISTS products_ad AFTER DELETE ON products BEGIN
  INSERT INTO products_fts(products_fts, rowid, model, product_name, description, specs, series, brand, category)
  VALUES ('delete', old.sku_id, old.model, old.product_name, old.description, old.specs,
          old.series, old.brand, old.category);
END;
CREATE TRIGGER IF NOT EXISTS products_au AFTER UPDATE ON products BEGIN
  INSERT INTO products_fts(products_fts, rowid, model, product_name, description, specs, series, brand, category)
  VALUES ('delete', old.sku_id, old.model, old.product_name, old.description, old.specs,
          old.series, old.brand, old.category);
  INSERT INTO products_fts(rowid, model, product_name, description, specs, series, brand, category)
  VALUES (new.sku_id, new.model, new.product_name, new.description, new.specs,
          new.series, new.brand, new.category);
END;
