//! Danh sách hàm đã port và fixture đối chiếu (plan P3): mọi hàm đã port (trừ `getContext`, `getCookie`: zca-js trả
//! đối tượng nội bộ) có fixture `yeu_cau/<hàm>.json` và mọi fixture là của hàm đã port; 18 hàm P1 chạy qua `kiem_ham`;
//! sau Task 6 đủ 70 hàm Đọc (3 hàm Zalo đã bỏ không có trong danh mục).
mod common;

use std::collections::BTreeSet;
use std::path::PathBuf;

use common::yeu_cau;
use productplanner::autozalo::danh_muc::{danh_muc, nhom_khoa, NhomKhoa};
use productplanner::autozalo::ham::{cac_ham_da_port, LoiGoi};
use serde_json::{json, Value};

/// 18 hàm P1 có fixture.
const P1: [&str; 18] = [
    "getOwnId", "fetchAccountInfo", "getUserInfo", "getAllFriends", "getAllGroups", "getGroupInfo",
    "getGroupMembersInfo", "lastOnline", "getSettings", "getStickers", "getStickersDetail", "getLabels",
    "getPinConversations", "getArchivedChatList", "getMute", "getUnreadMark", "getQuickMessageList", "getListBoard",
];
/// Hàm đã port không có fixture: zca-js trả đối tượng nội bộ (ngữ cảnh, cookie jar).
/// getContext, getCookie trả đối tượng nội bộ; hai hàm listener P5 kiểm riêng (`autozalo_ham_tin_cu.rs`); syncMessages
/// đối chiếu bằng fixture riêng `p5/tron.json` (`autozalo_dong_bo.rs`).
const KHONG_FIXTURE: [&str; 5] = ["getContext", "getCookie", "requestOldMessages", "requestOldReactions", "syncMessages"];

#[test]
fn kiem_ham_p1_qua_helper() {
    // 27 ca của P1 + 1 ca getStickers thiếu keyword (zca-js ném "Missing keyword", không gửi request)
    yeu_cau::kiem_ham(&P1, 28);
}

#[test]
fn get_stickers_thieu_keyword_la_loi_tham_so() {
    let ca = yeu_cau::cac_ca("getStickers");
    let c = ca.iter().find(|c| c.get("loi_tham_so_mong_doi").is_some()).expect("có ca thiếu keyword");
    assert_eq!(c["loi_tham_so_mong_doi"], "Missing keyword");
    assert_eq!(c["yeu_cau"], json!([]));
}

#[test]
fn moi_ham_da_port_deu_co_fixture() {
    let thu_muc = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/autozalo/yeu_cau");
    let co_fixture: BTreeSet<String> = std::fs::read_dir(&thu_muc)
        .unwrap()
        .map(|e| e.unwrap().file_name().into_string().unwrap())
        .filter_map(|t| t.strip_suffix(".json").map(str::to_owned))
        .filter(|t| t != "ngu_canh")
        .collect();
    let da_port: BTreeSet<String> =
        cac_ham_da_port().into_iter().filter(|t| !KHONG_FIXTURE.contains(t)).map(str::to_owned).collect();
    assert_eq!(co_fixture, da_port, "fixture yeu_cau/ phải đúng bằng các hàm đã port (trừ getContext, getCookie)");
    for ham in &da_port {
        assert!(!yeu_cau::cac_ca(ham).is_empty(), "{ham}: fixture không có ca nào");
    }
}

/// Review Focus 1 của plan P3, quét mọi hàm: lấy ca fixture đầu tiên có chuỗi số dài (id), đổi mọi chuỗi đó thành số
/// JSON 1e19 (id gõ thiếu ngoặc kép) → lỗi tham số, không lệnh CDP nào. Ngoại lệ có lý do: id ở trường hàm bỏ qua.
#[test]
fn id_so_lon_bi_chan_o_moi_ham() {
    fn doi(v: &Value) -> (Value, usize) {
        match v {
            Value::String(s) if s.len() >= 10 && s.chars().all(|c| c.is_ascii_digit()) => (json!(1e19), 1),
            Value::Array(a) => {
                let ds: Vec<(Value, usize)> = a.iter().map(doi).collect();
                (Value::Array(ds.iter().map(|(x, _)| x.clone()).collect()), ds.iter().map(|(_, n)| n).sum())
            }
            Value::Object(o) => {
                let ds: Vec<(String, Value, usize)> = o.iter().map(|(k, x)| { let (y, n) = doi(x); (k.clone(), y, n) }).collect();
                (Value::Object(ds.iter().map(|(k, y, _)| (k.clone(), y.clone())).collect()), ds.iter().map(|(.., n)| n).sum())
            }
            _ => (v.clone(), 0),
        }
    }
    // updateAutoReply: ca đầu có scope 1 (mọi người) nên `uids` bị bỏ, không gửi (scope 2/3 thì uids số bị chặn, test riêng)
    const BO_QUA: [&str; 1] = ["updateAutoReply"];
    let nc = yeu_cau::ngu_canh();
    let (mut da_thu, mut lot) = (0, Vec::new());
    for ham in cac_ham_da_port().into_iter().filter(|t| !KHONG_FIXTURE.contains(t)) {
        let Some(dv) = yeu_cau::cac_ca(ham).into_iter().filter(|c| c.get("loi_tham_so_mong_doi").is_none())
            .map(|c| doi(&c["dau_vao"])).find(|(_, n)| *n > 0).map(|(v, _)| v) else { continue };
        if BO_QUA.contains(&ham) {
            continue;
        }
        da_thu += 1;
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dv, "yeu_cau": []}), &nc);
        if !matches!(kq, Err(LoiGoi::ThamSo(_))) || !chrome.da_goi().is_empty() {
            lot.push(format!("{ham} {dv}: {kq:?}"));
        }
    }
    assert!(da_thu >= 95, "chỉ thử được {da_thu} hàm");
    assert!(lot.is_empty(), "id số lọt qua:\n{}", lot.join("\n"));
}

/// Sau P5: mọi hàm của danh mục (173) đã port, trừ 3 hàm Chrome đảm nhiệm (đăng nhập, nghe).
#[test]
fn du_170_ham() {
    let ham = danh_muc()["ham"].as_array().unwrap();
    assert_eq!(ham.len(), 173, "danh mục 173 hàm");
    let mong_doi: BTreeSet<&str> = ham
        .iter()
        .map(|h| h["ten"].as_str().unwrap())
        .filter(|t| !["login", "loginQR", "listen"].contains(t))
        .collect();
    let da_port: BTreeSet<&str> = cac_ham_da_port().into_iter().collect();
    assert_eq!(da_port, mong_doi);
    assert_eq!(da_port.len(), 170);
}

#[test]
fn doc_du_70_ham() {
    let da_port = cac_ham_da_port();
    let doc: Vec<&str> = danh_muc()["ham"]
        .as_array()
        .unwrap()
        .iter()
        .filter(|h| nhom_khoa(h) == NhomKhoa::Doc)
        .map(|h| h["ten"].as_str().unwrap())
        .collect();
    assert_eq!(doc.len(), 70, "danh mục có 70 hàm Đọc");
    let thieu: Vec<&&str> = doc.iter().filter(|t| !da_port.contains(t)).collect();
    assert!(thieu.is_empty(), "hàm Đọc chưa port: {thieu:?}");
}
