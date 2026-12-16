//! Thống kê tin nhận cho dashboard AutoZalo (route `autozalo_thong_ke`; spec
//! `docs/superpowers/specs/2026-12-16-autozalo-dashboard-design.md` mục 10). Chỉ đếm tin nhận (`isSelf` không phải
//! `true`), mỗi `msgId` một lần (thiếu thì theo `id` dòng), giờ gửi lấy `data.ts` (thiếu thì `luc`), ngày theo múi giờ
//! máy (`lech_phut`). Một lần quét các dòng `message`, cộng trong Rust.
use std::collections::{HashMap, HashSet};

use chrono::{DateTime, Duration, NaiveDate};
use rusqlite::types::Value as Sql;
use rusqlite::Connection;
use serde_json::{json, Value};

use super::kho;

/// Số ngày của biểu đồ "Tin theo ngày", kết thúc hôm nay.
pub const SO_NGAY_BIEU_DO: i64 = 14;

fn ngay(ms: i64, lech_phut: i32) -> Option<NaiveDate> {
    DateTime::from_timestamp_millis(ms.checked_add(i64::from(lech_phut) * 60_000)?).map(|d| d.date_naive())
}

fn chuoi(v: Option<Sql>) -> Option<String> {
    match v? {
        Sql::Text(s) if !s.is_empty() => Some(s),
        Sql::Integer(i) => Some(i.to_string()),
        _ => None,
    }
}

fn so(v: Option<Sql>) -> Option<i64> {
    match v? {
        Sql::Integer(i) => Some(i),
        Sql::Text(s) => s.trim().parse().ok(),
        Sql::Real(f) if f.is_finite() => Some(f as i64),
        _ => None,
    }
}

/// `{hom_nay, tong, theo_ngay[14], nhom[], su_kien[], so_dong_su_kien, db{ghi_gan_nhat}, luu_su_kien}`.
pub fn thong_ke(conn: &Connection, bay_gio_ms: i64, lech_phut: i32) -> rusqlite::Result<Value> {
    let hom_nay = ngay(bay_gio_ms, lech_phut).unwrap_or_default();
    let mut st = conn.prepare(
        "SELECT id, thread_id, thread_type, luc, json_extract(du_lieu_json, '$.data.msgId'), \
         json_extract(du_lieu_json, '$.data.ts'), json_extract(du_lieu_json, '$.isSelf') FROM az.su_kien WHERE loai = 'message'",
    )?;
    let dong = st.query_map([], |r| {
        Ok((r.get::<_, i64>(0)?, r.get::<_, Option<String>>(1)?, r.get::<_, Option<String>>(2)?, r.get::<_, i64>(3)?,
            r.get::<_, Option<Sql>>(4)?, r.get::<_, Option<Sql>>(5)?, r.get::<_, Option<Sql>>(6)?))
    })?;
    let mut da_dem = HashSet::new();
    let mut theo_ngay: HashMap<NaiveDate, i64> = HashMap::new();
    let (mut tong, mut tu_ngay) = (0_i64, None::<NaiveDate>);
    let mut ca_nhan = HashSet::new();
    let mut nhom: HashMap<String, i64> = HashMap::new();
    for d in dong {
        let (id, thread, kieu, luc, msg_id, ts, tu_gui) = d?;
        if matches!(tu_gui, Some(Sql::Integer(1))) {
            continue;
        }
        if !da_dem.insert(chuoi(msg_id).unwrap_or_else(|| format!("id:{id}"))) {
            continue;
        }
        let Some(ngay_gui) = ngay(so(ts).unwrap_or(luc), lech_phut) else { continue };
        tong += 1;
        *theo_ngay.entry(ngay_gui).or_default() += 1;
        tu_ngay = Some(tu_ngay.map_or(ngay_gui, |t| t.min(ngay_gui)));
        if let Some(t) = thread {
            if kieu.as_deref() == Some("group") {
                *nhom.entry(t).or_default() += 1;
            } else {
                ca_nhan.insert(t);
            }
        }
    }
    let bieu_do: Vec<Value> = (0..SO_NGAY_BIEU_DO)
        .rev()
        .map(|i| {
            let d = hom_nay - Duration::days(i);
            json!({"ngay": d.format("%Y-%m-%d").to_string(), "so_tin": theo_ngay.get(&d).copied().unwrap_or(0)})
        })
        .collect();
    let so_nhom = nhom.len();
    let mut ds_nhom: Vec<(String, i64)> = nhom.into_iter().collect();
    ds_nhom.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    let su_kien: Vec<(String, i64)> = conn
        .prepare("SELECT loai, COUNT(*) FROM az.su_kien GROUP BY loai ORDER BY COUNT(*) DESC, loai")?
        .query_map([], |r| Ok((r.get(0)?, r.get(1)?)))?
        .collect::<Result<_, _>>()?;
    let (so_dong, ghi_gan_nhat): (i64, Option<i64>) =
        conn.query_row("SELECT COUNT(*), MAX(luc) FROM az.su_kien", [], |r| Ok((r.get(0)?, r.get(1)?)))?;
    Ok(json!({
        "hom_nay": {"ngay": hom_nay.format("%Y-%m-%d").to_string(), "so_tin": theo_ngay.get(&hom_nay).copied().unwrap_or(0)},
        "tong": {"so_tin": tong, "tu_ngay": tu_ngay.map(|d| d.format("%Y-%m-%d").to_string()),
                 "hoi_thoai_ca_nhan": ca_nhan.len(), "hoi_thoai_nhom": so_nhom},
        "theo_ngay": bieu_do,
        "nhom": ds_nhom.into_iter().map(|(t, n)| json!({"thread_id": t, "so_tin": n})).collect::<Vec<_>>(),
        "su_kien": su_kien.into_iter().map(|(l, n)| json!({"loai": l, "so": n})).collect::<Vec<_>>(),
        "so_dong_su_kien": so_dong,
        "db": {"ghi_gan_nhat": ghi_gan_nhat},
        "luu_su_kien": kho::doc_cai_dat(conn).luu_su_kien,
    }))
}
