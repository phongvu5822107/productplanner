//! Đồ dùng chung cho test tích hợp (`mod common;` trong từng file test).
#![allow(dead_code)]

pub mod bom;
pub mod ca;
pub mod chrome_gia;
pub mod flow;
pub mod he_thong_env;
pub mod he_thong_gia;
pub mod http;
pub mod khung_ws;
pub mod mau_excel;
pub mod nghe_ws_gia;
pub mod so_json;
pub mod so_xlsx;
pub mod tim_tab;
pub mod xlsx;
pub mod yeu_cau;

#[allow(unused_imports)]
pub use chrome_gia::ChromeGia;
#[allow(unused_imports)]
pub use he_thong_gia::{ChayOptGhi, HeThongGia, LanGoi};

/// `server::run` trên luồng riêng, AutoZalo tắt trước (test không được nối CDP thật ở cổng 9222).
pub fn chay_server(h: &std::sync::Arc<productplanner::server::ServerHandle>) -> std::thread::JoinHandle<()> {
    h.app.autozalo.tat();
    let h2 = h.clone();
    std::thread::spawn(move || productplanner::server::run(&h2))
}

/// Chuỗi → Vec<String> cho lệnh.
pub fn lenh(xs: &[&str]) -> Vec<String> {
    xs.iter().map(|s| s.to_string()).collect()
}
