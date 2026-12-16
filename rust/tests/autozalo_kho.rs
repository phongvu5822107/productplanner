//! `data/autozalo.db` (autozalo::kho): ATTACH AS az cạnh bom/dh/flow, 5 bảng, cài đặt, ghi sự kiện theo lô
//! (một transaction mỗi lô), dọn dẹp 30 ngày / 50.000 sự kiện, 2.000 dòng nhật ký gọi.
mod common;

use std::collections::BTreeSet;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;

use common::HeThongGia;
use productplanner::autozalo::danh_muc::NhomKhoa;
use productplanner::autozalo::kho::{attach, doc_cai_dat, don_dep, ghi_cai_dat, ghi_goi, ghi_lo, ghi_su_kien, json_chuan, khoa_noi_dung, khoa_trung, sao_luu_az, sao_luu_bang,
                                    nang_cap_v3, CaiDat};
use productplanner::autozalo::nen::{HanhDongNen, MayNen};
use productplanner::autozalo::nghe::SuKienZalo;
use productplanner::paths::Paths;
use productplanner::server;
use rusqlite::trace::{TraceEvent, TraceEventCodes};
use rusqlite::Connection;
use serde_json::json;

const NGAY: i64 = 86_400_000;
const BAY_GIO: i64 = 1_793_845_800_000;

fn mo() -> (tempfile::TempDir, Connection) {
    let t = tempfile::tempdir().unwrap();
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    let kq = attach(&conn, &t.path().join("autozalo.db"));
    assert_eq!(kq.get("ok"), Some(&json!(true)), "{kq:?}");
    (t, conn)
}

fn su_kien(luc: i64, i: usize) -> SuKienZalo {
    SuKienZalo { loai: "message", luc, thread_id: Some(format!("{i}")), thread_type: Some("user"), tu_uid: Some("8123".into()),
                 tom_tat: format!("tin {i}"), du_lieu: json!({"i": i, "id": "7161991069879535952"}) }
}

fn dem(conn: &Connection, bang: &str) -> i64 {
    conn.query_row(&format!("SELECT COUNT(*) FROM az.{bang}"), [], |r| r.get(0)).unwrap()
}

#[test]
fn attach_tao_9_bang_schema_az() {
    let (t, conn) = mo();
    let mut st = conn.prepare("SELECT name FROM az.sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").unwrap();
    let bang: Vec<String> = st.query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    assert_eq!(bang, ["cai_dat", "cap_nhat", "da_thay", "dong_bo", "dong_bo_hoi_thoai", "dong_bo_tin", "goi", "meta", "su_kien"]);
    let ver: String = conn.query_row("SELECT value FROM az.meta WHERE key = 'schema_version'", [], |r| r.get(0)).unwrap();
    assert_eq!(ver, "3");
    // attach lại (mở lần hai) không lỗi, giữ dữ liệu
    ghi_su_kien(&conn, &[su_kien(BAY_GIO, 1)]).unwrap();
    assert_eq!(attach(&conn, &t.path().join("autozalo.db")).get("ok"), Some(&json!(true)));
    assert_eq!(dem(&conn, "su_kien"), 1);
    let (luc, loai, du_lieu): (i64, String, String) =
        conn.query_row("SELECT luc, loai, du_lieu_json FROM az.su_kien", [], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?))).unwrap();
    assert_eq!((luc, loai.as_str()), (BAY_GIO, "message"));
    assert_eq!(serde_json::from_str::<serde_json::Value>(&du_lieu).unwrap(), json!({"i": 1, "id": "7161991069879535952"}));
}

#[test]
fn attach_cung_bom_dh_flow() {
    let t = tempfile::tempdir().unwrap();
    let h = server::build(0, Paths::tai(t.path(), None, None), Arc::new(HeThongGia::moi()), false).unwrap();
    assert!(h.canh_bao.is_empty(), "{:?}", h.canh_bao);
    let ten: BTreeSet<String> = h.app.run_locked(|c| {
        let mut st = c.prepare("PRAGMA database_list").unwrap();
        st.query_map([], |r| r.get::<_, String>(1)).unwrap().map(Result::unwrap).collect()
    });
    for can in ["main", "todo", "bom", "dh", "flow", "az"] {
        assert!(ten.contains(can), "thiếu schema {can}: {ten:?}");
    }
    assert_eq!(h.app.az_path.lock().unwrap().clone(), Some(t.path().join("data").join("autozalo.db")));
    assert_eq!(h.app.run_locked(|c| dem(c, "goi")), 0);
}

#[test]
fn cai_dat_mac_dinh() {
    let (_t, conn) = mo();
    let cd = doc_cai_dat(&conn);
    assert_eq!(cd, CaiDat { mo_khoa: BTreeSet::new(), moi_giay: 1.0, don_toi_da: 3, tra_sdt_moi_gio: 10, shortcut: None, luu_su_kien: true });
    for (k, v) in [
        ("mo_khoa.rieng", json!(true)),
        ("mo_khoa.pha_huy", json!(true)),
        ("mo_khoa.cong_khai", json!(false)),
        ("gioi_han.moi_giay", json!(0.5)),
        ("gioi_han.don_toi_da", json!(5)),
        ("gioi_han.tra_sdt_moi_gio", json!(4)),
        ("chrome.shortcut", json!("D:/Auto/Chrome.lnk")),
        ("luu_su_kien", json!(false)),
        ("bu.bat", json!(true)), // khoá của bù tin lỡ đã gỡ: còn trong DB cũ thì bỏ qua
    ] {
        ghi_cai_dat(&conn, k, &v).unwrap();
    }
    let cd = doc_cai_dat(&conn);
    assert_eq!(cd.mo_khoa, BTreeSet::from([NhomKhoa::Rieng, NhomKhoa::PhaHuy]));
    assert_eq!((cd.moi_giay, cd.don_toi_da, cd.tra_sdt_moi_gio), (0.5, 5, 4));
    assert_eq!(cd.shortcut, Some(PathBuf::from("D:/Auto/Chrome.lnk")));
    assert!(!cd.luu_su_kien);
    // giá trị hỏng → mặc định; ghi lại cùng khoá thì đè
    ghi_cai_dat(&conn, "gioi_han.moi_giay", &json!("abc")).unwrap();
    ghi_cai_dat(&conn, "gioi_han.don_toi_da", &json!(0)).unwrap();
    ghi_cai_dat(&conn, "chrome.shortcut", &json!("")).unwrap();
    let cd = doc_cai_dat(&conn);
    assert_eq!((cd.moi_giay, cd.don_toi_da, cd.shortcut), (1.0, 3, None));
    assert_eq!(dem(&conn, "cai_dat"), 9);
}

#[test]
fn don_dep_30_ngay_va_50000() {
    let (_t, conn) = mo();
    let cu: Vec<SuKienZalo> = (0..5).map(|i| su_kien(BAY_GIO - 35 * NGAY, i)).collect();
    ghi_su_kien(&conn, &cu).unwrap();
    let moi: Vec<SuKienZalo> = (0..50_010).map(|i| su_kien(BAY_GIO - NGAY + i as i64, i)).collect();
    ghi_su_kien(&conn, &moi).unwrap();
    assert_eq!(dem(&conn, "su_kien"), 50_015);
    don_dep(&conn, BAY_GIO).unwrap();
    assert_eq!(dem(&conn, "su_kien"), 50_000);
    let (it_nhat, cu_nhat): (i64, i64) = conn.query_row("SELECT MIN(id), MIN(luc) FROM az.su_kien", [], |r| Ok((r.get(0)?, r.get(1)?))).unwrap();
    assert_eq!(it_nhat, 16); // 5 dòng quá 30 ngày và 10 dòng cũ nhất ngoài 50.000 bị xoá
    assert!(cu_nhat >= BAY_GIO - 30 * NGAY);
    // dưới ngưỡng thì giữ nguyên
    don_dep(&conn, BAY_GIO).unwrap();
    assert_eq!(dem(&conn, "su_kien"), 50_000);
}

#[test]
fn goi_giu_2000() {
    let (_t, conn) = mo();
    for i in 0..2_500 {
        ghi_goi(&conn, BAY_GIO + i, "getAllGroups", if i % 2 == 0 { "ok" } else { "loi" }, (i % 2 == 1).then_some(-1), 12, "{}").unwrap();
    }
    don_dep(&conn, BAY_GIO).unwrap();
    assert_eq!(dem(&conn, "goi"), 2_000);
    let (it_nhat, ham, ket_qua, ma_loi): (i64, String, String, Option<i64>) = conn
        .query_row("SELECT id, ham, ket_qua, ma_loi FROM az.goi ORDER BY id LIMIT 1", [], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)))
        .unwrap();
    assert_eq!((it_nhat, ham.as_str(), ket_qua.as_str(), ma_loi), (501, "getAllGroups", "ok", None));
}

#[test]
fn ghi_5000_su_kien_toi_da_25_giao_dich() {
    let (_t, mut conn) = mo();
    let commit = Arc::new(AtomicUsize::new(0));
    let c2 = commit.clone();
    conn.trace_v2(TraceEventCodes::SQLITE_TRACE_STMT, Some(move |e: TraceEvent<'_>| {
        if let TraceEvent::Stmt(_, sql) = e
            && sql.trim_start().to_ascii_uppercase().starts_with("COMMIT")
        {
            c2.fetch_add(1, Ordering::SeqCst);
        }
    }))
    .unwrap();
    let mut may = MayNen::moi();
    let mut cho: Vec<SuKienZalo> = Vec::new();
    let mut lo = 0;
    let ghi = |cho: &mut Vec<SuKienZalo>, conn: &Connection| {
        ghi_su_kien(conn, cho).unwrap();
        cho.clear();
    };
    // 5.000 sự kiện dồn trong 5 giây (một sự kiện mỗi mili giây)
    for i in 0..5_000usize {
        cho.push(su_kien(BAY_GIO + i as i64, i));
        if may.buoc(BAY_GIO + i as i64, true, cho.len()).contains(&HanhDongNen::GhiLo) {
            ghi(&mut cho, &conn);
            lo += 1;
        }
    }
    if may.buoc(BAY_GIO + 10_000, true, cho.len()).contains(&HanhDongNen::GhiLo) {
        ghi(&mut cho, &conn);
        lo += 1;
    }
    conn.trace_v2(TraceEventCodes::SQLITE_TRACE_STMT, None::<fn(TraceEvent<'_>)>).unwrap();
    assert!(cho.is_empty());
    assert_eq!(dem(&conn, "su_kien"), 5_000);
    assert!(lo <= 25, "{lo} lô");
    let so = commit.load(Ordering::SeqCst);
    assert!((1..=25).contains(&so), "{so} giao dịch");
}

#[test]
fn don_dep_giu_100_dong_cap_nhat() {
    // P4: bảng kiểm cập nhật zca-js chỉ giữ 100 lần kiểm gần nhất.
    let (_t, conn) = mo();
    for i in 0..105i64 {
        conn.execute("INSERT INTO az.cap_nhat(luc, head, thay_doi_json) VALUES (?, 'h', '{}')", [i]).unwrap();
    }
    don_dep(&conn, 1_000).unwrap();
    assert_eq!(dem(&conn, "cap_nhat"), 100);
    let nho_nhat: i64 = conn.query_row("SELECT MIN(id) FROM az.cap_nhat", [], |r| r.get(0)).unwrap();
    assert_eq!(nho_nhat, 6);
}

fn tin(luc: i64, msg_id: &str) -> SuKienZalo {
    SuKienZalo { loai: "message", luc, thread_id: Some("1".into()), thread_type: Some("user"), tu_uid: Some("8123".into()),
                 tom_tat: "tin".into(), du_lieu: json!({"data": {"msgId": msg_id}}) }
}

#[test]
fn attach_db_cu_giu_phien_ban_toi_khi_nang_cap() {
    let t = tempfile::tempdir().unwrap();
    let tep = t.path().join("autozalo.db");
    {
        let c = Connection::open(&tep).unwrap();
        c.execute_batch("CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT); INSERT INTO meta VALUES('schema_version','1');").unwrap();
    }
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    assert_eq!(attach(&conn, &tep).get("ok"), Some(&json!(true)));
    assert_eq!(phien_ban(&conn), "1", "attach không tự nâng: chờ nang_cap_v3 sao lưu trước");
    assert_eq!(dem(&conn, "da_thay"), 0);
    let kq = nang_cap_v3(&conn, &t.path().join("_backup"), gio()).unwrap();
    assert!(kq.ban_sao.unwrap().exists());
    assert_eq!((kq.da_gop, phien_ban(&conn)), (0, "3".to_string()));
}

// ---- 16/12: nâng schema 3 — sao lưu rồi gộp tin trùng cũ ----

fn gio() -> chrono::NaiveDateTime {
    chrono::NaiveDate::from_ymd_opt(2026, 12, 16).unwrap().and_hms_opt(10, 0, 0).unwrap()
}

fn phien_ban(conn: &Connection) -> String {
    conn.query_row("SELECT value FROM az.meta WHERE key = 'schema_version'", [], |r| r.get(0)).unwrap()
}

fn ids(conn: &Connection) -> Vec<i64> {
    conn.prepare("SELECT id FROM az.su_kien ORDER BY id").unwrap().query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect()
}

fn co_khoa(conn: &Connection, khoa: &str) -> bool {
    conn.query_row("SELECT EXISTS(SELECT 1 FROM az.da_thay WHERE khoa = ?)", [khoa], |r| r.get(0)).unwrap()
}

fn dem_khoa_noi_dung(conn: &Connection) -> i64 {
    conn.query_row("SELECT COUNT(*) FROM az.da_thay WHERE khoa LIKE 'noi_dung:%'", [], |r| r.get(0)).unwrap()
}

/// autozalo.db schema 2: `meta`, `su_kien` như SCHEMA, 5 dòng: A1, A2 (cùng hội thoại/nội dung/giờ gửi/người gửi với A1,
/// ghi sau 1 phút), B1, một typing, A3 (như A1 nhưng ở hội thoại khác: tin chuyển tiếp nhiều nơi, không phải trùng).
fn db_v2(t: &tempfile::TempDir) -> PathBuf {
    let tep = t.path().join("autozalo.db");
    let c = Connection::open(&tep).unwrap();
    c.execute_batch(
        "CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT);
         CREATE TABLE su_kien(id INTEGER PRIMARY KEY AUTOINCREMENT, luc INTEGER NOT NULL, loai TEXT NOT NULL, thread_id TEXT,
                              thread_type TEXT, tu_uid TEXT, tom_tat TEXT, du_lieu_json TEXT);
         INSERT INTO meta VALUES('schema_version', '2');",
    )
    .unwrap();
    let them = |luc: i64, loai: &str, uid: &str, du_lieu: serde_json::Value| {
        c.execute("INSERT INTO su_kien(luc, loai, thread_id, thread_type, tu_uid, tom_tat, du_lieu_json) VALUES(?, ?, '1', 'user', ?, 'x', ?)",
                  rusqlite::params![luc, loai, uid, du_lieu.to_string()]).unwrap();
    };
    them(BAY_GIO, "message", "111", json!({"threadId": "1", "data": {"msgId": "A1", "uidFrom": "111", "ts": "1797327114504", "content": "chào"}}));
    them(BAY_GIO + 60_000, "message", "111", json!({"threadId": "1", "data": {"msgId": "A2", "uidFrom": "111", "ts": "1797327114504", "content": "chào"}}));
    them(BAY_GIO, "message", "222", json!({"threadId": "1", "data": {"msgId": "B1", "uidFrom": "222", "ts": "1797327114600", "content": "ok"}}));
    them(BAY_GIO, "typing", "111", json!({}));
    them(BAY_GIO, "message", "111", json!({"threadId": "2", "data": {"msgId": "A3", "uidFrom": "111", "ts": "1797327114504", "content": "chào"}}));
    tep
}

#[test]
fn nang_cap_v3_gop_tin_trung_va_sao_luu() {
    let t = tempfile::tempdir().unwrap();
    let tep = db_v2(&t);
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    assert_eq!(attach(&conn, &tep).get("ok"), Some(&json!(true)));
    assert_eq!(phien_ban(&conn), "2");
    let kq = nang_cap_v3(&conn, &t.path().join("_backup"), gio()).unwrap();
    assert_eq!(kq.da_gop, 1);
    let ban_sao = kq.ban_sao.unwrap();
    assert_eq!(ban_sao, t.path().join("_backup").join("autozalo-20261216-100000.db"));
    let trong_ban_sao: i64 = Connection::open(&ban_sao).unwrap().query_row("SELECT COUNT(*) FROM su_kien", [], |r| r.get(0)).unwrap();
    assert_eq!(trong_ban_sao, 5, "bản sao chụp trước khi gộp");
    assert_eq!(ids(&conn), [1, 3, 4, 5], "A2 gộp vào A1; A3 ở hội thoại khác nên giữ");
    assert_eq!(phien_ban(&conn), "3");
    assert!(co_khoa(&conn, "tin:A1") && co_khoa(&conn, "tin:B1") && co_khoa(&conn, "tin:A3"));
    assert_eq!(dem_khoa_noi_dung(&conn), 3);
    // chạy lại: không sao lưu, không gộp thêm
    let lai = nang_cap_v3(&conn, &t.path().join("_backup"), gio()).unwrap();
    assert_eq!((lai.ban_sao, lai.da_gop), (None, 0));
    assert_eq!(std::fs::read_dir(t.path().join("_backup")).unwrap().count(), 1);
    // tin A giao lại sau nâng cấp vẫn bị chặn (khoá nội dung đã có trong da_thay)
    let lai_a = SuKienZalo { loai: "message", luc: BAY_GIO, thread_id: Some("1".into()), thread_type: Some("user"), tu_uid: Some("111".into()),
                             tom_tat: "x".into(), du_lieu: json!({"threadId": "1", "data": {"msgId": "A9", "uidFrom": "111", "ts": 1797327114504_i64, "content": "chào"}}) };
    assert_eq!(ghi_lo(&conn, &[lai_a], BAY_GIO).unwrap(), 0);
}

#[test]
fn nang_cap_v3_sao_luu_loi_thi_khong_gop() {
    let t = tempfile::tempdir().unwrap();
    let tep = db_v2(&t);
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    assert_eq!(attach(&conn, &tep).get("ok"), Some(&json!(true)));
    std::fs::write(t.path().join("_backup"), "x").unwrap(); // thư mục sao lưu là một FILE → không tạo được
    assert!(nang_cap_v3(&conn, &t.path().join("_backup"), gio()).is_err());
    assert_eq!((phien_ban(&conn), dem(&conn, "su_kien")), ("2".to_string(), 5));
}

#[test]
fn sao_luu_loi_giua_chung_khong_de_lai_tep_do() {
    // Đầy đĩa giữa lúc VACUUM INTO: không được để lại tệp dở mang tên như một bản sao tốt (giữ chỗ đĩa, người khôi phục dễ
    // lấy nhầm). Ghi vào tệp tạm rồi mới đổi tên; lỗi thì dọn tệp tạm và -journal, kể cả tệp tạm còn sót của lần trước.
    let t = tempfile::tempdir().unwrap();
    let tep = db_v2(&t);
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    assert_eq!(attach(&conn, &tep).get("ok"), Some(&json!(true)));
    let thu_muc = t.path().join("_backup");
    std::fs::create_dir_all(&thu_muc).unwrap();
    std::fs::write(thu_muc.join("autozalo-20261215-090000.db.tmp"), "dở").unwrap();
    std::fs::write(thu_muc.join("autozalo-20261215-090000.db.tmp-journal"), "dở").unwrap();
    let ten = |d: &std::path::Path| -> Vec<String> {
        let mut v: Vec<String> = std::fs::read_dir(d).unwrap().map(|e| e.unwrap().file_name().to_string_lossy().into_owned()).collect();
        v.sort();
        v
    };
    let loi = sao_luu_bang(&conn, &thu_muc, gio(), |_, tam| {
        std::fs::write(tam, vec![0u8; 4096]).unwrap();
        std::fs::write(format!("{}-journal", tam.display()), "j").unwrap();
        Err("disk I/O error".to_string())
    });
    assert_eq!(loi, Err("disk I/O error".to_string()));
    assert!(ten(&thu_muc).is_empty(), "còn tệp dở: {:?}", ten(&thu_muc));
    // ghi được: đổi tên thành bản sao thật, không còn tệp tạm
    let ban_sao = sao_luu_az(&conn, &thu_muc, gio()).unwrap();
    assert_eq!(ban_sao, thu_muc.join("autozalo-20261216-100000.db"));
    assert_eq!(ten(&thu_muc), ["autozalo-20261216-100000.db"]);
    let n: i64 = Connection::open(&ban_sao).unwrap().query_row("SELECT COUNT(*) FROM su_kien", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 5);
}

#[test]
fn db_moi_khong_can_nang_cap() {
    let (t, conn) = mo();
    assert_eq!(phien_ban(&conn), "3");
    let kq = nang_cap_v3(&conn, &t.path().join("_backup"), gio()).unwrap();
    assert_eq!((kq.ban_sao, kq.da_gop), (None, 0));
    assert!(!t.path().join("_backup").exists());
}

#[test]
fn khoa_trung_theo_loai() {
    assert_eq!(khoa_trung(&tin(1, "123")), vec!["tin:123".to_string()]);
    let mut u = tin(1, "5");
    u.loai = "undo";
    assert_eq!(khoa_trung(&u), vec!["tin:5".to_string()]);
    let mut r = tin(1, "5");
    r.loai = "reaction";
    r.du_lieu = json!({"data": {"actionId": "77"}});
    assert_eq!(khoa_trung(&r), vec!["bay_to:77".to_string()]);
    r.du_lieu = json!({"data": {}});
    assert!(khoa_trung(&r).is_empty());
    let mut k = tin(1, "5");
    k.loai = "typing";
    assert!(khoa_trung(&k).is_empty());
    assert!(khoa_trung(&su_kien(1, 1)).is_empty());
}

// ---- 16/12: tin trùng theo nội dung + giờ gửi + người gửi ----

fn hex_sha256(s: &str) -> String {
    use sha2::{Digest, Sha256};
    Sha256::digest(s.as_bytes()).iter().map(|b| format!("{b:02x}")).collect()
}

fn tin_ht(hoi_thoai: &str, msg_id: &str, uid: &str, ts: serde_json::Value, content: serde_json::Value) -> SuKienZalo {
    SuKienZalo { loai: "message", luc: BAY_GIO, thread_id: Some(hoi_thoai.into()), thread_type: Some("user"), tu_uid: Some(uid.into()),
                 tom_tat: "tin".into(), du_lieu: json!({"threadId": hoi_thoai, "data": {"msgId": msg_id, "uidFrom": uid, "ts": ts, "content": content}}) }
}

fn tin_du(msg_id: &str, uid: &str, ts: serde_json::Value, content: serde_json::Value) -> SuKienZalo {
    tin_ht("1", msg_id, uid, ts, content)
}

#[test]
fn json_chuan_sap_khoa() {
    assert_eq!(json_chuan(&json!({"b": 1, "a": {"d": 2, "c": [{"y": 1, "x": 2}]}})), r#"{"a":{"c":[{"x":2,"y":1}],"d":2},"b":1}"#);
}

#[test]
fn khoa_noi_dung_bon_truong() {
    let k = khoa_noi_dung(&json!({"threadId": "5001", "data": {"uidFrom": "8123", "ts": "1797327114504", "content": "ok"}})).unwrap();
    assert_eq!(k, format!("noi_dung:5001:8123:1797327114504:{}", hex_sha256("\"ok\"")));
    assert_eq!(khoa_noi_dung(&json!({"threadId": "5001", "data": {"uidFrom": "8123", "ts": 1797327114504_i64, "content": "ok"}})), Some(k));
    assert_eq!(khoa_noi_dung(&json!({"threadId": "5001", "data": {"uidFrom": "8123", "content": "ok"}})), None);
    assert_eq!(khoa_noi_dung(&json!({"threadId": "5001", "data": {"uidFrom": "8123", "ts": "abc", "content": "ok"}})), None);
    // thiếu hội thoại: không có khoá nội dung, chỉ còn luật msgId
    assert_eq!(khoa_noi_dung(&json!({"data": {"uidFrom": "8123", "ts": "1797327114504", "content": "ok"}})), None);
    // tin có đủ bốn trường: hai khoá
    assert_eq!(khoa_trung(&tin_du("9", "8123", json!("1797327114504"), json!("ok"))).len(), 2);
}

#[test]
fn ghi_lo_gop_tin_trung_noi_dung() {
    let (_t, conn) = mo();
    let ts = json!("1797327114504");
    let lo = [tin_du("1", "8123", ts.clone(), json!("ok")),
              tin_du("2", "8123", ts.clone(), json!("ok")),                     // trùng nội dung: bỏ
              tin_du("3", "8123", json!("1797327114505"), json!("ok")),         // lệch 1 ms: giữ
              tin_du("4", "9999", ts.clone(), json!("ok")),                     // khác người gửi: giữ
              tin_du("5", "8123", ts.clone(), json!({"href": "a", "title": "t"})),
              tin_du("6", "8123", ts.clone(), json!({"title": "t", "href": "a"})),  // khoá đảo: bỏ
              tin_ht("2", "8", "8123", ts.clone(), json!("ok"))];                // cùng tin nhưng hội thoại khác (chuyển tiếp nhiều nơi): giữ
    assert_eq!(ghi_lo(&conn, &lo, BAY_GIO).unwrap(), 5);
    assert_eq!(dem(&conn, "su_kien"), 5);
    // lô sau: cùng nội dung với tin "1" nhưng msgId mới → vẫn bỏ
    assert_eq!(ghi_lo(&conn, &[tin_du("7", "8123", json!(1797327114504_i64), json!("ok"))], BAY_GIO).unwrap(), 0);
}

#[test]
fn ghi_lo_khong_ghi_trung() {
    let (_t, conn) = mo();
    let lo = [tin(BAY_GIO, "100"), tin(BAY_GIO, "100"), tin(BAY_GIO, "101")];
    assert_eq!(ghi_lo(&conn, &lo, BAY_GIO).unwrap(), 2);
    assert_eq!(dem(&conn, "su_kien"), 2);
    assert_eq!(ghi_lo(&conn, &[tin(BAY_GIO, "100")], BAY_GIO).unwrap(), 0);
    assert_eq!(dem(&conn, "su_kien"), 2);
    assert_eq!(dem(&conn, "da_thay"), 2);
    // sự kiện không có khoá trùng luôn được ghi
    assert_eq!(ghi_lo(&conn, &[su_kien(BAY_GIO, 1), su_kien(BAY_GIO, 1)], BAY_GIO).unwrap(), 2);
    assert_eq!(dem(&conn, "su_kien"), 4);
}

#[test]
fn don_dep_da_thay_30_ngay() {
    let (_t, conn) = mo();
    conn.execute("INSERT INTO az.da_thay(khoa, luc) VALUES('tin:cu', ?), ('tin:moi', ?)", [BAY_GIO - 31 * NGAY, BAY_GIO - NGAY]).unwrap();
    don_dep(&conn, BAY_GIO).unwrap();
    let con: Vec<String> = conn.prepare("SELECT khoa FROM az.da_thay").unwrap().query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    assert_eq!(con, ["tin:moi"]);
}

// ---- P5 Task 14: dữ liệu đồng bộ từ điện thoại ----

use productplanner::autozalo::kho::{ds_dong_bo, luu_dong_bo, tin_dong_bo, xoa_dong_bo, LanDongBo};
use serde_json::Value;

/// Kết quả `syncMessages` của bộ đối chiếu (`p5/tron.json`): 3 hội thoại, 4 tin, 1 lỗi partition.
fn ket_qua_tron() -> Value {
    let p = format!("{}/tests/fixtures/autozalo/p5/tron.json", env!("CARGO_MANIFEST_DIR"));
    let fx: Value = serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap();
    let mut kq = fx["ket_qua"].clone();
    kq["tu_ms"] = fx["tuy_chon"]["from"].clone();
    kq
}

fn lan(trang_thai: &'static str, loi: Value) -> LanDongBo {
    LanDongBo { bat_dau: BAY_GIO, ket_thuc: BAY_GIO + 5_000, tu_ms: 1_764_000_000_000, trang_thai, loi }
}

#[test]
fn luu_dong_bo_xong_ghi_hoi_thoai_va_tin() {
    let (_t, c) = mo();
    let kq = ket_qua_tron();
    let loi = json!([{"partition": "oneone/nz-q", "code": 9}]);
    assert_eq!(luu_dong_bo(&c, &lan("xong", kq["errors"].clone()), Some(&kq)).unwrap(),
               json!({"lan": 1, "so_hoi_thoai": 3, "so_tin": 4, "loi": loi}));
    assert_eq!((dem(&c, "dong_bo"), dem(&c, "dong_bo_hoi_thoai"), dem(&c, "dong_bo_tin")), (1, 3, 4));
    let ds = ds_dong_bo(&c).unwrap();
    assert_eq!(ds["lan"], json!([{"id": 1, "bat_dau": BAY_GIO, "ket_thuc": BAY_GIO + 5_000, "tu_ms": 1_764_000_000_000_i64,
                                  "trang_thai": "xong", "so_hoi_thoai": 3, "so_tin": 4, "loi": loi}]));
    let ht = ds["hoi_thoai"].as_array().unwrap();
    assert_eq!(ht.iter().map(|h| (h["partition"].clone(), h["so_tin"].clone())).collect::<Vec<_>>(),
               [(json!("group/nz-g"), json!(2)), (json!("oneone/nz-1"), json!(2)), (json!("oneone/nz-q"), json!(0))],
               "mới nhất trước");
    assert_eq!(ht[0], json!({"partition": "group/nz-g", "thread_id": "2000000000000000002", "thread_type": "group",
                             "last_ts": 1_765_000_500_000_i64, "last_msg_id": "7200000000000000010",
                             "last_cli_msg_id": "1765000500001", "responded_by_me": false, "lan_dong_bo": 1, "so_tin": 2}));
    assert_eq!((ht[1]["thread_type"].clone(), ht[1]["responded_by_me"].clone(), ht[2]["thread_id"].clone()),
               (json!("user"), json!(true), Value::Null));
    // đồng bộ lại: ghi đè theo partition và khoá tin, không nhân đôi
    assert_eq!(luu_dong_bo(&c, &lan("xong", json!([])), Some(&kq)).unwrap()["lan"], 2);
    assert_eq!((dem(&c, "dong_bo"), dem(&c, "dong_bo_hoi_thoai"), dem(&c, "dong_bo_tin")), (2, 3, 4));
    let lan_tin: i64 = c.query_row("SELECT MIN(lan_dong_bo) FROM az.dong_bo_tin", [], |r| r.get(0)).unwrap();
    assert_eq!(lan_tin, 2);
    assert_eq!(ds_dong_bo(&c).unwrap()["lan"][0]["id"], 2, "lần mới nhất trước");
}

#[test]
fn luu_dong_bo_loi_huy_khong_ghi_du_lieu() {
    let (_t, c) = mo();
    for (i, tt) in ["loi", "huy"].into_iter().enumerate() {
        let thong_bao = json!(format!("lỗi {tt}"));
        assert_eq!(luu_dong_bo(&c, &lan(tt, thong_bao.clone()), Some(&ket_qua_tron())).unwrap(),
                   json!({"lan": i + 1, "so_hoi_thoai": 0, "so_tin": 0, "loi": thong_bao}), "{tt}: không ghi dữ liệu dở");
    }
    assert_eq!((dem(&c, "dong_bo"), dem(&c, "dong_bo_hoi_thoai"), dem(&c, "dong_bo_tin")), (2, 0, 0));
    assert_eq!(ds_dong_bo(&c).unwrap()["lan"].as_array().unwrap().iter().map(|l| l["trang_thai"].clone()).collect::<Vec<_>>(),
               [json!("huy"), json!("loi")]);
}

#[test]
fn tin_dong_bo_phan_trang_moi_nhat_truoc() {
    let (_t, c) = mo();
    luu_dong_bo(&c, &lan("xong", json!([])), Some(&ket_qua_tron())).unwrap();
    let trang = tin_dong_bo(&c, "oneone/nz-1", None, 1).unwrap();
    assert_eq!(trang["con"], true);
    assert_eq!(trang["items"], json!([{"partition": "oneone/nz-1", "khoa": "7200000000000000002", "msg_id": "7200000000000000002",
        "cli_msg_id": "1765000300000", "uid_from": "8000000000000000001", "ts": 1_765_000_300_000_i64, "msg_type": 1, "status": 5,
        "content": "Có trích dẫn", "meta": ket_qua_tron()["conversations"][1]["messages"][1]["meta"], "lan_dong_bo": 1}]));
    let sau = tin_dong_bo(&c, "oneone/nz-1", Some(1_765_000_300_000), 1).unwrap();
    assert_eq!((sau["con"].clone(), sau["items"][0]["content"].clone(), sau["items"][0]["meta"].clone()),
               (json!(false), json!("Chào bạn (đã sửa)"), Value::Null));
    let nhom = tin_dong_bo(&c, "group/nz-g", None, 100).unwrap();
    assert_eq!(nhom["items"].as_array().unwrap().iter().map(|t| t["khoa"].clone()).collect::<Vec<_>>(),
               [json!("7200000000000000010"), json!("c1765000400000")], "msgId \"0\" → khoá c<cliMsgId>");
    assert_eq!(tin_dong_bo(&c, "oneone/khong-co", None, 10).unwrap(), json!({"items": [], "con": false}));
}

#[test]
fn xoa_dong_bo_xoa_het() {
    let (_t, c) = mo();
    luu_dong_bo(&c, &lan("xong", json!([])), Some(&ket_qua_tron())).unwrap();
    assert_eq!(xoa_dong_bo(&c).unwrap(), json!({"ok": true, "da_xoa": {"lan": 1, "hoi_thoai": 3, "tin": 4}}));
    assert_eq!((dem(&c, "dong_bo"), dem(&c, "dong_bo_hoi_thoai"), dem(&c, "dong_bo_tin")), (0, 0, 0));
    assert_eq!(ds_dong_bo(&c).unwrap(), json!({"lan": [], "hoi_thoai": []}));
}
