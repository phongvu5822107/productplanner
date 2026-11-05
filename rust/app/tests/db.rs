//! `db` — port phần còn áp dụng của tests/test_db_migrate.py (spec §9.1: bản Rust chỉ
//! mở / tạo DB v6; nâng cấp v1→v5 là việc của bản Python `python-final`) + schema
//! giống hệt bản Python + chuẩn hoá mã giống hệt.
use std::path::{Path, PathBuf};

use productplanner::db::{self, DbLoi};
use serde_json::Value;

fn golden() -> Value {
    let p = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/db_golden.json");
    serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()
}

fn bang(conn: &rusqlite::Connection) -> Vec<String> {
    conn.prepare("SELECT name FROM sqlite_master WHERE type='table'").unwrap()
        .query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect()
}

fn bak(dir: &Path) -> Vec<PathBuf> {
    let mut v: Vec<PathBuf> = std::fs::read_dir(dir).unwrap().map(|e| e.unwrap().path())
        .filter(|p| p.to_string_lossy().contains(".bak")).collect();
    v.sort();
    v
}

// --- TestNangCap (phần áp dụng) ----------------------------------------------

#[test]
fn test_mo_lan_hai_khong_lam_gi() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    drop(db::open_db(&p).unwrap());
    let conn = db::open_db(&p).unwrap();
    assert!(!db::migrate(&conn).unwrap());
    assert!(bak(t.path()).is_empty());
}

#[test]
fn test_db_moi_khong_can_nang_cap() {
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    assert!(!db::migrate(&conn).unwrap());
    assert!(!bang(&conn).contains(&"cell_changes".to_string()));
    assert_eq!(db::get_setting(&conn, "db_version").as_deref(), Some("6"));
}

#[test]
fn test_db_phien_ban_moi_hon_thi_tu_choi() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let conn = db::open_db(&p).unwrap();
    db::set_setting(&conn, "db_version", Some("99")).unwrap();
    drop(conn);
    let loi = db::open_db(&p).unwrap_err();
    assert!(matches!(loi, DbLoi::MoiHon(99)), "{loi:?}");
    assert_eq!(loi.to_string(), "DB phiên bản 99 mới hơn bản code này (6) — cập nhật Product Planner");
    let kiem = db::connect(&p).unwrap();
    assert_eq!(db::get_setting(&kiem, "db_version").as_deref(), Some("99"));
    assert!(bang(&kiem).contains(&"changes".to_string()));
}

// --- TestNangCapV2LenV3 (phần áp dụng) ----------------------------------------

#[test]
fn test_mo_lan_hai_khong_lam_gi_v3() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    drop(db::open_db(&p).unwrap());
    let conn = db::connect(&p).unwrap();
    assert!(!db::migrate(&conn).unwrap());
}

#[test]
fn test_tu_choi_ban_moi_hon() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    drop(db::open_db(&p).unwrap());
    let conn = db::connect(&p).unwrap();
    db::set_setting(&conn, "db_version", Some("7")).unwrap();
    drop(conn);
    assert!(matches!(db::open_db(&p), Err(DbLoi::MoiHon(7))));
}

// --- TestNangCapV3LenV4 / V4LenV5 (phần áp dụng: sao lưu) ------------------------

#[test]
fn test_sao_luu_truoc_khi_nang() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let conn = db::open_db(&p).unwrap();
    db::set_setting(&conn, "source_path", Some("x.xlsx")).unwrap();
    let ra = db::sao_luu(&conn, 6).unwrap().unwrap();
    assert_eq!(ra.file_name().unwrap(), "pp-v6.bak");
    let k = db::connect(&ra).unwrap();
    assert_eq!(db::get_setting(&k, "source_path").as_deref(), Some("x.xlsx"));
}

#[test]
fn test_khong_ghi_de_ban_sao_luu_cu() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let cu = t.path().join("pp-v6.bak");
    std::fs::write(&cu, b"ban cu").unwrap();
    let conn = db::open_db(&p).unwrap();
    db::sao_luu(&conn, 6).unwrap().unwrap();
    assert_eq!(std::fs::read(&cu).unwrap(), b"ban cu");
    assert_eq!(bak(t.path()).len(), 2);
}

#[test]
fn test_db_moi_khong_sao_luu() {
    let t = tempfile::tempdir().unwrap();
    drop(db::open_db(&t.path().join("moi.db")).unwrap());
    assert!(bak(t.path()).is_empty());
}

#[test]
fn test_sao_luu_hong_giua_chung_khong_de_lai_file_do() {
    // Bản sao dở mang đúng tên README chỉ để khôi phục là cái bẫy.
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("pp.db")).unwrap();
    // Như Python: sqlite3.connect(tam) đã tạo file .tmp rồi _chep mới hỏng.
    let loi = db::sao_luu_voi(&conn, 4, |_, tam| {
        std::fs::write(tam, b"do dang").unwrap();
        Err(rusqlite::Error::InvalidQuery)
    });
    assert!(loi.is_err());
    assert!(bak(t.path()).is_empty(), "{:?}", bak(t.path()));
}

// --- Thêm cho bản Rust ---------------------------------------------------------

#[test]
fn schema_moi_giong_python() {
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    let ra: Vec<Vec<String>> = conn.prepare(
        "SELECT type, name, tbl_name, sql FROM sqlite_master \
         WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE 'products_fts_%' ORDER BY rowid").unwrap()
        .query_map([], |r| Ok(vec![r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?])).unwrap()
        .map(Result::unwrap).collect();
    let g = golden();
    let mong: Vec<Vec<String>> = g["master"].as_array().unwrap().iter()
        .map(|x| x.as_array().unwrap().iter().map(|v| v.as_str().unwrap().to_string()).collect()).collect();
    assert_eq!(ra, mong);
    let st: Vec<Vec<String>> = conn.prepare("SELECT key, value FROM settings ORDER BY key").unwrap()
        .query_map([], |r| Ok(vec![r.get(0)?, r.get(1)?])).unwrap().map(Result::unwrap).collect();
    let mong_st: Vec<Vec<String>> = g["settings"].as_array().unwrap().iter()
        .map(|x| x.as_array().unwrap().iter().map(|v| v.as_str().unwrap().to_string()).collect()).collect();
    assert_eq!(st, mong_st);
    assert!(db::has_fts5(&conn));
}

#[test]
fn tu_choi_db_cu_hon_v6() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let conn = db::open_db(&p).unwrap();
    db::set_setting(&conn, "db_version", Some("5")).unwrap();
    drop(conn);
    let loi = db::open_db(&p).unwrap_err();
    assert!(matches!(loi, DbLoi::CuHon(5)), "{loi:?}");
    assert!(loi.to_string().contains("python-final"), "{loi}");
    // Không đụng gì: vẫn là v5, không sao lưu.
    assert_eq!(db::get_setting(&db::connect(&p).unwrap(), "db_version").as_deref(), Some("5"));
    assert!(bak(t.path()).is_empty());
}

#[test]
fn golden_normalize() {
    for x in golden()["normalize"].as_array().unwrap() {
        let s = x[0].as_str().unwrap();
        assert_eq!(db::normalize_model(s), x[1].as_str().unwrap(), "normalize_model({s:?})");
        assert_eq!(db::normalize_label(s).as_deref(), x[2].as_str(), "normalize_label({s:?})");
    }
}

#[test]
fn py_lower_trong_sql() {
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    let v: String = conn.query_row("SELECT py_lower('ỔN ĐỊNH ΣΑΣ')", [], |r| r.get(0)).unwrap();
    assert_eq!(v, "ổn định σας");
    let n: Option<i64> = conn.query_row("SELECT py_lower(NULL)", [], |r| r.get(0)).unwrap();
    assert_eq!(n, None);
}

#[test]
fn test_mo_lan_hai_khong_sao_luu_them() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    drop(db::open_db(&p).unwrap());
    drop(db::open_db(&p).unwrap());
    assert!(bak(t.path()).is_empty());
}

#[test]
fn test_vacuum_thu_nho_file() {
    // Bản Rust không nâng cấp, nhưng init vẫn VACUUM lại khi freelist > 1000 (VACUUM
    // của lần nâng trước bằng bản Python có thể đã hỏng).
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let conn = db::open_db(&p).unwrap();
    conn.execute_batch("CREATE TABLE rac(x BLOB)").unwrap();
    for _ in 0..3000 {
        conn.execute("INSERT INTO rac VALUES(zeroblob(4000))", []).unwrap();
    }
    conn.execute_batch("DROP TABLE rac").unwrap();
    let freelist: i64 = conn.query_row("PRAGMA freelist_count", [], |r| r.get(0)).unwrap();
    assert!(freelist > 1000, "{freelist}");
    drop(conn);
    let truoc = std::fs::metadata(&p).unwrap().len();
    let conn = db::open_db(&p).unwrap();
    let wal = t.path().join("pp.db-wal");
    if wal.exists() {
        assert!(std::fs::metadata(&wal).unwrap().len() <= 1 << 20);
    }
    drop(conn);
    assert!(std::fs::metadata(&p).unwrap().len() < truoc / 2);
}

#[test]
fn v6_con_dau_vet_ban_cu_thi_tu_choi() {
    // cell_changes = bản code v1 vừa mở DB này: bản Python mới điền lại cột từ extra;
    // bản Rust không làm việc đó (§9.1) → từ chối, không đụng gì.
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let conn = db::open_db(&p).unwrap();
    conn.execute_batch("CREATE TABLE cell_changes(id INTEGER)").unwrap();
    drop(conn);
    assert!(matches!(db::open_db(&p), Err(DbLoi::CuHon(6))));
    assert!(bang(&db::connect(&p).unwrap()).contains(&"cell_changes".to_string()));
}

#[test]
fn fts_tao_lan_dau_tren_bang_co_dong() {
    // DB dùng lần đầu ở máy không có FTS5: products có dòng mà chưa có chỉ mục. Tạo
    // FTS lần đầu phải rebuild ngay, không thì trigger AFTER UPDATE báo "malformed".
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("pp.db");
    let conn = db::open_db(&p).unwrap();
    conn.execute_batch(
        "DROP TRIGGER products_ai; DROP TRIGGER products_ad; DROP TRIGGER products_au; DROP TABLE products_fts;
         INSERT INTO products(model_norm, model, brand, is_present, created_at, updated_at)
         VALUES('ABC-100','ABC-100','Tengen',1,'t','t');").unwrap();
    drop(conn);
    let conn = db::open_db(&p).unwrap();
    conn.execute_batch("INSERT INTO products_fts(products_fts) VALUES('integrity-check')").unwrap();
    conn.execute("UPDATE products SET brand='Khác' WHERE model_norm='ABC-100'", []).unwrap();
    let n: i64 = conn.query_row("SELECT count(*) FROM products_fts WHERE products_fts MATCH 'Khác'", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 1);
}

/// Đường lùi (spec DL2): bản Python mở được DB bản Rust tạo mà không nâng cấp gì, và
/// ngược lại. Bỏ qua khi không có python3 / app/ Python (sau khi chuyển hẳn).
#[test]
fn hai_chieu_voi_python() {
    let goc = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let py = |ma: &str, p: &Path| std::process::Command::new("python3").arg("-c").arg(ma).arg(p)
        .current_dir(&goc).output();
    if !goc.join("app/db.py").is_file() || py("print(1)", Path::new("x")).is_err() {
        eprintln!("bỏ qua: không có python3 / app/db.py");
        return;
    }
    let t = tempfile::tempdir().unwrap();
    // Rust tạo → Python mở.
    let a = t.path().join("rust.db");
    let conn = db::open_db(&a).unwrap();
    conn.execute("INSERT INTO products(model_norm, model, brand, is_present, created_at, updated_at) \
                  VALUES('ABC-100','ABC-100','Tengen',1,'t','t')", []).unwrap();
    drop(conn);
    let ra = py("import sys\nfrom app import db\nc = db.open_db(sys.argv[1])\n\
                 print(db.migrate(c), db.get_setting(c, 'db_version'), \
                 c.execute('SELECT count(*) FROM products_fts WHERE products_fts MATCH \"Tengen\"').fetchone()[0])", &a).unwrap();
    assert!(ra.status.success(), "{}", String::from_utf8_lossy(&ra.stderr));
    assert_eq!(String::from_utf8_lossy(&ra.stdout).trim(), "False 6 1");
    // Python tạo → Rust mở.
    let b = t.path().join("python.db");
    let ra = py("import sys\nfrom app import db\ndb.open_db(sys.argv[1]).close()", &b).unwrap();
    assert!(ra.status.success(), "{}", String::from_utf8_lossy(&ra.stderr));
    let conn = db::open_db(&b).unwrap();
    assert!(!db::migrate(&conn).unwrap());
    assert!(bak(t.path()).is_empty());
}
