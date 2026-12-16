//! Thống kê tin nhận cho dashboard AutoZalo (autozalo::thong_ke, route `autozalo_thong_ke`): chỉ tin nhận, mỗi `msgId` một
//! lần, giờ gửi `data.ts` (thiếu thì `luc`), ngày theo múi giờ máy, biểu đồ 14 ngày có cả ngày 0, nhóm sắp theo số tin.
use productplanner::autozalo::kho::{attach, ghi_su_kien};
use productplanner::autozalo::nghe::SuKienZalo;
use productplanner::autozalo::thong_ke::thong_ke;
use rusqlite::Connection;
use serde_json::json;

/// 16/12/2026 10:00 giờ máy (+07).
const BAY_GIO: i64 = 1_797_390_000_000;
const LECH: i32 = 420;

fn mo() -> (tempfile::TempDir, Connection) {
    let t = tempfile::tempdir().unwrap();
    let conn = productplanner::db::open_db(&t.path().join("productplanner.db")).unwrap();
    let kq = attach(&conn, &t.path().join("autozalo.db"));
    assert_eq!(kq.get("ok"), Some(&json!(true)), "{kq:?}");
    (t, conn)
}

/// Tin `msg_id` trong hội thoại `thread` (nhóm hay cá nhân) từ `uid`; `ts` = giờ gửi (None: không có `data.ts`);
/// `tu_gui` = `isSelf` (None: không có trường).
fn tin(msg_id: &str, thread: &str, nhom: bool, uid: &str, ts: Option<i64>, tu_gui: Option<bool>, luc: i64) -> SuKienZalo {
    let mut data = json!({"msgId": msg_id, "uidFrom": uid, "content": "x"});
    if let Some(t) = ts {
        data["ts"] = json!(t.to_string());
    }
    let mut du_lieu = json!({"data": data, "threadId": thread});
    if let Some(b) = tu_gui {
        du_lieu["isSelf"] = json!(b);
    }
    SuKienZalo { loai: "message", luc, thread_id: Some(thread.into()), thread_type: Some(if nhom { "group" } else { "user" }),
                 tu_uid: Some(uid.into()), tom_tat: "x".into(), du_lieu }
}

fn khac(loai: &'static str) -> SuKienZalo {
    SuKienZalo { loai, luc: BAY_GIO, thread_id: Some("u1".into()), thread_type: Some("user"), tu_uid: Some("111".into()),
                 tom_tat: "x".into(), du_lieu: json!({}) }
}

#[test]
fn thong_ke_chi_tin_nhan_theo_gio_gui() {
    let (_t, conn) = mo();
    let ds = [
        tin("m1", "u1", false, "111", Some(1_797_386_400_000), Some(false), BAY_GIO), // 16/12 09:00
        tin("m1", "u1", false, "111", Some(1_797_386_400_000), Some(false), BAY_GIO), // dòng lặp cùng msgId
        tin("m2", "u1", false, "8000", Some(1_797_388_200_000), Some(true), BAY_GIO), // tự gửi: không đếm
        tin("m3", "1001", true, "222", Some(1_797_355_800_000), Some(false), BAY_GIO), // UTC 15/12, giờ máy 16/12 00:30
        tin("m4", "1002", true, "333", Some(1_797_130_800_000), Some(false), BAY_GIO), // 13/12
        tin("m5", "1002", true, "444", Some(1_797_130_860_000), Some(false), BAY_GIO), // 13/12
        tin("m6", "u2", false, "555", None, None, 1_797_210_000_000),                  // không ts, không isSelf: 14/12 theo luc
        tin("m7", "u3", false, "666", Some(1_795_662_000_000), Some(false), BAY_GIO), // 26/11: ngoài 14 ngày
        khac("typing"),
        khac("reaction"),
    ];
    ghi_su_kien(&conn, &ds).unwrap();
    let tk = thong_ke(&conn, BAY_GIO, LECH).unwrap();
    assert_eq!(tk["hom_nay"], json!({"ngay": "2026-12-16", "so_tin": 2}));
    assert_eq!(tk["tong"], json!({"so_tin": 6, "tu_ngay": "2026-11-26", "hoi_thoai_ca_nhan": 3, "hoi_thoai_nhom": 2}));
    let ngay: Vec<(&str, i64)> =
        tk["theo_ngay"].as_array().unwrap().iter().map(|d| (d["ngay"].as_str().unwrap(), d["so_tin"].as_i64().unwrap())).collect();
    assert_eq!(ngay.len(), 14);
    assert_eq!((ngay[0].0, ngay[13]), ("2026-12-03", ("2026-12-16", 2)));
    assert_eq!((ngay[10], ngay[11]), (("2026-12-13", 2), ("2026-12-14", 1)));
    assert_eq!(ngay.iter().map(|(_, n)| n).sum::<i64>(), 5, "m7 (26/11) nằm ngoài 14 ngày");
    assert_eq!(tk["nhom"], json!([{"thread_id": "1002", "so_tin": 2}, {"thread_id": "1001", "so_tin": 1}]));
    assert_eq!(tk["su_kien"], json!([{"loai": "message", "so": 8}, {"loai": "reaction", "so": 1}, {"loai": "typing", "so": 1}]));
    assert_eq!((tk["so_dong_su_kien"].clone(), tk["db"]["ghi_gan_nhat"].clone(), tk["luu_su_kien"].clone()),
               (json!(10), json!(BAY_GIO), json!(true)));
}

#[test]
fn thong_ke_db_trong() {
    let (_t, conn) = mo();
    let tk = thong_ke(&conn, BAY_GIO, LECH).unwrap();
    assert_eq!(tk["hom_nay"], json!({"ngay": "2026-12-16", "so_tin": 0}));
    assert_eq!(tk["tong"], json!({"so_tin": 0, "tu_ngay": null, "hoi_thoai_ca_nhan": 0, "hoi_thoai_nhom": 0}));
    let ngay = tk["theo_ngay"].as_array().unwrap();
    assert_eq!(ngay.len(), 14);
    assert!(ngay.iter().all(|d| d["so_tin"] == json!(0)));
    assert_eq!((tk["nhom"].clone(), tk["su_kien"].clone()), (json!([]), json!([])));
    assert_eq!((tk["so_dong_su_kien"].clone(), tk["db"]["ghi_gan_nhat"].clone()), (json!(0), json!(null)));
}
