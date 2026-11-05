//! So hai file SQLite (DB bản Python và DB bản Rust): mọi bảng trừ bảng FTS và bảng nội
//! bộ sqlite_*, theo khoá chính; so giá trị + kiểu lưu (typeof). Cột giờ (hai bản chạy ở
//! hai thời điểm) và setting `last_clone_at` chỉ so kiểu lưu (NULL hay có giờ).
use std::path::Path;

use rusqlite::types::ValueRef;
use rusqlite::{Connection, OpenFlags};

/// Tên cột / khoá chứa giờ — luôn miễn so giá trị (plan, mục Corpus so khớp); vẫn so kiểu
/// lưu để thấy chỗ một bên NULL một bên có giờ. Dùng chung cho JSON trả lời (`chay`).
pub const KHOA_GIO: &[&str] = &[
    "started_at", "finished_at", "created_at", "updated_at", "touched_at", "changed_at", "edited_at",
    "done_at", "decided_at", "xuat_luc", "last_clone_at",
];

fn mo(p: &Path) -> rusqlite::Result<Connection> {
    Connection::open_with_flags(p, OpenFlags::SQLITE_OPEN_READ_ONLY | OpenFlags::SQLITE_OPEN_NO_MUTEX)
}

fn bang(conn: &Connection) -> rusqlite::Result<Vec<(String, String)>> {
    conn.prepare("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' \
                  AND name NOT LIKE 'products_fts%' ORDER BY name")?
        .query_map([], |r| Ok((r.get(0)?, r.get::<_, Option<String>>(1)?.unwrap_or_default())))?
        .collect()
}

/// Một ô: (typeof, giá trị dạng chữ — REAL theo bit để thấy cả lệch cuối).
fn o(v: ValueRef) -> (String, String) {
    match v {
        ValueRef::Null => ("null".into(), "NULL".into()),
        ValueRef::Integer(i) => ("integer".into(), i.to_string()),
        ValueRef::Real(f) => ("real".into(), format!("{f:?} [{:016x}]", f.to_bits())),
        ValueRef::Text(t) => ("text".into(), format!("{:?}", String::from_utf8_lossy(t))),
        ValueRef::Blob(b) => ("blob".into(), format!("{b:?}")),
    }
}

/// Các dòng của bảng theo khoá chính (không có khoá chính thì theo rowid):
/// (khoá dạng chữ, [(cột, typeof, giá trị)]).
type Dong = (String, Vec<(String, String, String)>);

fn dong(conn: &Connection, ten: &str) -> rusqlite::Result<(Vec<String>, Vec<Dong>)> {
    let cot: Vec<(String, i64)> = conn.prepare(&format!("PRAGMA table_info(\"{ten}\")"))?
        .query_map([], |r| Ok((r.get(1)?, r.get(5)?)))?.collect::<Result<_, _>>()?;
    let mut khoa: Vec<(i64, String)> = cot.iter().filter(|(_, pk)| *pk > 0).map(|(c, pk)| (*pk, c.clone())).collect();
    khoa.sort();
    let khoa: Vec<String> = khoa.into_iter().map(|(_, c)| c).collect();
    let order = if khoa.is_empty() { "rowid".to_string() } else {
        khoa.iter().map(|k| format!("\"{k}\"")).collect::<Vec<_>>().join(", ")
    };
    let ten_cot: Vec<String> = cot.iter().map(|(c, _)| c.clone()).collect();
    let mut st = conn.prepare(&format!("SELECT * FROM \"{ten}\" ORDER BY {order}"))?;
    let mut rows = st.query([])?;
    let mut ra = Vec::new();
    while let Some(r) = rows.next()? {
        let mut o_ds = Vec::new();
        for (i, c) in ten_cot.iter().enumerate() {
            let (t, v) = o(r.get_ref(i)?);
            o_ds.push((c.clone(), t, v));
        }
        let k = if khoa.is_empty() {
            format!("#{}", ra.len() + 1)
        } else {
            khoa.iter().map(|kc| o_ds.iter().find(|(c, _, _)| c == kc).map(|x| x.2.clone()).unwrap_or_default())
                .collect::<Vec<_>>().join(",")
        };
        ra.push((k, o_ds));
    }
    Ok((ten_cot, ra))
}

/// Danh sách chỗ khác giữa hai DB (rỗng = giống).
pub fn so_db(a: &Path, b: &Path) -> Vec<String> {
    match so_db_loi(a, b) {
        Ok(v) => v,
        Err(e) => vec![format!("lỗi đọc DB: {e}")],
    }
}

fn so_db_loi(a: &Path, b: &Path) -> rusqlite::Result<Vec<String>> {
    let (ca, cb) = (mo(a)?, mo(b)?);
    let (ba, bb) = (bang(&ca)?, bang(&cb)?);
    let mut khac = Vec::new();
    let ten_a: Vec<&String> = ba.iter().map(|x| &x.0).collect();
    let ten_b: Vec<&String> = bb.iter().map(|x| &x.0).collect();
    for t in &ten_a {
        if !ten_b.contains(t) {
            khac.push(format!("bảng {t}: chỉ có ở A"));
        }
    }
    for t in &ten_b {
        if !ten_a.contains(t) {
            khac.push(format!("bảng {t}: chỉ có ở B"));
        }
    }
    for (ten, sql) in &ba {
        let Some((_, sql_b)) = bb.iter().find(|x| &x.0 == ten) else { continue };
        if sql != sql_b {
            khac.push(format!("bảng {ten}: CREATE khác\n  A: {sql}\n  B: {sql_b}"));
            continue;
        }
        let (cot, da) = dong(&ca, ten)?;
        let (_, db_) = dong(&cb, ten)?;
        if da.len() != db_.len() {
            khac.push(format!("bảng {ten}: A {} dòng, B {} dòng", da.len(), db_.len()));
        }
        let gio = |c: &str| KHOA_GIO.contains(&c);
        let la_setting_gio = |k: &str| ten == "settings" && KHOA_GIO.iter().any(|g| k == format!("{g:?}"));
        let mut j = 0;
        for (ka, ra) in &da {
            let Some((kb, rb)) = db_.get(j) else { break };
            if ka != kb {
                khac.push(format!("bảng {ten}: khoá A {ka} ≠ B {kb}"));
                break;
            }
            j += 1;
            let chi_kieu = la_setting_gio(ka);
            for (i, c) in cot.iter().enumerate() {
                let (x, y) = (&ra[i], &rb[i]);
                if gio(c) || (chi_kieu && c == "value") {
                    if x.1 != y.1 {
                        khac.push(format!("bảng {ten} khoá {ka} cột {c}: kiểu A {} | B {}", x.1, y.1));
                    }
                    continue;
                }
                if x.1 != y.1 || x.2 != y.2 {
                    khac.push(format!("bảng {ten} khoá {ka} cột {c}: A {} {} | B {} {}", x.1, x.2, y.1, y.2));
                }
            }
        }
    }
    Ok(khac)
}
