//! Mã hoá giao thức Zalo Web, khớp zca-js @7d514b9 (src/utils.ts): chữ ký `getSignKey`,
//! AES-CBC IV 0 (`encodeAES`/`decodeAES`, `ParamsEncryptor`, `decryptResp`), giải sự kiện
//! (`decodeEventData`: AES-GCM + zlib/gzip) và khung WebSocket `[version][cmd u16 LE][subCmd]` + JSON.
//! Đối chiếu bằng `tests/fixtures/autozalo/vector_mahoa.json` (sinh từ zca-js thật, xem
//! `rust/cong-cu/autozalo/oracle/`). Không ghi log; lỗi chỉ nêu độ dài, không bao giờ nêu khoá.
use std::fmt;
use std::io::Read;

use aes::{Aes128, Aes192, Aes256};
use aes_gcm::aead::array::Array;
use aes_gcm::aead::consts::U16;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::AesGcm;
use base64::alphabet;
use base64::engine::general_purpose::{GeneralPurpose, GeneralPurposeConfig, STANDARD};
use base64::engine::DecodePaddingMode;
use base64::Engine;
use cbc::cipher::block_padding::Pkcs7;
use cbc::cipher::{BlockModeDecrypt, BlockModeEncrypt, KeyIvInit};
use md5::{Digest, Md5};
use serde_json::{Map, Value};

/// Số nguyên lớn nhất JS giữ chính xác (2^53 − 1).
pub const SO_NGUYEN_AN_TOAN: u64 = 9_007_199_254_740_991;

/// Khoá AES cố định zca-js dùng để tạo `zcid` (ParamsEncryptor.createZcid).
const KHOA_ZCID: &[u8; 32] = b"3FC4F0D2AB50057BCE0D90D9187A22B1";
const IV_0: [u8; 16] = [0; 16];

/// Base64 dễ dãi như `Buffer.from(…, "base64")`/CryptoJS: bỏ khoảng trắng, nhận cả bảng chữ URL,
/// có hay không có `=` đều được. Ký tự lạ khác → lỗi (zca-js sẽ ra rác).
const B64_DE_DAI: GeneralPurpose = GeneralPurpose::new(
    &alphabet::STANDARD,
    GeneralPurposeConfig::new()
        .with_decode_padding_mode(DecodePaddingMode::RequireNone)
        .with_decode_allow_trailing_bits(true),
);

fn giai_b64(s: &str) -> Option<Vec<u8>> {
    let sach: String = s
        .chars()
        .filter(|c| !c.is_ascii_whitespace())
        .map(|c| match c {
            '-' => '+',
            '_' => '/',
            c => c,
        })
        .collect();
    B64_DE_DAI.decode(sach.trim_end_matches('=')).ok()
}

/// `decodeURIComponent`: `%XX` → byte, kết quả phải là UTF-8 hợp lệ; `+` giữ nguyên.
pub(crate) fn giai_phan_tram(s: &str) -> Option<String> {
    if !s.contains('%') {
        return Some(s.to_owned());
    }
    let b = s.as_bytes();
    let mut ra = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' {
            let h = b.get(i + 1..i + 3)?;
            if !h.iter().all(u8::is_ascii_hexdigit) {
                return None;
            }
            ra.push(u8::from_str_radix(std::str::from_utf8(h).ok()?, 16).ok()?);
            i += 3;
        } else {
            ra.push(b[i]);
            i += 1;
        }
    }
    String::from_utf8(ra).ok()
}

fn hex(b: &[u8]) -> String {
    b.iter().map(|x| format!("{x:02x}")).collect()
}

pub(crate) fn md5_hex(s: impl AsRef<[u8]>) -> String {
    hex(&Md5::digest(s.as_ref()))
}

/// AES-CBC, IV 0, PKCS7; khoá 16/24/32 byte (CryptoJS chọn AES-128/192/256 theo độ dài khoá).
fn cbc_ma_hoa(khoa: &[u8], ban_ro: &[u8]) -> Option<Vec<u8>> {
    Some(match khoa.len() {
        16 => cbc::Encryptor::<Aes128>::new_from_slices(khoa, &IV_0).ok()?.encrypt_padded_vec::<Pkcs7>(ban_ro),
        24 => cbc::Encryptor::<Aes192>::new_from_slices(khoa, &IV_0).ok()?.encrypt_padded_vec::<Pkcs7>(ban_ro),
        32 => cbc::Encryptor::<Aes256>::new_from_slices(khoa, &IV_0).ok()?.encrypt_padded_vec::<Pkcs7>(ban_ro),
        _ => return None,
    })
}

fn cbc_giai(khoa: &[u8], ban_ma: &[u8]) -> Option<Vec<u8>> {
    match khoa.len() {
        16 => cbc::Decryptor::<Aes128>::new_from_slices(khoa, &IV_0).ok()?.decrypt_padded_vec::<Pkcs7>(ban_ma).ok(),
        24 => cbc::Decryptor::<Aes192>::new_from_slices(khoa, &IV_0).ok()?.decrypt_padded_vec::<Pkcs7>(ban_ma).ok(),
        32 => cbc::Decryptor::<Aes256>::new_from_slices(khoa, &IV_0).ok()?.decrypt_padded_vec::<Pkcs7>(ban_ma).ok(),
        _ => None,
    }
}

/// `Number.prototype.toString()` của JS cho số hữu hạn (chữ số ngắn nhất, mũ khi ≥ 1e21 hoặc < 1e-6).
fn so_kieu_js(x: f64) -> String {
    if x.is_nan() {
        return "NaN".into();
    }
    if x.is_infinite() {
        return if x > 0.0 { "Infinity" } else { "-Infinity" }.into();
    }
    if x == 0.0 {
        return "0".into();
    }
    if x < 0.0 {
        return format!("-{}", so_kieu_js(-x));
    }
    let e = format!("{x:e}");
    let (dinh, mu) = e.split_once('e').unwrap_or((&e, "0"));
    let so: String = dinh.chars().filter(|c| *c != '.').collect();
    let k = so.len() as i32;
    let n = mu.parse::<i32>().unwrap_or(0) + 1;
    if k <= n && n <= 21 {
        format!("{so}{}", "0".repeat((n - k) as usize))
    } else if 0 < n && n <= 21 {
        format!("{}.{}", &so[..n as usize], &so[n as usize..])
    } else if -6 < n && n <= 0 {
        format!("0.{}{so}", "0".repeat((-n) as usize))
    } else {
        let dau = if n - 1 < 0 { '-' } else { '+' };
        let (d0, con) = so.split_at(1);
        let phan = if con.is_empty() { String::new() } else { format!(".{con}") };
        format!("{d0}{phan}e{dau}{}", (n - 1).abs())
    }
}

/// Khoảng trắng mà `trim()`/`parseInt` của JS bỏ: WhiteSpace và LineTerminator (có U+FEFF, không có U+0085).
pub(crate) fn la_khoang_trang_js(c: char) -> bool {
    (c.is_whitespace() && c != '\u{85}') || c == '\u{feff}'
}

/// `parseInt(s)` của JS (không truyền cơ số): bỏ khoảng trắng đầu, một dấu `+`/`-`, tiền tố `0x`/`0X` thì cơ số 16;
/// lấy các chữ số liền nhau đầu tiên; không có chữ số nào → `None` (NaN). Kết quả là số JS: quá 2^53 thì làm tròn
/// như JS (vd. "7300000000000000011" → 7300000000000000000).
pub(crate) fn parse_int_js(s: &str) -> Option<f64> {
    let s = s.trim_start_matches(la_khoang_trang_js);
    let (am, s) = match s.as_bytes().first() {
        Some(b'-') => (true, &s[1..]),
        Some(b'+') => (false, &s[1..]),
        _ => (false, s),
    };
    let (co_so, s) = match s.get(..2) {
        Some("0x" | "0X") => (16, &s[2..]),
        _ => (10, s),
    };
    let so = &s[..s.find(|c: char| !c.is_digit(co_so)).unwrap_or(s.len())];
    if so.is_empty() {
        return None;
    }
    let x = if co_so == 10 {
        so.parse::<f64>().ok()?
    } else if so.len() <= 32 {
        u128::from_str_radix(so, 16).ok()? as f64
    } else {
        so.chars().fold(0.0, |a, c| a * 16.0 + f64::from(c.to_digit(16).unwrap_or(0)))
    };
    Some(if am { -x } else { x })
}

/// Dấu JS `undefined` trong tham số ký (JSON không có undefined): `{"$undefined": true}`.
fn la_undefined(v: &Value) -> bool {
    matches!(v, Value::Object(m) if m.len() == 1 && m.get("$undefined") == Some(&Value::Bool(true)))
}

/// `String(x)` của JS (cũng là `x.toString()` khi dựng URL): số như JS, `true`/`false`, `null`.
pub(crate) fn chuoi_kieu_js(v: &Value) -> String {
    chuoi_js(v, false)
}

/// `JSON.stringify(x)` của JS: như serde_json nhưng số thực in như JS (`1.0` → `1`); số nguyên giữ đủ chữ số; khoá
/// của đối tượng theo thứ tự thuộc tính JS (khoá là chỉ số mảng đứng trước, tăng dần; còn lại theo thứ tự thêm).
pub(crate) fn json_kieu_js(v: &Value) -> String {
    match v {
        Value::Number(n) if n.is_f64() => so_kieu_js(n.as_f64().unwrap_or(f64::NAN)),
        Value::Array(a) => format!("[{}]", a.iter().map(json_kieu_js).collect::<Vec<_>>().join(",")),
        Value::Object(m) => {
            let mut khoa: Vec<(Option<u32>, &String, &Value)> = m.iter().map(|(k, x)| (chi_so_mang_js(k), k, x)).collect();
            // sắp ổn định: chỉ số mảng (Some) trước theo giá trị, khoá chữ (None) giữ thứ tự thêm
            khoa.sort_by_key(|(so, ..)| so.map_or((1, 0), |n| (0, n)));
            let cap: Vec<String> =
                khoa.iter().map(|(_, k, x)| format!("{}:{}", Value::String((*k).clone()), json_kieu_js(x))).collect();
            format!("{{{}}}", cap.join(","))
        }
        khac => khac.to_string(),
    }
}

/// Khoá là chỉ số mảng của JS: chuỗi số chuẩn (không số 0 đứng đầu) từ 0 tới 2^32 − 2.
fn chi_so_mang_js(k: &str) -> Option<u32> {
    let chuan = !k.is_empty() && k.len() <= 10 && k.bytes().all(|b| b.is_ascii_digit()) && (k == "0" || !k.starts_with('0'));
    k.parse::<u64>().ok().filter(|&n| chuan && n <= 4_294_967_294).map(|n| n as u32)
}

/// `String(x)` của JS. Trong mảng (Array.join) null/undefined thành chuỗi rỗng.
fn chuoi_js(v: &Value, trong_mang: bool) -> String {
    match v {
        Value::Null => if trong_mang { "" } else { "null" }.into(),
        Value::Bool(b) => b.to_string(),
        Value::Number(n) => so_kieu_js(n.as_f64().unwrap_or(f64::NAN)),
        Value::String(s) => s.clone(),
        Value::Array(a) => a.iter().map(|x| chuoi_js(x, true)).collect::<Vec<_>>().join(","),
        v if la_undefined(v) => if trong_mang { "" } else { "undefined" }.into(),
        Value::Object(_) => "[object Object]".into(),
    }
}

/// `getSignKey(type, params)`: MD5("zsecure" + loai + các giá trị theo khoá xếp kiểu JS, ghép bằng `String(x)`).
/// Giá trị JS `undefined` viết là `{"$undefined": true}` (zca-js thật không ký undefined: bỏ khoá thiếu).
pub fn sign_key(loai: &str, tham_so: &Map<String, Value>) -> String {
    let mut khoa: Vec<&String> = tham_so.keys().collect();
    khoa.sort_by(|a, b| a.encode_utf16().cmp(b.encode_utf16())); // Array.sort mặc định: theo đơn vị UTF-16
    let mut s = format!("zsecure{loai}");
    for k in khoa {
        s.push_str(&chuoi_js(&tham_so[k.as_str()], false));
    }
    md5_hex(&s)
}

/// `encodeAES(secretKey, data)`: khoá base64, AES-CBC IV 0 PKCS7, ra base64.
pub fn ma_hoa_aes(khoa_b64: &str, ban_ro: &str) -> Option<String> {
    let khoa = giai_b64(khoa_b64)?;
    Some(STANDARD.encode(cbc_ma_hoa(&khoa, ban_ro.as_bytes())?))
}

/// `decodeAES(secretKey, data)`: giải phần trăm, base64, AES-CBC IV 0 PKCS7, UTF-8 chặt. Hỏng → None.
pub fn giai_aes(khoa_b64: &str, ban_ma: &str) -> Option<String> {
    let khoa = giai_b64(khoa_b64)?;
    let ma = giai_b64(&giai_phan_tram(ban_ma)?)?;
    String::from_utf8(cbc_giai(&khoa, &ma)?).ok()
}

/// `ParamsEncryptor` của zca-js. `zcid_ext` truyền vào (zca-js lấy ngẫu nhiên 6–12 ký tự hex).
/// `zcid` mã hoá imei bằng khoá cố định nên coi như bí mật: Debug che `zcid` và `khoa`.
pub struct MaHoaThamSo {
    pub zcid: String,
    pub zcid_ext: String,
    pub khoa: String,
}

impl MaHoaThamSo {
    pub fn moi(loai: i64, imei: &str, first_launch_ms: i64, zcid_ext: &str) -> Result<Self, String> {
        if loai == 0 || imei.is_empty() || first_launch_ms == 0 {
            return Err("ParamsEncryptor: thiếu loai/imei/first_launch".into());
        }
        if zcid_ext.is_empty() {
            return Err("ParamsEncryptor: zcid_ext rỗng".into());
        }
        let thong_diep = format!("{loai},{imei},{first_launch_ms}");
        let zcid = hex(&cbc_ma_hoa(KHOA_ZCID, thong_diep.as_bytes()).ok_or("ParamsEncryptor: mã hoá zcid lỗi")?)
            .to_uppercase();
        let le = |s: &str, chan: bool| -> Vec<char> {
            s.chars().enumerate().filter(|(i, _)| (i % 2 == 0) == chan).map(|(_, c)| c).collect()
        };
        let n = md5_hex(zcid_ext).to_uppercase();
        let mut le_zcid = le(&zcid, false);
        le_zcid.reverse();
        let khoa: String = le(&n, true)
            .into_iter()
            .take(8)
            .chain(le(&zcid, true).into_iter().take(12))
            .chain(le_zcid.into_iter().take(12))
            .collect();
        Ok(Self { zcid, zcid_ext: zcid_ext.to_owned(), khoa })
    }

    /// Tham số gửi kèm `getLoginInfo`: `zcid`, `zcid_ext`, `enc_ver: "v2"`.
    pub fn tham_so(&self) -> Map<String, Value> {
        let mut m = Map::new();
        m.insert("zcid".into(), Value::String(self.zcid.clone()));
        m.insert("zcid_ext".into(), Value::String(self.zcid_ext.clone()));
        m.insert("enc_ver".into(), Value::String("v2".into()));
        m
    }

    /// `ParamsEncryptor.encodeAES(khoa, ban_ro, "base64", false)`: khoá là chuỗi UTF-8. Rỗng → None.
    pub fn ma_hoa(&self, ban_ro: &str) -> Option<String> {
        if ban_ro.is_empty() {
            return None;
        }
        Some(STANDARD.encode(cbc_ma_hoa(self.khoa.as_bytes(), ban_ro.as_bytes())?))
    }
}

impl fmt::Debug for MaHoaThamSo {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("MaHoaThamSo")
            .field("zcid", &"<ẩn>")
            .field("zcid_ext", &self.zcid_ext)
            .field("khoa", &"<ẩn>")
            .finish()
    }
}

/// `decryptResp(key, data)`: khoá là chuỗi UTF-8. Giải được và là JSON → giá trị (số giữ chính xác);
/// giải được mà không phải JSON → chuỗi; không giải được → None.
pub fn giai_phan_hoi(khoa_utf8: &str, ban_ma: &str) -> Option<Value> {
    let ma = giai_b64(&giai_phan_tram(ban_ma)?)?;
    let ro = String::from_utf8(cbc_giai(khoa_utf8.as_bytes(), &ma)?).ok()?;
    Some(serde_json::from_str(&ro).unwrap_or(Value::String(ro)))
}

fn gcm_giai(khoa: &[u8], iv: &[u8], aad: &[u8], ma: &[u8]) -> Result<Vec<u8>, String> {
    let nonce = Array::<u8, U16>::slice_as_array(iv).ok_or("IV GCM phải 16 byte")?;
    let goi = Payload { msg: ma, aad };
    let kq = match khoa.len() {
        16 => AesGcm::<Aes128, U16>::new_from_slice(khoa).map_err(|_| "khoá GCM lỗi")?.decrypt(nonce, goi),
        24 => AesGcm::<Aes192, U16>::new_from_slice(khoa).map_err(|_| "khoá GCM lỗi")?.decrypt(nonce, goi),
        32 => AesGcm::<Aes256, U16>::new_from_slice(khoa).map_err(|_| "khoá GCM lỗi")?.decrypt(nonce, goi),
        n => return Err(format!("khoá GCM dài {n} byte, cần 16/24/32")),
    };
    kq.map_err(|_| "giải GCM thất bại (sai khoá hoặc gói hỏng)".to_string())
}

/// `pako.inflate`: tự nhận gzip (1f 8b) hoặc zlib.
fn giai_nen(b: &[u8]) -> Result<Vec<u8>, String> {
    let mut ra = Vec::new();
    let kq = if b.starts_with(&[0x1f, 0x8b]) {
        flate2::read::MultiGzDecoder::new(b).read_to_end(&mut ra)
    } else {
        flate2::read::ZlibDecoder::new(b).read_to_end(&mut ra)
    };
    kq.map_err(|e| format!("giải nén lỗi: {e}"))?;
    Ok(ra)
}

/// `decodeEventData(parsed, cipherKey)`: `encrypt` 0 = JSON thô; 1 = base64 + nén; 2 = phần trăm + base64
/// + AES-GCM (IV 16, AAD 16, tag 128 bit) + nén; 3 = như 2 nhưng không nén. Số giữ chính xác.
pub fn giai_su_kien(goi: &Value, khoa_gcm_b64: Option<&str>) -> Result<Value, String> {
    let du_lieu = goi["data"].as_str().ok_or("sự kiện: data không phải chuỗi")?;
    let kieu = goi["encrypt"]
        .as_u64()
        .filter(|k| *k <= 3)
        .ok_or_else(|| format!("sự kiện: encrypt {} không hợp lệ (cần 0–3)", goi["encrypt"]))?;
    if kieu == 0 {
        return serde_json::from_str(du_lieu).map_err(|e| format!("sự kiện: JSON lỗi: {e}"));
    }
    let tho = if kieu == 1 {
        du_lieu.to_owned()
    } else {
        giai_phan_tram(du_lieu).ok_or("sự kiện: mã hoá phần trăm lỗi")?
    };
    let b = giai_b64(&tho).ok_or("sự kiện: base64 lỗi")?;
    let ro = if kieu == 1 {
        b
    } else {
        let khoa = khoa_gcm_b64.ok_or("sự kiện: thiếu khoá GCM")?;
        if b.len() < 48 {
            return Err(format!("sự kiện: gói GCM {} byte, cần tối thiểu 48", b.len()));
        }
        let khoa = giai_b64(khoa).ok_or("sự kiện: khoá GCM không phải base64")?;
        gcm_giai(&khoa, &b[..16], &b[16..32], &b[32..]).map_err(|e| format!("sự kiện: {e}"))?
    };
    let ro = if kieu == 3 { ro } else { giai_nen(&ro).map_err(|e| format!("sự kiện: {e}"))? };
    let chuoi = String::from_utf8_lossy(&ro); // TextDecoder không chặt: byte hỏng → U+FFFD, bỏ BOM đầu
    let chuoi = chuoi.strip_prefix('\u{feff}').unwrap_or(&chuoi);
    if chuoi.is_empty() {
        return Err("sự kiện: dữ liệu rỗng".into());
    }
    serde_json::from_str(chuoi).map_err(|e| format!("sự kiện: JSON lỗi: {e}"))
}

/// Đầu khung WebSocket: `[version u8][cmd u16 LE][subCmd u8]`. Thiếu 4 byte → None.
pub fn tieu_de_khung(b: &[u8]) -> Option<(u8, u16, u8)> {
    match b {
        [v, c0, c1, s, ..] => Some((*v, u16::from_le_bytes([*c0, *c1]), *s)),
        _ => None,
    }
}

/// Khung gửi: đầu 4 byte rồi JSON UTF-8.
pub fn dung_khung(version: u8, cmd: u16, sub_cmd: u8, json: &str) -> Vec<u8> {
    let mut k = Vec::with_capacity(4 + json.len());
    k.push(version);
    k.extend_from_slice(&cmd.to_le_bytes());
    k.push(sub_cmd);
    k.extend_from_slice(json.as_bytes());
    k
}

/// Quy ước số AutoZalo: số nguyên có |n| > 2^53 − 1 đổi thành chuỗi (đệ quy), để JS không làm tròn.
pub fn so_lon_thanh_chuoi(v: &mut Value) {
    match v {
        Value::Number(n) => {
            let lon = match (n.as_u64(), n.as_i64()) {
                (Some(u), _) => u > SO_NGUYEN_AN_TOAN,
                (None, Some(i)) => i.unsigned_abs() > SO_NGUYEN_AN_TOAN,
                _ => false,
            };
            if lon {
                *v = Value::String(n.to_string());
            }
        }
        Value::Array(a) => a.iter_mut().for_each(so_lon_thanh_chuoi),
        Value::Object(m) => m.values_mut().for_each(so_lon_thanh_chuoi),
        _ => {}
    }
}
