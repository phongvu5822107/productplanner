//! `data/autozalo.db`, ATTACH vào kết nối chính với schema `az` (cùng cách `bom`, `dh`, `flow`): cài đặt, sự kiện
//! (ghi theo lô, giữ 30 ngày / 50.000 dòng), nhật ký gọi (2.000 dòng), lịch sử cập nhật zca-js. Không lưu cookie,
//! `zpw_enk`, `imei`.
use std::collections::{BTreeSet, HashSet};
use std::path::{Path, PathBuf};

use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Map, Value};
use sha2::{Digest, Sha256};

use super::danh_muc::NhomKhoa;
use super::nghe::SuKienZalo;

/// Bản 3 (16/12/2026): gộp tin trùng nội dung, khoá chống trùng `noi_dung:…` (`nang_cap_v3`).
pub const SCHEMA_VERSION: i64 = 3;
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
    // DB mới thì ghi bản hiện tại; DB cũ giữ số cũ tới khi `nang_cap_v3` sao lưu rồi gộp xong.
    tx.execute("INSERT OR IGNORE INTO az.meta(key, value) VALUES('schema_version', ?)", [SCHEMA_VERSION.to_string()]).map_err(s)?;
    tx.commit().map_err(s)
}

/// Kết quả `nang_cap_v3`: bản sao vừa tạo (không nâng thì `None`) và số dòng tin đã gộp.
#[derive(Debug, Clone, PartialEq)]
pub struct NangCapV3 {
    pub ban_sao: Option<PathBuf>,
    pub da_gop: usize,
}

/// Sao lưu schema `az` ra `thu_muc/autozalo-YYYYMMDD-HHMMSS.db` (trùng tên thì thêm `-1`, `-2`…) bằng `VACUUM az INTO`.
pub fn sao_luu_az(conn: &Connection, thu_muc: &Path, gio: chrono::NaiveDateTime) -> Result<PathBuf, String> {
    sao_luu_bang(conn, thu_muc, gio, |c, tam| {
        c.execute("VACUUM az INTO ?", [tam.to_string_lossy().as_ref()]).map(|_| ()).map_err(crate::db::loi_sqlite)
    })
}

/// Khung của `sao_luu_az` với bước ghi `ghi` (test thay bước ghi để giả lỗi giữa chừng). Ghi vào `<tên>.tmp` rồi mới đổi
/// tên, nên tệp mang tên bản sao luôn là bản sao đủ. Ghi lỗi (vd. đầy đĩa) thì dọn tệp tạm và `-journal` của nó để không
/// giữ chỗ đĩa; tệp tạm còn sót của lần trước (app tắt giữa lúc sao lưu) cũng được dọn trước khi ghi.
#[doc(hidden)]
pub fn sao_luu_bang(
    conn: &Connection,
    thu_muc: &Path,
    gio: chrono::NaiveDateTime,
    ghi: impl FnOnce(&Connection, &Path) -> Result<(), String>,
) -> Result<PathBuf, String> {
    std::fs::create_dir_all(thu_muc).map_err(|e| crate::clone::loi_os(&e, &thu_muc.to_string_lossy()))?;
    if let Ok(ds) = std::fs::read_dir(thu_muc) {
        for e in ds.flatten() {
            let ten = e.file_name().to_string_lossy().into_owned();
            if ten.starts_with("autozalo-") && (ten.ends_with(".db.tmp") || ten.ends_with(".db.tmp-journal")) {
                let _ = std::fs::remove_file(e.path());
            }
        }
    }
    let goc = format!("autozalo-{}", gio.format("%Y%m%d-%H%M%S"));
    let mut ban_sao = thu_muc.join(format!("{goc}.db"));
    let mut n = 1;
    while ban_sao.exists() {
        ban_sao = thu_muc.join(format!("{goc}-{n}.db"));
        n += 1;
    }
    let them = |duoi: &str| {
        let mut s = ban_sao.clone().into_os_string();
        s.push(duoi);
        PathBuf::from(s)
    };
    let (tam, nhat_ky) = (them(".tmp"), them(".tmp-journal"));
    let don = || {
        let _ = std::fs::remove_file(&tam);
        let _ = std::fs::remove_file(&nhat_ky);
    };
    if let Err(e) = ghi(conn, &tam) {
        don();
        return Err(e);
    }
    if let Err(e) = std::fs::rename(&tam, &ban_sao) {
        don();
        return Err(crate::clone::loi_os(&e, &ban_sao.to_string_lossy()));
    }
    let _ = std::fs::remove_file(&nhat_ky);
    Ok(ban_sao)
}

/// Nâng `autozalo.db` lên bản 3 (16/12/2026). Đã ở bản 3 thì không làm gì. Trước hết sao lưu (`sao_luu_az`); sao lưu
/// lỗi thì trả lỗi, không gộp, giữ số phiên bản cũ (lần mở sau thử lại). Rồi trong một giao dịch: gộp các dòng `message` trùng
/// `khoa_noi_dung` (giữ id nhỏ nhất), điền mọi khoá chống trùng của tin còn lại vào `da_thay` (lúc = `luc` của dòng),
/// ghi `schema_version = 3`.
pub fn nang_cap_v3(conn: &Connection, thu_muc_sao_luu: &Path, gio: chrono::NaiveDateTime) -> Result<NangCapV3, String> {
    let s = crate::db::loi_sqlite;
    let phien_ban: Option<i64> = conn
        .query_row("SELECT value FROM az.meta WHERE key = 'schema_version'", [], |r| r.get::<_, String>(0))
        .optional()
        .map_err(s)?
        .and_then(|v| v.trim().parse().ok());
    if phien_ban.is_none_or(|v| v >= 3) {
        return Ok(NangCapV3 { ban_sao: None, da_gop: 0 });
    }
    if !conn.is_autocommit() {
        return Err("autozalo.db đang trong một giao dịch: chưa sao lưu được".into());
    }
    let ban_sao = sao_luu_az(conn, thu_muc_sao_luu, gio)?;

    let tx = rusqlite::Transaction::new_unchecked(conn, rusqlite::TransactionBehavior::Immediate).map_err(s)?;
    let dong: Vec<(i64, i64, Option<String>)> = tx
        .prepare("SELECT id, luc, du_lieu_json FROM az.su_kien WHERE loai = 'message' ORDER BY id")
        .map_err(s)?
        .query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))
        .map_err(s)?
        .collect::<Result<_, _>>()
        .map_err(s)?;
    let mut da_thay = HashSet::new();
    let mut bo = Vec::new();
    let mut giu = Vec::new();
    for (id, luc, tho) in dong {
        let du_lieu: Value = tho.and_then(|t| serde_json::from_str(&t).ok()).unwrap_or(Value::Null);
        if khoa_noi_dung(&du_lieu).is_some_and(|k| !da_thay.insert(k)) {
            bo.push(id);
        } else {
            giu.push((luc, du_lieu));
        }
    }
    {
        let mut xoa = tx.prepare("DELETE FROM az.su_kien WHERE id = ?").map_err(s)?;
        for id in &bo {
            xoa.execute([id]).map_err(s)?;
        }
        let mut thay = tx.prepare("INSERT OR IGNORE INTO az.da_thay(khoa, luc) VALUES(?, ?)").map_err(s)?;
        for (luc, du_lieu) in &giu {
            for k in khoa_cua("message", du_lieu) {
                thay.execute(params![k, luc]).map_err(s)?;
            }
        }
    }
    tx.execute(
        "INSERT INTO az.meta(key, value) VALUES('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        [SCHEMA_VERSION.to_string()],
    )
    .map_err(s)?;
    tx.commit().map_err(s)?;
    Ok(NangCapV3 { ban_sao: Some(ban_sao), da_gop: bo.len() })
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

/// Chuỗi id (chuỗi khác rỗng hoặc số); còn lại `None`.
fn chuoi(v: &Value) -> Option<String> {
    match v {
        Value::String(s) if !s.is_empty() => Some(s.clone()),
        Value::Number(n) => Some(n.to_string()),
        _ => None,
    }
}

/// JSON gọn, khoá object sắp tăng dần ở mọi tầng. `serde_json` bật `preserve_order` (giữ thứ tự như lúc nhận), nên
/// hai lần Zalo giao lại cùng một tệp/ảnh với thứ tự khoá khác vẫn ra cùng một chuỗi.
pub fn json_chuan(v: &Value) -> String {
    fn sap(v: &Value) -> Value {
        match v {
            Value::Object(m) => {
                let mut khoa: Vec<&String> = m.keys().collect();
                khoa.sort();
                Value::Object(khoa.into_iter().map(|k| (k.clone(), sap(&m[k]))).collect())
            }
            Value::Array(a) => Value::Array(a.iter().map(sap).collect()),
            khac => khac.clone(),
        }
    }
    sap(v).to_string()
}

/// Khoá nội dung của một tin: hội thoại `threadId` + người gửi `data.uidFrom` + giờ gửi `data.ts` (ms; chuỗi hay số đều
/// về số nguyên) + sha256 của `data.content` đã chuẩn hoá. Có hội thoại (16/12, anh duyệt sau review) để một tin được
/// chuyển tiếp vào nhiều hội thoại cùng lúc không bị gộp làm một; Zalo giao lại thì vẫn cùng hội thoại. Thiếu (hoặc sai
/// kiểu) một trong bốn thì `None`.
pub fn khoa_noi_dung(du_lieu: &Value) -> Option<String> {
    let hoi_thoai = chuoi(&du_lieu["threadId"])?;
    let d = &du_lieu["data"];
    let uid = chuoi(&d["uidFrom"])?;
    let ts = match &d["ts"] {
        Value::String(s) => s.trim().parse::<i64>().ok()?,
        Value::Number(n) => n.as_i64()?,
        _ => return None,
    };
    let nd = &d["content"];
    if nd.is_null() {
        return None;
    }
    let bam: String = Sha256::digest(json_chuan(nd).as_bytes()).iter().map(|b| format!("{b:02x}")).collect();
    Some(format!("noi_dung:{hoi_thoai}:{uid}:{ts}:{bam}"))
}

/// Các khoá chống trùng của một sự kiện: tin theo `msgId` và theo nội dung (`khoa_noi_dung`), thu hồi theo `msgId`, bày
/// tỏ theo `actionId`; thiếu dữ liệu thì bớt khoá đó; loại khác không có khoá.
pub fn khoa_cua(loai: &str, du_lieu: &Value) -> Vec<String> {
    let d = &du_lieu["data"];
    match loai {
        "message" => chuoi(&d["msgId"]).map(|id| format!("tin:{id}")).into_iter().chain(khoa_noi_dung(du_lieu)).collect(),
        "undo" => chuoi(&d["msgId"]).map(|id| format!("tin:{id}")).into_iter().collect(),
        "reaction" => chuoi(&d["actionId"]).map(|id| format!("bay_to:{id}")).into_iter().collect(),
        _ => Vec::new(),
    }
}

/// `khoa_cua` của sự kiện `e`.
pub fn khoa_trung(e: &SuKienZalo) -> Vec<String> {
    khoa_cua(e.loai, &e.du_lieu)
}

/// Ghi một lô sự kiện trong một giao dịch. Sự kiện có **một** khoá trùng đã thấy (`az.da_thay`, kể cả khoá vừa thêm
/// trong cùng lô) bị bỏ; sự kiện được ghi thì thêm mọi khoá của nó. Trả số sự kiện đã ghi.
pub fn ghi_lo(conn: &Connection, ds: &[SuKienZalo], bay_gio_ms: i64) -> rusqlite::Result<usize> {
    if ds.is_empty() {
        return Ok(0);
    }
    let tx = conn.unchecked_transaction()?;
    let mut da_ghi = 0;
    {
        let mut them = tx.prepare_cached(
            "INSERT INTO az.su_kien(luc, loai, thread_id, thread_type, tu_uid, tom_tat, du_lieu_json) VALUES(?,?,?,?,?,?,?)",
        )?;
        let mut co = tx.prepare_cached("SELECT EXISTS(SELECT 1 FROM az.da_thay WHERE khoa = ?)")?;
        let mut thay = tx.prepare_cached("INSERT OR IGNORE INTO az.da_thay(khoa, luc) VALUES(?, ?)")?;
        'su_kien: for e in ds {
            let khoa = khoa_trung(e);
            for k in &khoa {
                if co.query_row([k], |r| r.get::<_, bool>(0))? {
                    continue 'su_kien;
                }
            }
            for k in &khoa {
                thay.execute(params![k, bay_gio_ms])?;
            }
            them.execute(params![e.luc, e.loai, e.thread_id, e.thread_type, e.tu_uid, e.tom_tat, e.du_lieu.to_string()])?;
            da_ghi += 1;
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
}

impl Default for CaiDat {
    fn default() -> Self {
        Self { mo_khoa: BTreeSet::new(), moi_giay: 1.0, don_toi_da: 3, tra_sdt_moi_gio: 10, shortcut: None, luu_su_kien: true }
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

// ---- Dữ liệu đồng bộ từ điện thoại (`syncMessages`, P5) ----

/// Một lần đồng bộ để ghi vào `dong_bo`. `trang_thai` ∈ `"xong"`, `"loi"`, `"huy"`; `loi`: lỗi theo partition (xong) hoặc
/// thông báo lỗi (lỗi, huỷ).
pub struct LanDongBo {
    pub bat_dau: i64,
    pub ket_thuc: i64,
    pub tu_ms: i64,
    pub trang_thai: &'static str,
    pub loi: Value,
}

/// Khoá tin trong `dong_bo_tin`: `msgId`, hoặc `c<cliMsgId>` khi `msgId` là `"0"`.
fn khoa_tin_dong_bo(t: &Value) -> String {
    match t["msgId"].as_str() {
        Some(m) if m != "0" => m.to_owned(),
        _ => format!("c{}", t["cliMsgId"].as_str().unwrap_or_default()),
    }
}

/// Ghi một lần đồng bộ trong một transaction. `"xong"`: upsert hội thoại (theo partition) và tin (theo partition, khoá
/// tin) của `ket_qua` (`{conversations, errors}` của `syncMessages`), đồng bộ lại thì ghi đè, không nhân đôi; lỗi hay huỷ
/// chỉ ghi dòng `dong_bo` (không ghi dữ liệu dở). Trả `{lan, so_hoi_thoai, so_tin, loi}`.
pub fn luu_dong_bo(conn: &Connection, lan: &LanDongBo, ket_qua: Option<&Value>) -> rusqlite::Result<Value> {
    let hoi_thoai: &[Value] = match (lan.trang_thai, ket_qua) {
        ("xong", Some(kq)) => kq["conversations"].as_array().map_or(&[], Vec::as_slice),
        _ => &[],
    };
    let so_tin: usize = hoi_thoai.iter().map(|h| h["messages"].as_array().map_or(0, Vec::len)).sum();
    let tx = conn.unchecked_transaction()?;
    tx.execute(
        "INSERT INTO az.dong_bo(bat_dau, ket_thuc, tu_ms, trang_thai, so_hoi_thoai, so_tin, loi_json) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![lan.bat_dau, lan.ket_thuc, lan.tu_ms, lan.trang_thai, hoi_thoai.len() as i64, so_tin as i64, lan.loi.to_string()],
    )?;
    let id = tx.last_insert_rowid();
    {
        let mut ht = tx.prepare(
            "INSERT INTO az.dong_bo_hoi_thoai(partition, thread_id, thread_type, last_ts, last_msg_id, last_cli_msg_id, \
             responded_by_me, lan_dong_bo) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT(partition) DO UPDATE SET \
             thread_id = excluded.thread_id, thread_type = excluded.thread_type, last_ts = excluded.last_ts, \
             last_msg_id = excluded.last_msg_id, last_cli_msg_id = excluded.last_cli_msg_id, \
             responded_by_me = excluded.responded_by_me, lan_dong_bo = excluded.lan_dong_bo",
        )?;
        let mut tin = tx.prepare(
            "INSERT INTO az.dong_bo_tin(partition, khoa, msg_id, cli_msg_id, uid_from, ts, msg_type, status, content, meta_json, \
             lan_dong_bo) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11) ON CONFLICT(partition, khoa) DO UPDATE SET \
             msg_id = excluded.msg_id, cli_msg_id = excluded.cli_msg_id, uid_from = excluded.uid_from, ts = excluded.ts, \
             msg_type = excluded.msg_type, status = excluded.status, content = excluded.content, \
             meta_json = excluded.meta_json, lan_dong_bo = excluded.lan_dong_bo",
        )?;
        for h in hoi_thoai {
            let partition = h["partition"].as_str().unwrap_or_default();
            let loai = if h["type"] == 1 { "group" } else { "user" };
            ht.execute(params![
                partition,
                h["threadId"].as_str(),
                loai,
                h["lastTs"].as_i64(),
                h["lastMsgId"].as_str(),
                h["lastCliMsgId"].as_str(),
                h["respondedByMe"].as_bool().map(i64::from),
                id
            ])?;
            for t in h["messages"].as_array().into_iter().flatten() {
                tin.execute(params![
                    partition,
                    khoa_tin_dong_bo(t),
                    t["msgId"].as_str(),
                    t["cliMsgId"].as_str(),
                    t["uidFrom"].as_str(),
                    t["ts"].as_i64(),
                    t["msgType"].as_i64(),
                    t["status"].as_i64(),
                    t["content"].as_str(),
                    t.get("meta").map(Value::to_string),
                    id
                ])?;
            }
        }
    }
    tx.commit()?;
    Ok(json!({"lan": id, "so_hoi_thoai": hoi_thoai.len(), "so_tin": so_tin, "loi": lan.loi}))
}

/// `{lan: [50 lần mới nhất], hoi_thoai: [mọi hội thoại đã đồng bộ kèm so_tin, last_ts giảm dần]}`.
pub fn ds_dong_bo(conn: &Connection) -> rusqlite::Result<Value> {
    let mut st = conn.prepare(
        "SELECT id, bat_dau, ket_thuc, tu_ms, trang_thai, so_hoi_thoai, so_tin, loi_json FROM az.dong_bo ORDER BY id DESC LIMIT 50",
    )?;
    let lan = st
        .query_map([], |r| {
            let loi: Option<String> = r.get(7)?;
            Ok(json!({
                "id": r.get::<_, i64>(0)?, "bat_dau": r.get::<_, Option<i64>>(1)?, "ket_thuc": r.get::<_, Option<i64>>(2)?,
                "tu_ms": r.get::<_, Option<i64>>(3)?, "trang_thai": r.get::<_, Option<String>>(4)?,
                "so_hoi_thoai": r.get::<_, Option<i64>>(5)?, "so_tin": r.get::<_, Option<i64>>(6)?,
                "loi": loi.and_then(|s| serde_json::from_str::<Value>(&s).ok()).unwrap_or(Value::Null),
            }))
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    let mut st = conn.prepare(
        "SELECT h.partition, h.thread_id, h.thread_type, h.last_ts, h.last_msg_id, h.last_cli_msg_id, h.responded_by_me, \
         h.lan_dong_bo, (SELECT COUNT(*) FROM az.dong_bo_tin t WHERE t.partition = h.partition) \
         FROM az.dong_bo_hoi_thoai h ORDER BY h.last_ts DESC, h.partition",
    )?;
    let hoi_thoai = st
        .query_map([], |r| {
            Ok(json!({
                "partition": r.get::<_, String>(0)?, "thread_id": r.get::<_, Option<String>>(1)?,
                "thread_type": r.get::<_, Option<String>>(2)?, "last_ts": r.get::<_, Option<i64>>(3)?,
                "last_msg_id": r.get::<_, Option<String>>(4)?, "last_cli_msg_id": r.get::<_, Option<String>>(5)?,
                "responded_by_me": r.get::<_, Option<i64>>(6)?.map(|x| x != 0),
                "lan_dong_bo": r.get::<_, Option<i64>>(7)?, "so_tin": r.get::<_, i64>(8)?,
            }))
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    Ok(json!({"lan": lan, "hoi_thoai": hoi_thoai}))
}

/// Tin đã đồng bộ của `partition`, mới nhất trước, `so` tin có `ts` < `truoc` (không có: từ tin mới nhất) →
/// `{items, con}` (`con`: còn tin cũ hơn).
pub fn tin_dong_bo(conn: &Connection, partition: &str, truoc: Option<i64>, so: i64) -> rusqlite::Result<Value> {
    let mut st = conn.prepare(
        "SELECT partition, khoa, msg_id, cli_msg_id, uid_from, ts, CAST(msg_type AS INTEGER), CAST(status AS INTEGER), \
         content, meta_json, lan_dong_bo FROM az.dong_bo_tin WHERE partition = ?1 AND (?2 IS NULL OR ts < ?2) \
         ORDER BY ts DESC, khoa DESC LIMIT ?3",
    )?;
    let mut items = st
        .query_map(params![partition, truoc, so + 1], |r| {
            let meta: Option<String> = r.get(9)?;
            Ok(json!({
                "partition": r.get::<_, String>(0)?, "khoa": r.get::<_, String>(1)?, "msg_id": r.get::<_, Option<String>>(2)?,
                "cli_msg_id": r.get::<_, Option<String>>(3)?, "uid_from": r.get::<_, Option<String>>(4)?,
                "ts": r.get::<_, Option<i64>>(5)?, "msg_type": r.get::<_, Option<i64>>(6)?, "status": r.get::<_, Option<i64>>(7)?,
                "content": r.get::<_, Option<String>>(8)?,
                "meta": meta.and_then(|s| serde_json::from_str::<Value>(&s).ok()).unwrap_or(Value::Null),
                "lan_dong_bo": r.get::<_, Option<i64>>(10)?,
            }))
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    let con = items.len() as i64 > so;
    items.truncate(so.max(0) as usize);
    Ok(json!({"items": items, "con": con}))
}

/// Xoá mọi dữ liệu đồng bộ (nút Xoá dữ liệu đồng bộ) → `{ok, da_xoa: {lan, hoi_thoai, tin}}`.
pub fn xoa_dong_bo(conn: &Connection) -> rusqlite::Result<Value> {
    let tx = conn.unchecked_transaction()?;
    let tin = tx.execute("DELETE FROM az.dong_bo_tin", [])?;
    let hoi_thoai = tx.execute("DELETE FROM az.dong_bo_hoi_thoai", [])?;
    let lan = tx.execute("DELETE FROM az.dong_bo", [])?;
    tx.commit()?;
    Ok(json!({"ok": true, "da_xoa": {"lan": lan, "hoi_thoai": hoi_thoai, "tin": tin}}))
}
