//! `data/autozalo.db`, ATTACH vào kết nối chính với schema `az` (cùng cách `bom`, `dh`, `flow`): cài đặt, sự kiện
//! (ghi theo lô, giữ 30 ngày / 50.000 dòng), nhật ký gọi (2.000 dòng), lịch sử cập nhật zca-js. Không lưu cookie,
//! `zpw_enk`, `imei`.
use std::cmp::Ordering;
use std::collections::{BTreeMap, BTreeSet};
use std::path::{Path, PathBuf};

use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Map, Value};

use super::danh_muc::NhomKhoa;
use super::nghe::SuKienZalo;

pub const SCHEMA_VERSION: i64 = 2;
const NGAY_MS: i64 = 86_400_000;
const GIU_NGAY: i64 = 30;
const GIU_SU_KIEN: i64 = 50_000;
const GIU_GOI: i64 = 2_000;
/// Lần kiểm cập nhật zca-js có thay đổi (P4).
const GIU_CAP_NHAT: i64 = 100;

const SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS az.meta(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS az.cai_dat(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS az.su_kien(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc INTEGER NOT NULL,
    loai TEXT NOT NULL,
    thread_id TEXT,
    thread_type TEXT,
    tu_uid TEXT,
    tom_tat TEXT,
    du_lieu_json TEXT
);
CREATE INDEX IF NOT EXISTS az.su_kien_luc ON su_kien(luc);
CREATE TABLE IF NOT EXISTS az.goi(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc INTEGER NOT NULL,
    ham TEXT NOT NULL,
    ket_qua TEXT NOT NULL,
    ma_loi INTEGER,
    thoi_gian_ms INTEGER,
    tham_so_rut_gon TEXT
);
CREATE TABLE IF NOT EXISTS az.cap_nhat(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc INTEGER NOT NULL,
    head TEXT,
    head_luc TEXT,
    npm TEXT,
    thay_doi_json TEXT
);
CREATE TABLE IF NOT EXISTS az.da_thay(khoa TEXT PRIMARY KEY, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS az.dong_bo(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bat_dau INTEGER,
    ket_thuc INTEGER,
    tu_ms INTEGER,
    trang_thai TEXT,
    so_hoi_thoai INTEGER,
    so_tin INTEGER,
    loi_json TEXT
);
CREATE TABLE IF NOT EXISTS az.dong_bo_hoi_thoai(
    partition TEXT PRIMARY KEY,
    thread_id TEXT,
    thread_type TEXT,
    last_ts INTEGER,
    last_msg_id TEXT,
    last_cli_msg_id TEXT,
    responded_by_me INTEGER,
    lan_dong_bo INTEGER
);
CREATE TABLE IF NOT EXISTS az.dong_bo_tin(
    partition TEXT NOT NULL,
    khoa TEXT NOT NULL,
    msg_id TEXT,
    cli_msg_id TEXT,
    uid_from TEXT,
    ts INTEGER,
    msg_type TEXT,
    status TEXT,
    content TEXT,
    meta_json TEXT,
    lan_dong_bo INTEGER,
    PRIMARY KEY(partition, khoa)
);
CREATE INDEX IF NOT EXISTS az.dong_bo_tin_ts ON dong_bo_tin(partition, ts);
";

fn da_attach(conn: &Connection) -> rusqlite::Result<bool> {
    let mut st = conn.prepare("PRAGMA database_list")?;
    let ten: Vec<String> = st.query_map([], |r| r.get(1))?.collect::<Result<_, _>>()?;
    Ok(ten.iter().any(|t| t == "az"))
}

fn attach_thu(conn: &Connection, path: &Path) -> Result<(), String> {
    let s = crate::db::loi_sqlite;
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT").map_err(s)?;
    }
    if da_attach(conn).map_err(s)? {
        conn.execute_batch("DETACH DATABASE az").map_err(s)?;
    }
    if let Some(cha) = path.parent().filter(|c| !c.as_os_str().is_empty()) {
        std::fs::create_dir_all(cha).map_err(|e| crate::clone::loi_os(&e, &cha.to_string_lossy()))?;
    }
    conn.execute("ATTACH DATABASE ? AS az", [path.to_string_lossy()]).map_err(s)?;
    let tx = conn.unchecked_transaction().map_err(s)?;
    tx.execute_batch(SCHEMA).map_err(s)?;
    tx.execute(
        "INSERT INTO az.meta(key, value) VALUES('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        [SCHEMA_VERSION.to_string()],
    )
    .map_err(s)?;
    tx.commit().map_err(s)
}

/// ATTACH autozalo.db AS az và dựng bảng. Không lỗi: hỏng → `{"error"}` và gỡ schema `az`.
pub fn attach(conn: &Connection, path: &Path) -> Map<String, Value> {
    let mut m = Map::new();
    match attach_thu(conn, path) {
        Ok(()) => {
            m.insert("ok".into(), json!(true));
        }
        Err(e) => {
            if !conn.is_autocommit() {
                let _ = conn.execute_batch("ROLLBACK");
            }
            if da_attach(conn).unwrap_or(false) {
                let _ = conn.execute_batch("DETACH DATABASE az");
            }
            m.insert("error".into(), json!(e));
        }
    }
    m
}

/// Ghi một lô sự kiện trong một transaction.
pub fn ghi_su_kien(conn: &Connection, ds: &[SuKienZalo]) -> rusqlite::Result<()> {
    if ds.is_empty() {
        return Ok(());
    }
    let tx = conn.unchecked_transaction()?;
    {
        let mut st = tx.prepare_cached(
            "INSERT INTO az.su_kien(luc, loai, thread_id, thread_type, tu_uid, tom_tat, du_lieu_json) VALUES(?,?,?,?,?,?,?)",
        )?;
        for e in ds {
            st.execute(params![e.luc, e.loai, e.thread_id, e.thread_type, e.tu_uid, e.tom_tat, e.du_lieu.to_string()])?;
        }
    }
    tx.commit()
}

/// Khoá chống trùng của sự kiện: tin / thu hồi theo `msgId`, bày tỏ theo `actionId`; thiếu hoặc loại khác → `None`.
pub fn khoa_trung(e: &SuKienZalo) -> Option<String> {
    let chuoi = |v: &Value| match v {
        Value::String(s) if !s.is_empty() => Some(s.clone()),
        Value::Number(n) => Some(n.to_string()),
        _ => None,
    };
    match e.loai {
        "message" | "undo" => chuoi(&e.du_lieu["data"]["msgId"]).map(|id| format!("tin:{id}")),
        "reaction" => chuoi(&e.du_lieu["data"]["actionId"]).map(|id| format!("bay_to:{id}")),
        _ => None,
    }
}

fn la_so(s: &str) -> bool {
    !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit())
}

/// So hai chuỗi số không dấu không giới hạn độ rộng: bỏ số 0 đầu, so độ dài rồi so từng ký tự.
pub fn so_sanh_so(a: &str, b: &str) -> Ordering {
    let (a, b) = (a.trim_start_matches('0'), b.trim_start_matches('0'));
    a.len().cmp(&b.len()).then_with(|| a.cmp(b))
}

/// Mốc đã lưu cho từng hàng đợi (`bu.moc.<hàng đợi>` trong `az.cai_dat`).
pub fn doc_moc(conn: &Connection) -> BTreeMap<String, String> {
    let mut ra = BTreeMap::new();
    let Ok(mut st) = conn.prepare("SELECT key, value FROM az.cai_dat WHERE key LIKE 'bu.moc.%'") else { return ra };
    let Ok(dong) = st.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?))) else { return ra };
    for (khoa, gia_tri) in dong.flatten() {
        let v: Option<String> = gia_tri.and_then(|s| serde_json::from_str::<Value>(&s).ok()).and_then(|v| v.as_str().map(str::to_owned));
        if let (Some(hang_doi), Some(v)) = (khoa.strip_prefix("bu.moc."), v) {
            if la_so(&v) {
                ra.insert(hang_doi.to_owned(), v);
            }
        }
    }
    ra
}

/// Ghi một lô sự kiện và các mốc trong một giao dịch. Sự kiện có khoá trùng đã thấy (`az.da_thay`) bị bỏ; mốc chỉ ghi
/// khi lớn hơn mốc đang có (so số; chuỗi không phải số bị bỏ). Trả số sự kiện đã ghi.
pub fn ghi_lo(conn: &Connection, ds: &[SuKienZalo], moc: &[(String, String)], bay_gio_ms: i64) -> rusqlite::Result<usize> {
    if ds.is_empty() && moc.is_empty() {
        return Ok(0);
    }
    let tx = conn.unchecked_transaction()?;
    let mut da_ghi = 0;
    {
        let mut them = tx.prepare_cached(
            "INSERT INTO az.su_kien(luc, loai, thread_id, thread_type, tu_uid, tom_tat, du_lieu_json) VALUES(?,?,?,?,?,?,?)",
        )?;
        let mut thay = tx.prepare_cached("INSERT OR IGNORE INTO az.da_thay(khoa, luc) VALUES(?, ?)")?;
        for e in ds {
            if let Some(khoa) = khoa_trung(e) {
                if thay.execute(params![khoa, bay_gio_ms])? == 0 {
                    continue;
                }
            }
            them.execute(params![e.luc, e.loai, e.thread_id, e.thread_type, e.tu_uid, e.tom_tat, e.du_lieu.to_string()])?;
            da_ghi += 1;
        }
    }
    let mut hien = doc_moc(&tx);
    for (hang_doi, m) in moc {
        if !la_so(m) || hang_doi.is_empty() {
            continue;
        }
        if hien.get(hang_doi).is_none_or(|cu| so_sanh_so(m, cu) == Ordering::Greater) {
            ghi_cai_dat(&tx, &format!("bu.moc.{hang_doi}"), &json!(m))?;
            hien.insert(hang_doi.clone(), m.clone());
        }
    }
    tx.commit()?;
    Ok(da_ghi)
}

/// Một dòng nhật ký gọi (`ket_qua`: ok / loi / khoa / gioi_han). Không ghi giá trị tham số nhạy cảm: người gọi
/// truyền bản rút gọn.
pub fn ghi_goi(conn: &Connection, luc: i64, ham: &str, ket_qua: &str, ma_loi: Option<i64>, ms: i64, tham_so_rut_gon: &str) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO az.goi(luc, ham, ket_qua, ma_loi, thoi_gian_ms, tham_so_rut_gon) VALUES(?,?,?,?,?,?)",
        params![luc, ham, ket_qua, ma_loi, ms, tham_so_rut_gon],
    )?;
    Ok(())
}

/// Xoá sự kiện quá 30 ngày hoặc ngoài 50.000 dòng mới nhất; nhật ký gọi ngoài 2.000 dòng mới nhất; lần kiểm cập nhật
/// zca-js ngoài 100 dòng mới nhất.
pub fn don_dep(conn: &Connection, bay_gio_ms: i64) -> rusqlite::Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute("DELETE FROM az.su_kien WHERE luc < ?", [bay_gio_ms - GIU_NGAY * NGAY_MS])?;
    tx.execute("DELETE FROM az.da_thay WHERE luc < ?", [bay_gio_ms - GIU_NGAY * NGAY_MS])?;
    for (bang, giu) in [("su_kien", GIU_SU_KIEN), ("goi", GIU_GOI), ("cap_nhat", GIU_CAP_NHAT)] {
        let moc: Option<i64> = tx
            .query_row(&format!("SELECT id FROM az.{bang} ORDER BY id DESC LIMIT 1 OFFSET ?"), [giu], |r| r.get(0))
            .optional()?;
        if let Some(moc) = moc {
            tx.execute(&format!("DELETE FROM az.{bang} WHERE id <= ?"), [moc])?;
        }
    }
    tx.commit()
}

/// Cài đặt AutoZalo (`az.cai_dat`, giá trị là JSON).
#[derive(Debug, Clone, PartialEq)]
pub struct CaiDat {
    pub mo_khoa: BTreeSet<NhomKhoa>,
    pub moi_giay: f64,
    pub don_toi_da: u32,
    pub tra_sdt_moi_gio: u32,
    pub shortcut: Option<PathBuf>,
    pub luu_su_kien: bool,
    /// Tự bù tin lỡ (`bu.bat`).
    pub bu_bat: bool,
}

impl Default for CaiDat {
    fn default() -> Self {
        Self { mo_khoa: BTreeSet::new(), moi_giay: 1.0, don_toi_da: 3, tra_sdt_moi_gio: 10, shortcut: None, luu_su_kien: true, bu_bat: false }
    }
}

/// Đọc cài đặt; khoá thiếu hoặc giá trị hỏng → mặc định.
pub fn doc_cai_dat(conn: &Connection) -> CaiDat {
    let mut cd = CaiDat::default();
    let Ok(mut st) = conn.prepare("SELECT key, value FROM az.cai_dat") else { return cd };
    let Ok(dong) = st.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?))) else { return cd };
    for (khoa, gia_tri) in dong.flatten() {
        let v: Value = gia_tri.as_deref().and_then(|s| serde_json::from_str(s).ok()).unwrap_or(Value::Null);
        let so_nguyen = |v: &Value| v.as_u64().and_then(|n| u32::try_from(n).ok()).filter(|n| *n >= 1);
        match khoa.as_str() {
            "gioi_han.moi_giay" => {
                if let Some(x) = v.as_f64().filter(|x| x.is_finite() && *x > 0.0) {
                    cd.moi_giay = x;
                }
            }
            "gioi_han.don_toi_da" => cd.don_toi_da = so_nguyen(&v).unwrap_or(cd.don_toi_da),
            "gioi_han.tra_sdt_moi_gio" => cd.tra_sdt_moi_gio = so_nguyen(&v).unwrap_or(cd.tra_sdt_moi_gio),
            "chrome.shortcut" => cd.shortcut = v.as_str().filter(|s| !s.trim().is_empty()).map(PathBuf::from),
            "luu_su_kien" => cd.luu_su_kien = v.as_bool().unwrap_or(true),
            "bu.bat" => cd.bu_bat = v.as_bool().unwrap_or(false),
            k => {
                if let Some(nhom) = k.strip_prefix("mo_khoa.").and_then(NhomKhoa::tu_chuoi) {
                    if v.as_bool() == Some(true) {
                        cd.mo_khoa.insert(nhom);
                    } else {
                        cd.mo_khoa.remove(&nhom);
                    }
                }
            }
        }
    }
    cd
}

/// Ghi (đè) một khoá cài đặt, giá trị lưu dạng JSON.
pub fn ghi_cai_dat(conn: &Connection, khoa: &str, gia_tri: &Value) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO az.cai_dat(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        params![khoa, gia_tri.to_string()],
    )?;
    Ok(())
}
