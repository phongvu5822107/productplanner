//! Mã hoá giao thức Zalo (autozalo::mahoa) đối chiếu vector sinh từ zca-js @7d514b9
//! (rust/cong-cu/autozalo/oracle/sinh_vector.mjs → tests/fixtures/autozalo/vector_mahoa.json).
use productplanner::autozalo::mahoa::{
    dung_khung, giai_aes, giai_phan_hoi, giai_su_kien, ma_hoa_aes, sign_key, so_lon_thanh_chuoi, tieu_de_khung, MaHoaThamSo,
};
use serde_json::{json, Value};

fn vector() -> Value {
    serde_json::from_str(include_str!("fixtures/autozalo/vector_mahoa.json")).unwrap()
}

fn chuan(mut v: Value) -> Value {
    so_lon_thanh_chuoi(&mut v);
    v
}

#[test]
fn khop_vector_zca_js() {
    let v = vector();
    assert_eq!(v["commit"], "7d514b9c1b761521d5763a391858efe64b291430");
    for ca in v["sign_key"].as_array().unwrap() {
        assert_eq!(sign_key(ca["loai"].as_str().unwrap(), ca["tham_so"].as_object().unwrap()), ca["mong_doi"], "{}", ca["loai"]);
    }
    for ca in v["aes"].as_array().unwrap() {
        let khoa = ca["khoa"].as_str().unwrap();
        assert_eq!(ma_hoa_aes(khoa, ca["ban_ro"].as_str().unwrap()).as_deref(), ca["ban_ma"].as_str());
        assert_eq!(giai_aes(khoa, ca["giai_tu"].as_str().unwrap()).as_deref(), ca["mong_doi_giai"].as_str());
    }
    for ca in v["params_encryptor"].as_array().unwrap() {
        let m = &ca["mong_doi"];
        let pe = MaHoaThamSo::moi(ca["loai"].as_i64().unwrap(), ca["imei"].as_str().unwrap(), ca["first_launch"].as_i64().unwrap(),
                                  ca["zcid_ext"].as_str().unwrap()).unwrap();
        assert_eq!(pe.zcid, m["zcid"].as_str().unwrap());
        assert_eq!(pe.zcid_ext, m["zcid_ext"].as_str().unwrap());
        assert_eq!(pe.khoa, m["khoa"].as_str().unwrap());
        assert_eq!(Value::Object(pe.tham_so()), json!({"zcid": m["zcid"], "zcid_ext": m["zcid_ext"], "enc_ver": "v2"}));
        assert_eq!(pe.ma_hoa(m["ban_ro"].as_str().unwrap()).as_deref(), m["ban_ma"].as_str());
    }
    for ca in v["decrypt_resp"].as_array().unwrap() {
        let kq = giai_phan_hoi(ca["khoa"].as_str().unwrap(), ca["ban_ma"].as_str().unwrap()).unwrap();
        assert_eq!(chuan(kq), ca["mong_doi"]);
    }
    for ca in v["su_kien"].as_array().unwrap() {
        let kq = giai_su_kien(&ca["goi"], ca["khoa"].as_str()).unwrap();
        assert_eq!(chuan(kq), ca["mong_doi"], "encrypt {}", ca["goi"]["encrypt"]);
    }
}

#[test]
fn tieu_de_khung_little_endian() {
    assert_eq!(tieu_de_khung(&[1, 0xF5, 0x01, 0]), Some((1, 501, 0)));
    assert_eq!(tieu_de_khung(&[1, 0xF5, 0x01]), None);
    assert_eq!(dung_khung(1, 2, 1, "{}")[..4], [1, 2, 0, 1]);
    let k = dung_khung(1, 3000, 0, r#"{"a":"Việt"}"#);
    assert_eq!(tieu_de_khung(&k), Some((1, 3000, 0)));
    assert_eq!(std::str::from_utf8(&k[4..]).unwrap(), r#"{"a":"Việt"}"#);
}

#[test]
fn quy_uoc_so() {
    let mut v = json!({"a": 7161991069879535952u64, "b": 1234567890123456u64, "c": 42, "d": [-9007199254740992i64, 9007199254740991u64],
                       "e": {"f": 1.5}});
    so_lon_thanh_chuoi(&mut v);
    assert_eq!(v, json!({"a": "7161991069879535952", "b": 1234567890123456u64, "c": 42,
                         "d": ["-9007199254740992", 9007199254740991u64], "e": {"f": 1.5}}));
}

#[test]
fn giai_su_kien_tieng_viet_emoji() {
    let v = vector();
    let ca = v["su_kien"].as_array().unwrap().iter().find(|c| c["goi"]["encrypt"] == 2).unwrap();
    let kq = chuan(giai_su_kien(&ca["goi"], ca["khoa"].as_str()).unwrap());
    assert_eq!(kq["data"]["msgs"][0]["content"], "Xin chào 👋 tiếng Việt");
    assert_eq!(kq["data"]["msgs"][0]["cliMsgId"], "7161991069879535952");
}

#[test]
fn giai_su_kien_bao_loi_ro() {
    let v = vector();
    let ca2 = v["su_kien"].as_array().unwrap().iter().find(|c| c["goi"]["encrypt"] == 2).unwrap();
    assert!(giai_su_kien(&ca2["goi"], None).unwrap_err().contains("khoá"));
    assert!(giai_su_kien(&ca2["goi"], Some("AAAAAAAAAAAAAAAAAAAAAA==")).is_err());
    assert!(giai_su_kien(&json!({"data": "x", "encrypt": 4}), None).is_err());
    assert!(giai_su_kien(&json!({"data": 1, "encrypt": 0}), None).is_err());
    assert!(giai_su_kien(&json!({"data": "AAAA", "encrypt": 2}), Some("AAAAAAAAAAAAAAAAAAAAAA==")).unwrap_err().contains("48"));
}

#[test]
fn ma_hoa_tham_so_thieu_dau_vao_bao_loi() {
    assert!(MaHoaThamSo::moi(0, "imei", 1, "ab").is_err());
    assert!(MaHoaThamSo::moi(30, "", 1, "ab").is_err());
    assert!(MaHoaThamSo::moi(30, "imei", 0, "ab").is_err());
    assert!(MaHoaThamSo::moi(30, "imei", 1, "").is_err());
    let pe = MaHoaThamSo::moi(30, "imei", 1, "ab").unwrap();
    assert_eq!(pe.ma_hoa(""), None); // như ParamsEncryptor.encodeAES: chuỗi rỗng → null
    assert_eq!(pe.khoa.len(), 32);
}

#[test]
fn debug_khong_lo_khoa_va_zcid() {
    // zcid giải ngược được ra imei (khoá AES cố định) nên cũng không được vào log
    let pe = MaHoaThamSo::moi(30, "imei-xyz", 1733300000000, "a1b2c3d4e5f6").unwrap();
    let s = format!("{pe:?}");
    assert!(s.contains("a1b2c3d4e5f6"), "{s}");
    assert!(!s.contains(&pe.khoa) && !s.contains(&pe.zcid), "{s}");
}

#[test]
fn giai_aes_sai_khoa_hoac_hong_tra_none() {
    let v = vector();
    let ca = &v["aes"][0];
    assert_eq!(giai_aes(v["aes"][1]["khoa"].as_str().unwrap(), ca["ban_ma"].as_str().unwrap()), None);
    assert_eq!(giai_aes(ca["khoa"].as_str().unwrap(), "%ZZ"), None);
    assert_eq!(ma_hoa_aes("khong-phai-base64!", "x"), None);
    assert_eq!(ma_hoa_aes("AAAA", "x"), None); // khoá 3 byte
}
