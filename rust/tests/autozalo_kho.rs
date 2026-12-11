//! `data/autozalo.db` (autozalo::kho): ATTACH AS az cạnh bom/dh/flow, 5 bảng, cài đặt, ghi sự kiện theo lô
//! (một transaction mỗi lô), dọn dẹp 30 ngày / 50.000 sự kiện, 2.000 dòng nhật ký gọi.
mod common;

use std::collections::BTreeSet;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;

use common::HeThongGia;
use productplanner::autozalo::danh_muc::NhomKhoa;
use productplanner::autozalo::kho::{attach, doc_cai_dat, doc_moc, don_dep, ghi_cai_dat, ghi_goi, ghi_lo, ghi_su_kien, khoa_trung, CaiDat};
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
    assert_eq!(ver, "2");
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
    assert_eq!(cd, CaiDat { mo_khoa: BTreeSet::new(), moi_giay: 1.0, don_toi_da: 3, tra_sdt_moi_gio: 10, shortcut: None, luu_su_kien: true, bu_bat: false });
    for (k, v) in [
        ("mo_khoa.rieng", json!(true)),
        ("mo_khoa.pha_huy", json!(true)),
        ("mo_khoa.cong_khai", json!(false)),
        ("gioi_han.moi_giay", json!(0.5)),
        ("gioi_han.don_toi_da", json!(5)),
        ("gioi_han.tra_sdt_moi_gio", json!(4)),
        ("chrome.shortcut", json!("D:/Auto/Chrome.lnk")),
        ("luu_su_kien", json!(false)),
        ("bu.bat", json!(true)),
    ] {
        ghi_cai_dat(&conn, k, &v).unwrap();
    }
    let cd = doc_cai_dat(&conn);
    assert_eq!(cd.mo_khoa, BTreeSet::from([NhomKhoa::Rieng, NhomKhoa::PhaHuy]));
    assert_eq!((cd.moi_giay, cd.don_toi_da, cd.tra_sdt_moi_gio), (0.5, 5, 4));
    assert_eq!(cd.shortcut, Some(PathBuf::from("D:/Auto/Chrome.lnk")));
    assert!(!cd.luu_su_kien);
    assert!(cd.bu_bat);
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
fn attach_len_v1_len_ban_2() {
    let t = tempfile::tempdir().unwrap();
    let tep = t.path().join("autozalo.db");
    {
        let c = Connection::open(&tep).unwrap();
        c.execute_batch("CREATE TABLE meta(key TEXT PRIMARY KEY, value TEXT); INSERT INTO meta VALUES('schema_version','1');").unwrap();
    }
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    assert_eq!(attach(&conn, &tep).get("ok"), Some(&json!(true)));
    let ver: String = conn.query_row("SELECT value FROM az.meta WHERE key = 'schema_version'", [], |r| r.get(0)).unwrap();
    assert_eq!(ver, "2");
    assert_eq!(dem(&conn, "da_thay"), 0);
}

#[test]
fn khoa_trung_theo_loai() {
    assert_eq!(khoa_trung(&tin(1, "123")), Some("tin:123".into()));
    let mut u = tin(1, "5");
    u.loai = "undo";
    assert_eq!(khoa_trung(&u), Some("tin:5".into()));
    let mut r = tin(1, "5");
    r.loai = "reaction";
    r.du_lieu = json!({"data": {"actionId": "77"}});
    assert_eq!(khoa_trung(&r), Some("bay_to:77".into()));
    r.du_lieu = json!({"data": {}});
    assert_eq!(khoa_trung(&r), None);
    let mut k = tin(1, "5");
    k.loai = "typing";
    assert_eq!(khoa_trung(&k), None);
    assert_eq!(khoa_trung(&su_kien(1, 1)), None);
}

#[test]
fn ghi_lo_khong_ghi_trung() {
    let (_t, conn) = mo();
    let lo = [tin(BAY_GIO, "100"), tin(BAY_GIO, "100"), tin(BAY_GIO, "101")];
    assert_eq!(ghi_lo(&conn, &lo, &[], BAY_GIO).unwrap(), 2);
    assert_eq!(dem(&conn, "su_kien"), 2);
    assert_eq!(ghi_lo(&conn, &[tin(BAY_GIO, "100")], &[], BAY_GIO).unwrap(), 0);
    assert_eq!(dem(&conn, "su_kien"), 2);
    assert_eq!(dem(&conn, "da_thay"), 2);
    // sự kiện không có khoá trùng luôn được ghi
    assert_eq!(ghi_lo(&conn, &[su_kien(BAY_GIO, 1), su_kien(BAY_GIO, 1)], &[], BAY_GIO).unwrap(), 2);
    assert_eq!(dem(&conn, "su_kien"), 4);
}

#[test]
fn ghi_lo_moc_lon_nhat() {
    let (_t, conn) = mo();
    let m = |h: &str, v: &str| (h.to_string(), v.to_string());
    ghi_lo(&conn, &[], &[m("510_1", "99"), m("510_1", "100"), m("510_1", "7"), m("511_1", "5")], BAY_GIO).unwrap();
    assert_eq!(doc_moc(&conn), [m("510_1", "100"), m("511_1", "5")].into_iter().collect());
    // nhỏ hơn thì bỏ; so số chứ không so chuỗi ("9" > "100" theo chuỗi); chuỗi không phải số bị bỏ
    ghi_lo(&conn, &[], &[m("510_1", "9"), m("510_1", "abc"), m("511_1", ""), m("511_1", "12x"), m("610_1", "0")], BAY_GIO).unwrap();
    assert_eq!(doc_moc(&conn), [m("510_1", "100"), m("511_1", "5"), m("610_1", "0")].into_iter().collect());
    ghi_lo(&conn, &[], &[m("510_1", "7161991069879535952"), m("510_1", "0100")], BAY_GIO).unwrap();
    assert_eq!(doc_moc(&conn)["510_1"], "7161991069879535952");
    assert_eq!(dem(&conn, "su_kien"), 0);
}

#[test]
fn don_dep_da_thay_30_ngay() {
    let (_t, conn) = mo();
    conn.execute("INSERT INTO az.da_thay(khoa, luc) VALUES('tin:cu', ?), ('tin:moi', ?)", [BAY_GIO - 31 * NGAY, BAY_GIO - NGAY]).unwrap();
    don_dep(&conn, BAY_GIO).unwrap();
    let con: Vec<String> = conn.prepare("SELECT khoa FROM az.da_thay").unwrap().query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    assert_eq!(con, ["tin:moi"]);
}
