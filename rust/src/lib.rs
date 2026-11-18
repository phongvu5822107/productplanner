//! Product Planner — clone sheet Master Data sang SQLite, tra cứu, theo dõi thay đổi.
//!
//! Backend của app: server HTTP cục bộ + cửa sổ/khay (Windows), phục vụ giao diện trong
//! `web/`. Viết lại 1-1 từ backend Python cũ (11/2026) — chú thích "như Python" trong mã
//! chỉ hành vi được giữ nguyên từ bản đó; `py` gom các quy tắc định dạng số/chữ kế thừa,
//! nhờ vậy dữ liệu cũ (row_hash, nhật ký thay đổi) vẫn khớp.
//!
//! Đường dẫn `app/…`, `scripts/…`, `tests/test_….py`, `rust/parity/…` trong chú thích là
//! file của bản Python cũ — đã gỡ khỏi project, chỉ còn trong lịch sử git (commit 7543b32 trở về trước).
//! Golden trong `tests/fixtures/` sinh từ bản đó một lần và từ nay là mốc cố định.
pub mod api;
pub mod bom;
pub mod clone;
pub mod clone_daily;
pub mod columns;
pub mod dat_hang;
pub mod db;
pub mod desktop;
pub mod excel;
pub mod export;
pub mod flow;
pub mod he_thong;
pub mod history;
pub mod overview;
pub mod paths;
pub mod pl;
pub mod py;
pub mod search;
pub mod server;
pub mod stock;
pub mod tailscale;
pub mod todo;
pub mod ui_settings;
