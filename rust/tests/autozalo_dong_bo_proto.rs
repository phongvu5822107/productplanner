//! Giải zstd và hai khúc protobuf `SyncChunk` của dữ liệu đồng bộ (autozalo::dong_bo_proto), đối chiếu từng byte với
//! `decodeConversationChunk` / `decodeMessageChunk` / `zstdDecompress` của zca-js: `fixtures/autozalo/p5/proto.json`
//! sinh bởi `cong-cu/autozalo/oracle/sinh_p5.mjs proto`.
use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use productplanner::autozalo::dong_bo_proto::{giai_khuc_hoi_thoai, giai_khuc_tin, giai_zstd};
use serde_json::Value;

const TIEN_TO_LOI: &str = "Dữ liệu đồng bộ hỏng: ";

fn doc_fixture() -> Value {
    let tep = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/autozalo/p5/proto.json");
    serde_json::from_str(&std::fs::read_to_string(tep).unwrap()).unwrap()
}

fn b64(v: &Value) -> Vec<u8> {
    STANDARD.decode(v.as_str().unwrap()).unwrap()
}

#[test]
fn khop_zca_js_hoi_thoai() {
    let f = doc_fixture();
    let cac = f["hoi_thoai"].as_array().unwrap();
    assert!(cac.len() >= 5);
    for ca in cac {
        let kq = giai_khuc_hoi_thoai(&b64(&ca["b64"])).unwrap_or_else(|e| panic!("{}: {e}", ca["ten"]));
        assert_eq!(kq, ca["mong"], "ca {}", ca["ten"]);
    }
}

#[test]
fn khop_zca_js_tin() {
    let f = doc_fixture();
    let cac = f["tin"].as_array().unwrap();
    assert!(cac.len() >= 4);
    for ca in cac {
        let kq = giai_khuc_tin(&b64(&ca["b64"])).unwrap_or_else(|e| panic!("{}: {e}", ca["ten"]));
        assert_eq!(kq, ca["mong"], "ca {}", ca["ten"]);
    }
}

#[test]
fn giai_zstd_khop_node() {
    let f = doc_fixture();
    let cac = f["zstd"].as_array().unwrap();
    assert!(cac.len() >= 5);
    for ca in cac {
        let kq = giai_zstd(&b64(&ca["nen_b64"])).unwrap_or_else(|e| panic!("{}: {e}", ca["ten"]));
        assert_eq!(kq, b64(&ca["ro_b64"]), "ca {}", ca["ten"]);
    }
    let loi = giai_zstd(b"khong phai zstd").unwrap_err();
    assert!(loi.starts_with(TIEN_TO_LOI), "{loi}");
}

#[test]
fn du_lieu_hong_bao_loi() {
    let f = doc_fixture();
    let cac = f["hong"].as_array().unwrap();
    assert!(cac.len() >= 8);
    for ca in cac {
        let b = b64(&ca["b64"]);
        // zca-js ném lỗi ở cả hai kiểu khúc; khúc hội thoại có thể giải được nếu chỉ hỏng ở trường chỉ có bên tin.
        let loi = giai_khuc_tin(&b).expect_err(&format!("ca {} phải lỗi", ca["ten"]));
        assert!(loi.starts_with(TIEN_TO_LOI), "ca {}: {loi}", ca["ten"]);
    }
    for b in [vec![0x08u8, 0x80], vec![0x4b], vec![0x4c], vec![0x12, 0x05, 0x01]] {
        let loi = giai_khuc_hoi_thoai(&b).unwrap_err();
        assert!(loi.starts_with(TIEN_TO_LOI), "{loi}");
    }
}
