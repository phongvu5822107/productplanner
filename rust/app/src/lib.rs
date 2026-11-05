//! Product Planner — clone sheet Master Data sang SQLite, tra cứu, theo dõi thay đổi.
//!
//! Bản Rust của `app/` Python. Mỗi module trùng tên module Python (`clone`, `search`,
//! `bom::khop`, `dat_hang::tinh`…); khi spec im lặng, hành vi Python là đúng.
pub mod dat_hang;
pub mod excel;
pub mod export;
pub mod py;
