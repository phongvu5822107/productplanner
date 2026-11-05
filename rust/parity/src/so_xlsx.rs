//! So hai file .xlsx theo NGỮ NGHĨA (xlsx.rs): mỗi khác một dòng
//! `<Sheet>!<Ô>: <trường> py=… rs=…`.
use std::collections::BTreeSet;
use std::path::Path;

use crate::xlsx::{self, Sach, Trang, chu_cot};

fn tron2(x: Option<f64>) -> String {
    x.map(|v| format!("{v:.2}")).unwrap_or_else(|| "-".into())
}

fn so_trang(a: &Trang, b: &Trang, ra: &mut Vec<String>) {
    let s = &a.ten;
    let ds: BTreeSet<(u32, u32)> = a.o.keys().chain(b.o.keys()).copied().collect();
    for (r, c) in ds {
        let o = format!("{s}!{}{r}", chu_cot(c));
        let (va, ka) = a.o.get(&(r, c)).map(|x| (x.gia_tri.clone(), x.kieu.clone()))
            .unwrap_or((xlsx::GiaTri::Trong, a.kieu_mac_dinh.clone()));
        let (vb, kb) = b.o.get(&(r, c)).map(|x| (x.gia_tri.clone(), x.kieu.clone()))
            .unwrap_or((xlsx::GiaTri::Trong, b.kieu_mac_dinh.clone()));
        if va != vb {
            ra.push(format!("{o}: giá trị py={va} rs={vb}"));
        }
        if ka != kb {
            ra.push(format!("{o}: kiểu py={ka} rs={kb}"));
        }
    }
    if a.gop != b.gop {
        let x: Vec<_> = a.gop.difference(&b.gop).collect();
        let y: Vec<_> = b.gop.difference(&a.gop).collect();
        ra.push(format!("{s}: ô gộp chỉ py={x:?} chỉ rs={y:?}"));
    }
    let cot: BTreeSet<u32> = a.cot.keys().chain(b.cot.keys()).copied().collect();
    for c in cot {
        let (wa, ha, ka) = a.cot.get(&c).cloned().unwrap_or((None, false, String::new()));
        let (wb, hb, kb) = b.cot.get(&c).cloned().unwrap_or((None, false, String::new()));
        if tron2(wa) != tron2(wb) || ha != hb || ka != kb {
            ra.push(format!("{s}!cột {}: py=({},{ha},{ka}) rs=({},{hb},{kb})", chu_cot(c), tron2(wa), tron2(wb)));
        }
    }
    let dong: BTreeSet<u32> = a.dong.keys().chain(b.dong.keys()).copied().collect();
    for r in dong {
        let (x, y) = (a.dong.get(&r).cloned().unwrap_or_default(), b.dong.get(&r).cloned().unwrap_or_default());
        if x != y {
            ra.push(format!("{s}!dòng {r}: py={x:?} rs={y:?}"));
        }
    }
    if a.pane != b.pane {
        ra.push(format!("{s}: pane py={:?} rs={:?}", a.pane, b.pane));
    }
    if a.chon != b.chon {
        ra.push(format!("{s}: selection py={:?} rs={:?}", a.chon, b.chon));
    }
    let cf = |t: &Trang| -> Vec<(String, Vec<String>)> {
        let mut v: Vec<(String, Vec<String>)> = t.cf.iter().map(|c| (c.sqref.clone(), c.luat.clone())).collect();
        v.sort();
        v
    };
    if cf(a) != cf(b) {
        ra.push(format!("{s}: định dạng có điều kiện py={:?} rs={:?}", cf(a), cf(b)));
    }
    if a.dimension != b.dimension {
        ra.push(format!("{s}: dimension py={:?} rs={:?}", a.dimension, b.dimension));
    }
    let (mut ka, mut kb) = (a.khac.clone(), b.khac.clone());
    ka.sort();
    kb.sort();
    if ka != kb {
        ra.push(format!("{s}: phần khác py={ka:?} rs={kb:?}"));
    }
}

/// Mọi chỗ khác giữa hai file đã đọc.
pub fn so_sach(a: &Sach, b: &Sach) -> Vec<String> {
    let mut ra = Vec::new();
    let ta: Vec<&str> = a.trang.iter().map(|t| t.ten.as_str()).collect();
    let tb: Vec<&str> = b.trang.iter().map(|t| t.ten.as_str()).collect();
    if ta != tb {
        ra.push(format!("tên sheet py={ta:?} rs={tb:?}"));
    }
    if a.ten_dinh_nghia != b.ten_dinh_nghia {
        ra.push(format!("tên định nghĩa py={:?} rs={:?}", a.ten_dinh_nghia, b.ten_dinh_nghia));
    }
    if a.lien_ket_ngoai != b.lien_ket_ngoai {
        ra.push(format!("liên kết ngoài py={} rs={}", a.lien_ket_ngoai, b.lien_ket_ngoai));
    }
    for (x, y) in a.trang.iter().zip(b.trang.iter()) {
        so_trang(x, y, &mut ra);
    }
    ra
}

/// So hai file; lỗi đọc thành một dòng khác.
pub fn so_xlsx(a: &Path, b: &Path) -> Vec<String> {
    match (xlsx::doc(a), xlsx::doc(b)) {
        (Ok(x), Ok(y)) => so_sach(&x, &y),
        (Err(e), _) => vec![format!("không đọc được {}: {e}", a.display())],
        (_, Err(e)) => vec![format!("không đọc được {}: {e}", b.display())],
    }
}
