//! Phát lại fixture `tests/fixtures/autozalo/yeu_cau/` (sinh bởi `cong-cu/autozalo/oracle/sinh_yeu_cau.mjs`, chạy hàm
//! thật của zca-js @7d514b9): ngữ cảnh phiên chung, các ca của một hàm, chạy hàm Rust với Chrome giả trả đúng phản
//! hồi đã ghi cho từng yêu cầu, rồi so yêu cầu (tham số giải mã, URL, method, body, cả biểu thức fetch) và kết quả.
use std::path::PathBuf;
use std::time::Duration;

use base64::Engine;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{goi_ham, BoNgheHam, LoiGoi, MoiTruong};
use productplanner::autozalo::mahoa::{giai_aes, so_lon_thanh_chuoi};
use productplanner::autozalo::phien::NguCanh;
use productplanner::autozalo::vanchuyen::{bieu_thuc_fetch, bieu_thuc_head, GiaTriForm, PhanForm, ThanHttp, YeuCauHttp};
use serde_json::{json, Value};

use super::{ChromeGia, HeThongGia};

pub fn doc(ten: &str) -> Value {
    let p = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(format!("tests/fixtures/autozalo/yeu_cau/{ten}.json"));
    serde_json::from_str(&std::fs::read_to_string(&p).unwrap_or_else(|e| panic!("{}: {e}", p.display()))).unwrap()
}

fn chuoi(v: &Value) -> String {
    v.as_str().unwrap_or_else(|| panic!("không phải chuỗi: {v}")).to_owned()
}

/// Ngữ cảnh phiên của oracle (khoá giả, service map `https://<dịch-vụ>.zalo.test`).
pub fn ngu_canh() -> NguCanh {
    let v = doc("ngu_canh");
    NguCanh {
        imei: chuoi(&v["imei"]),
        ua: chuoi(&v["ua"]),
        language: chuoi(&v["language"]),
        api_type: v["api_type"].as_i64().unwrap(),
        api_version: v["api_version"].as_i64().unwrap(),
        zpw_enk: chuoi(&v["zpw_enk"]),
        uid: chuoi(&v["uid"]),
        service_map: v["service_map"].clone(),
        ws: v["ws"].as_array().unwrap().iter().map(chuoi).collect(),
        settings: v["settings"].clone(),
        extra_ver: v["extra_ver"].clone(),
    }
}

pub fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

/// Các ca của `ham` (fixture `<ham>.json`).
pub fn cac_ca(ham: &str) -> Vec<Value> {
    let f = doc(ham);
    assert_eq!(f["ham"], ham);
    f["ca"].as_array().unwrap().clone()
}

fn bieu_thuc(yc: &Value) -> String {
    if yc["method"] == "HEAD" {
        return bieu_thuc_head(&chuoi(&yc["url"]), Duration::from_secs(30));
    }
    let method: &'static str = if yc["method"] == "GET" { "GET" } else { "POST" };
    let body = match yc.get("multipart").and_then(Value::as_array) {
        Some(ds) => Some(ThanHttp::Multipart(ds.iter().map(phan_form).collect())),
        None => yc["body"].as_str().map(|s| ThanHttp::Form(s.to_owned())),
    };
    bieu_thuc_fetch(&YeuCauHttp { url: chuoi(&yc["url"]), method, body }, Duration::from_secs(30))
}

/// Một phần multipart đã ghi (`{ten, gia_tri}` hoặc `{ten, ten_tep, mime, base64}`, dạng của zalo_gia.py).
fn phan_form(p: &Value) -> PhanForm {
    let ten = chuoi(&p["ten"]);
    match p["base64"].as_str() {
        Some(b) => PhanForm {
            ten,
            gia_tri: GiaTriForm::Tep {
                ten_tep: chuoi(&p["ten_tep"]),
                mime: chuoi(&p["mime"]),
                du_lieu: base64::engine::general_purpose::STANDARD.decode(b).unwrap(),
            },
        },
        None => PhanForm { ten, gia_tri: GiaTriForm::Chuoi(chuoi(&p["gia_tri"])) },
    }
}

/// Bộ nghe giả theo fixture: `file_done` đã ghi của ca (từ khung WebSocket mẫu `khung_1_601_0_file_done.json`) trả cho
/// đúng `fileId` đó; không có thì báo lỗi như hết giờ.
pub struct NgheFixture(Option<Value>);

impl NgheFixture {
    pub fn cua_ca(ca: &Value) -> Self {
        Self(ca.get("file_done").cloned())
    }
}

impl BoNgheHam for NgheFixture {
    fn dung_nghe(&self) {}

    fn cho_file_done(&self, file_id: &str, _: Duration) -> Result<Value, String> {
        match &self.0 {
            Some(v) if chuoi_so(&v["fileId"]) == file_id => Ok(v.clone()),
            _ => Err(format!("fixture không có file_done của {file_id}")),
        }
    }
}

fn chuoi_so(v: &Value) -> String {
    v.as_str().map_or_else(|| v.to_string(), str::to_owned)
}

/// Merge sâu `phu` vào `goc` như `gopSau` của oracle (đối tượng gộp từng khoá, giá trị khác thay hẳn).
fn gop_sau(goc: &mut Value, phu: &Value) {
    match (goc, phu) {
        (Value::Object(g), Value::Object(p)) => {
            for (k, v) in p {
                match g.get_mut(k) {
                    Some(x) if x.is_object() && v.is_object() => gop_sau(x, v),
                    _ => {
                        g.insert(k.clone(), v.clone());
                    }
                }
            }
        }
        (g, p) => *g = p.clone(),
    }
}

/// Ngữ cảnh cho một ca: ngữ cảnh chung cộng `ngu_canh_rieng` của ca (chỉ `settings`, merge sâu).
pub fn ngu_canh_cua_ca(ca: &Value, nc: &NguCanh) -> NguCanh {
    let mut ra = nc.clone();
    if let Some(cd) = ca.get("ngu_canh_rieng").and_then(|r| r.get("settings")) {
        gop_sau(&mut ra.settings, cd);
    }
    ra
}

/// Hệ thống giả cho một ca: mặc định 2026-11-05 09:30:00 giờ máy = `Date.now()` 1793845800000 của oracle (oracle chạy
/// múi giờ Asia/Ho_Chi_Minh); ca có `gio_ms` chạy ở giờ đó (`epoch_ms` và giờ máy cùng dời).
pub fn he_thong_cua_ca(ca: &Value) -> HeThongGia {
    let he = HeThongGia::moi();
    if let Some(ms) = ca.get("gio_ms").and_then(Value::as_i64) {
        he.dat_epoch_ms(ms);
        let utc = chrono::DateTime::from_timestamp_millis(ms).expect("gio_ms hợp lệ").naive_utc();
        he.dat_gio(utc + chrono::Duration::hours(7));
    }
    he
}

/// Chạy `ham` với Chrome giả: mỗi yêu cầu đã ghi của ca, nếu Rust gửi đúng hệt, nhận đúng phản hồi đã ghi.
pub fn chay(ham: &str, ca: &Value, nc: &NguCanh) -> (Result<Value, LoiGoi>, ChromeGia) {
    chay_nghe(ham, ca, nc, None)
}

/// Chrome giả có tab Zalo, mỗi yêu cầu đã ghi của ca (đúng biểu thức fetch) nhận đúng phản hồi đã ghi.
pub fn chrome_cho_ca(ca: &Value) -> ChromeGia {
    let c = ChromeGia::tab_zalo();
    for yc in ca["yeu_cau"].as_array().unwrap() {
        let bt = bieu_thuc(yc);
        let ph = &yc["phan_hoi"];
        let gia_tri = if yc["method"] == "HEAD" {
            json!({"status": ph["status"], "content_length": ph["headers"]["content-length"]})
        } else {
            json!({"status": ph["status"], "text": ph["text"]})
        };
        c.tra_loi_khi("Runtime.evaluate", move |p| p["expression"] == bt.as_str(),
                      Ok(json!({"result": {"type": "object", "value": gia_tri}})));
    }
    c
}

/// Như `chay`, có bộ nghe (`logout` dừng nghe sau khi đăng xuất). Không truyền mà ca có `file_done` thì dùng
/// `NgheFixture` của ca.
pub fn chay_nghe(ham: &str, ca: &Value, nc: &NguCanh, nghe: Option<&dyn BoNgheHam>) -> (Result<Value, LoiGoi>, ChromeGia) {
    let c = chrome_cho_ca(ca);
    let he = he_thong_cua_ca(ca);
    let t = tab();
    let nc = ngu_canh_cua_ca(ca, nc);
    let fixture = NgheFixture::cua_ca(ca);
    let nghe = nghe.or(fixture.0.is_some().then_some(&fixture as &dyn BoNgheHam));
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe }, ham, &ca["dau_vao"]);
    (kq, c)
}

/// Mọi ca của mọi hàm trong `ds`: yêu cầu và kết quả khớp zca-js; tổng số ca đúng `so_ca` (bắt fixture bị mất ca).
pub fn kiem_ham(ds: &[&str], so_ca: usize) {
    let nc = ngu_canh();
    let mut dem = 0;
    for ham in ds {
        for ca in cac_ca(ham) {
            kiem_yeu_cau(ham, &ca, &nc);
            kiem_ket_qua(ham, &ca, &nc);
            dem += 1;
        }
    }
    assert_eq!(dem, so_ca, "tổng số ca của {ds:?}");
}

/// (url, method, body) đọc lại từ biểu thức `fetch` đã chạy trong tab.
pub fn yeu_cau_tu(bt: &str) -> (String, String, Option<String>) {
    let lay = |sau: &str| -> Value {
        let i = bt.find(sau).unwrap_or_else(|| panic!("thiếu {sau:?} trong {bt}")) + sau.len();
        serde_json::Deserializer::from_str(&bt[i..]).into_iter::<Value>().next().unwrap().unwrap()
    };
    let Some(i) = bt.find("const body = ").map(|i| i + "const body = ".len()) else {
        return (chuoi(&lay("fetch(")), chuoi(&lay("method: ")), None); // HEAD: không thân
    };
    if bt[i..].starts_with("new FormData()") {
        return (chuoi(&lay("fetch(")), chuoi(&lay("method: ")), None); // multipart: params trong URL
    }
    let body: Value = serde_json::from_str(&bt[i..i + bt[i..].find(";\n").unwrap()]).unwrap();
    (chuoi(&lay("fetch(")), chuoi(&lay("method: ")), body.as_str().map(str::to_owned))
}

fn giai_form(s: &str) -> String {
    let b = s.as_bytes();
    let mut ra = Vec::new();
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => ra.push(b' '),
            b'%' => {
                ra.push(u8::from_str_radix(&s[i + 1..i + 3], 16).unwrap());
                i += 2;
            }
            x => ra.push(x),
        }
        i += 1;
    }
    String::from_utf8(ra).unwrap()
}

/// Tham số `params` (đã mã hoá) trong truy vấn URL hoặc body form.
pub fn params_ma_hoa(url: &str, body: Option<&str>) -> Option<String> {
    let truy_van = match body {
        Some(b) => b,
        None => url.split_once('?')?.1,
    };
    truy_van.split('&').find_map(|c| c.strip_prefix("params=")).map(giai_form)
}

/// Yêu cầu Rust gửi khớp từng yêu cầu zca-js đã ghi: số lượng, tham số giải mã, URL, method, body, biểu thức fetch.
/// Ca không gọi Zalo thì không lệnh CDP nào.
pub fn kiem_yeu_cau(ham: &str, ca: &Value, nc: &NguCanh) {
    let (_, chrome) = chay(ham, ca, nc);
    let ghi = ca["yeu_cau"].as_array().unwrap();
    if ghi.is_empty() {
        assert!(chrome.da_goi().is_empty(), "{ham}: không gọi Zalo nên không lệnh CDP nào: {:?}", chrome.da_goi());
        return;
    }
    let fetch = chrome.cac_fetch();
    assert_eq!(fetch.len(), ghi.len(), "{ham} {}: số yêu cầu", ca["dau_vao"]);
    for (bt, yc) in fetch.iter().zip(ghi) {
        let (url, method, body) = yeu_cau_tu(bt);
        let tham_so = params_ma_hoa(&url, body.as_deref()).map(|p| giai_aes(&nc.zpw_enk, &p).expect("giải mã params"));
        assert_eq!(tham_so.as_deref(), yc["tham_so_giai_ma"].as_str(), "{ham} {}: tham số giải mã", ca["dau_vao"]);
        assert_eq!((url.as_str(), method.as_str(), body.as_deref()),
                   (yc["url"].as_str().unwrap(), yc["method"].as_str().unwrap(), yc["body"].as_str()), "{ham} {}", ca["dau_vao"]);
        assert_eq!(*bt, bieu_thuc(yc), "{ham}");
    }
}

/// Kết quả Rust (số > 2^53 đổi chuỗi như ở route) bằng kết quả mong đợi, hoặc đúng lỗi Zalo zca-js ném. zca-js từ
/// chối tham số trước khi gửi (`loi_tham_so_mong_doi`) → Rust trả `ThamSo` và không lệnh CDP nào.
pub fn kiem_ket_qua(ham: &str, ca: &Value, nc: &NguCanh) {
    let (kq, chrome) = chay(ham, ca, nc);
    if ca.get("loi_tham_so_mong_doi").is_some() {
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {}: mong lỗi tham số, được {kq:?}", ca["dau_vao"]);
        assert!(chrome.da_goi().is_empty(), "{ham} {}: lỗi tham số không được gửi lệnh CDP", ca["dau_vao"]);
        return;
    }
    if let Some(loi) = ca.get("loi_mong_doi") {
        let mong_doi = LoiZalo::Zalo { ma: loi["ma"].as_i64().unwrap(), thong_bao: chuoi(&loi["thong_bao"]) };
        assert_eq!(kq, Err(LoiGoi::Zalo(mong_doi)), "{ham} {}", ca["dau_vao"]);
        return;
    }
    let mut v = kq.unwrap_or_else(|e| panic!("{ham} {}: {e:?}", ca["dau_vao"]));
    so_lon_thanh_chuoi(&mut v);
    assert_eq!(v, ca["ket_qua_mong_doi"], "{ham} {}", ca["dau_vao"]);
}

/// Hàm ghi ở trạng thái mặc định: route `autozalo_goi` trả "Đang khoá: …" kèm `khoa` và không tạo lệnh CDP nào (tham
/// số lấy từ ca đầu của fixture).
pub fn kiem_van_khoa(ds: &[&str]) {
    let t = tempfile::tempdir().unwrap();
    let h = productplanner::server::build(0, productplanner::paths::Paths::tai(t.path(), None, None),
                                          std::sync::Arc::new(HeThongGia::moi()), false).unwrap();
    h.app.autozalo.dat_cong(std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port());
    let c = ChromeGia::tab_zalo();
    h.app.autozalo.dat_cho_test(std::sync::Arc::new(c.clone()), tab(), ngu_canh());
    for ham in ds {
        let ca = &cac_ca(ham)[0];
        let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": ham, "tham_so": ca["dau_vao"]}));
        assert!(kq["error"].as_str().is_some_and(|e| e.starts_with("Đang khoá")), "{ham}: {kq}");
        assert!(kq["khoa"].is_string(), "{ham}: {kq}");
    }
    assert!(c.da_goi().is_empty(), "hàm khoá không tạo lệnh CDP nào");
}
