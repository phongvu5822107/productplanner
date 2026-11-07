//! Product Planner — clone sheet Master Data sang SQLite, tra cứu, theo dõi thay đổi.
//!
//! Bản Rust của `app/` Python. Mỗi module trùng tên module Python (`clone`, `search`,
//! `bom::khop`, `dat_hang::tinh`…); khi spec im lặng, hành vi Python là đúng.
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
