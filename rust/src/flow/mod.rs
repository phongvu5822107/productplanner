//! Workflow FlowDeck, chạy trong cùng tiến trình ProductPlanner.
pub mod model;
pub mod store;
pub mod condition;
pub mod cron;
pub mod text;
pub mod lenh;
pub mod scheduler;
pub mod events;
pub mod engine;
pub mod api;
pub mod notify;
pub mod nhap;
pub mod xuat;
pub mod pp;
pub mod su_kien;
#[derive(Default)]
pub struct TrangThaiFlow { pub su_kien:events::BoDem, pub(crate) quan_ly:engine::QuanLy,
    pub hidden:std::sync::atomic::AtomicBool,
    pub(crate) dung_lich:std::sync::Arc<std::sync::atomic::AtomicBool>,
    pub(crate) luong_lich:std::sync::Mutex<Option<std::thread::JoinHandle<()>>> }
