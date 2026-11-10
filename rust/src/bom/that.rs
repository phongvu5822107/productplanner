//! Khung BOM trên DỮ LIỆU THẬT — port tests/test_bom_that.py, dùng chung cho test
//! (`tests/bom_that.rs`, tự bỏ qua khi thiếu dữ liệu) và lệnh ẩn
//! `ProductPlanner thu-bom-that --data <thư mục có productplanner.db> --mau <thư mục bom_mau>`.
//!
//! data/productplanner.db (danh mục thật) và data/bom_mau/ (BOM khách + đáp án người dùng chọn
//! tay) chỉ nằm trên máy người dùng, không bao giờ lên git. DB thật mở chỉ đọc (`immutable=1`);
//! bài học nạp sẵn nằm trong một bom.db tạm.
use std::io::Write;
use std::path::Path;

use rusqlite::{Connection, OpenFlags};
use serde_json::Value;

use super::doc::{self, DongVao};
use super::khop::{self, BaiHoc, DanhMuc};
use super::kho;

/// Kết quả một phép kiểm: None = thiếu dữ liệu (bỏ qua); Some(Err) = sai, kèm lý do.
pub type KetQua = Option<Result<(), String>>;

fn can(p: &Path) -> bool {
    p.exists()
}

/// test_doc_testbaogia_that: 31 dòng, không dòng nào có SL, không dòng nhóm.
pub fn doc_testbaogia(mau: &Path) -> KetQua {
    let f = mau.join("testbaogia.xlsx");
    if !can(&f) {
        return None;
    }
    Some((|| {
        let ds = doc::doc_bang(&f).map_err(|e| e.to_string())?;
        if ds.len() != 31 {
            return Err(format!("đọc {} dòng, cần 31", ds.len()));
        }
        if ds.iter().any(|d| d.co_sl) {
            return Err("có dòng ghi SL".into());
        }
        let nhom: Vec<&str> = ds.iter().filter(|d| d.nhom).map(|d| d.ten.as_str()).collect();
        if nhom.is_empty() { Ok(()) } else { Err(format!("dòng nhóm: {nhom:?}")) }
    })())
}

/// test_doc_chint_that: 23 dòng, dòng 20 SL 1478.
pub fn doc_chint(mau: &Path) -> KetQua {
    let f = mau.join("chint.csv");
    if !can(&f) {
        return None;
    }
    Some((|| {
        let ds = doc::doc_bang(&f).map_err(|e| e.to_string())?;
        if ds.len() != 23 {
            return Err(format!("đọc {} dòng, cần 23", ds.len()));
        }
        if ds[19].sl != 1478.0 {
            return Err(format!("dòng 20 SL {}, cần 1478", ds[19].sl));
        }
        Ok(())
    })())
}

/// Danh mục thật (chỉ đọc) + bài học nạp sẵn trong bom.db tạm (TestKhopThat.setUp).
fn danh_muc(db: &Path, tam: &Path) -> Result<(Connection, DanhMuc, BaiHoc), String> {
    let uri = format!("file:{}?immutable=1", db.to_string_lossy());
    // Cờ mở như sqlite3.connect(uri=True) của Python: ĐỌC-GHI + TẠO. `immutable=1` đã giữ
    // DB thật không bị ghi; còn ATTACH thừa hưởng cờ của kết nối chính — mở READ_ONLY thì
    // không tạo được bom.db tạm ("unable to open database").
    let conn = Connection::open_with_flags(
        uri, OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_CREATE | OpenFlags::SQLITE_OPEN_URI)
        .map_err(|e| e.to_string())?;
    let a = kho::attach(&conn, &tam.join("bom.db"));
    if a.get("ok") != Some(&Value::Bool(true)) {
        return Err(format!("không nối được bom.db tạm: {a:?}"));
    }
    let dm = DanhMuc::tu_db(&conn).map_err(|e| e.to_string())?;
    let bh = BaiHoc::tu_ds(&kho::danh_sach(&conn, Some("da_duyet")).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    Ok((conn, dm, bh))
}

fn model(dm: &DanhMuc, k: &khop::KetQua) -> Option<String> {
    k.sku_id.filter(|s| *s != 0).and_then(|s| dm.theo_id(s)).map(|p| p.model.clone())
}

fn voi_danh_muc(db: &Path, f: impl FnOnce(&DanhMuc, &BaiHoc) -> Result<(), String>) -> Result<(), String> {
    let tam = crate::clone::mkdtemp("pp-bom-that-").map_err(|e| e.to_string())?;
    let kq = danh_muc(db, &tam).and_then(|(conn, dm, bh)| {
        let kq = f(&dm, &bh);
        drop(conn);
        kq
    });
    let _ = std::fs::remove_dir_all(&tam);
    kq
}

/// Cột `dap_an` của chint.csv (csv.DictReader, utf-8).
fn dap_an(f: &Path) -> Result<Vec<Option<String>>, String> {
    let b = std::fs::read(f).map_err(|e| e.to_string())?;
    let chu = String::from_utf8(b).map_err(|e| e.to_string())?;
    let hang = doc::doc_csv(&chu).map_err(|e| e.to_string())?;
    let Some(dau) = hang.first() else { return Ok(Vec::new()) };
    let Some(i) = dau.iter().position(|c| c == "dap_an") else { return Err("chint.csv không có cột dap_an".into()) };
    Ok(hang.iter().skip(1).filter(|r| !r.is_empty()).map(|r| r.get(i).cloned()).collect())
}

/// test_chint_khop_23_tren_23: mã script khớp đáp án cả 23 dòng.
pub fn khop_chint(db: &Path, mau: &Path) -> KetQua {
    let f = mau.join("chint.csv");
    if !can(db) || !can(&f) {
        return None;
    }
    Some(voi_danh_muc(db, |dm, bh| {
        let dap = dap_an(&f)?;
        let mut ds: Vec<DongVao> = doc::doc_bang(&f).map_err(|e| e.to_string())?;
        let kq = khop::khop_bom(&mut ds, dm, bh);
        let sai: Vec<(usize, Option<String>, Option<String>)> = kq.iter().zip(&dap).enumerate()
            .filter(|(_, (k, d))| model(dm, k) != **d).map(|(i, (k, d))| (i + 1, model(dm, k), d.clone())).collect();
        if sai.is_empty() { Ok(()) } else { Err(format!("sai {} dòng: {sai:?}", sai.len())) }
    }))
}

/// test_testbaogia_bang_moc: mã script trùng mốc đã lưu (testbaogia_moc.json).
pub fn testbaogia_moc(db: &Path, mau: &Path) -> KetQua {
    let (f, moc) = (mau.join("testbaogia.xlsx"), mau.join("testbaogia_moc.json"));
    if !can(db) || !can(&f) || !can(&moc) {
        return None;
    }
    Some(voi_danh_muc(db, |dm, bh| {
        let moc: Vec<Option<String>> = serde_json::from_str(&std::fs::read_to_string(&moc).map_err(|e| e.to_string())?)
            .map_err(|e| e.to_string())?;
        let mut ds = doc::doc_bang(&f).map_err(|e| e.to_string())?;
        let ra: Vec<Option<String>> = khop::khop_bom(&mut ds, dm, bh).iter().map(|k| model(dm, k)).collect();
        let sai: Vec<(usize, &Option<String>, &Option<String>)> = ra.iter().zip(&moc).enumerate()
            .filter(|(_, (a, b))| a != b).map(|(i, (a, b))| (i + 1, a, b)).collect();
        if sai.is_empty() { Ok(()) } else { Err(format!("lệch mốc {} dòng: {sai:?}", sai.len())) }
    }))
}

/// Lệnh `thu-bom-that`: chạy cả bốn phép kiểm, in ĐẠT / HỎNG / BỎ QUA. → 0 khi không có HỎNG.
pub fn chay(db: &Path, mau: &Path, ra: &mut dyn Write) -> i32 {
    let ds: [(&str, KetQua); 4] = [("đọc testbaogia.xlsx (31 dòng)", doc_testbaogia(mau)),
                                   ("đọc chint.csv (23 dòng, SL 1478)", doc_chint(mau)),
                                   ("khớp Chint 23/23", khop_chint(db, mau)),
                                   ("testbaogia đúng mốc", testbaogia_moc(db, mau))];
    let mut hong = 0;
    for (ten, kq) in ds {
        let dong = match kq {
            None => format!("BỎ QUA {ten} — thiếu dữ liệu"),
            Some(Ok(())) => format!("ĐẠT   {ten}"),
            Some(Err(e)) => {
                hong += 1;
                format!("HỎNG  {ten}: {e}")
            }
        };
        let _ = writeln!(ra, "{dong}");
    }
    i32::from(hong > 0)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Lỗi gặp trên dữ liệu thật 08/11: kết nối chính mở READ_ONLY nên ATTACH bom.db tạm hỏng.
    #[test]
    fn danh_muc_noi_duoc_bom_tam_va_khong_ghi_db() {
        let goc = crate::clone::mkdtemp("pp-test-that-").unwrap();
        let db = goc.join("productplanner.db");
        drop(crate::db::open_db(&db).unwrap());
        let truoc = std::fs::read(&db).unwrap();
        let tam = goc.join("tam");
        std::fs::create_dir_all(&tam).unwrap();
        let kq = danh_muc(&db, &tam);
        assert!(kq.is_ok(), "{:?}", kq.err());
        drop(kq);
        assert!(tam.join("bom.db").exists());
        assert_eq!(std::fs::read(&db).unwrap(), truoc, "DB chính không được đổi");
        let _ = std::fs::remove_dir_all(&goc);
    }
}
