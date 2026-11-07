//! Bộ so khớp HTTP (spec §8.2; plan mục "Corpus so khớp"). Dựng DB gốc (clone **Python** trên
//! Master giả, hoặc chép `--du-lieu`), chạy bản Python (`py_server.py`, cổng 8761) và bản Rust
//! (`ProductPlanner server`, cổng 8762) — mỗi bên một bản sao trong thư mục tạm — gửi cùng
//! yêu cầu của corpus rồi so trả lời (mã HTTP, header, thân/JSON). Ca `ghi` chạy trên bản sao
//! mới và so thêm mọi DB + file mới trong outputs; các ca chỉ đọc dùng chung một cặp server,
//! xong thì so DB + outputs một lần để bắt route "chỉ đọc" mà lại ghi.
//!
//! `--du-lieu` chỉ được chép ra (không mở bằng SQLite, không ghi) — A1, A4.
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};

use serde_json::{Value, json};

use crate::so_db::{self, KHOA_GIO};
use crate::{so_json, so_xlsx, xlsx};

/// DB phụ bản Rust chưa nối (Python tự tạo cạnh DB chính): chưa so. Từ Task 20 bản Rust nối
/// đủ (`todo.db`, `bom.db`, `dat_hang.db`) — rỗng.
pub const DB_CHUA_NOI: &[&str] = &[];

/// Header không so: hai bản HTTP khác nhau tự thêm (`Date`, `Server`) hoặc đã so qua thân.
const HEADER_BO: &[&str] = &["date", "server", "content-length", "connection", "keep-alive", "transfer-encoding"];

/// Khoá hợp lệ của một dòng corpus — khoá lạ là gõ sai, báo lỗi thay vì lặng lẽ bỏ qua.
const KHOA_CA: &[&str] = &["ten", "route", "payload", "ghi", "truoc", "mien", "headers", "get", "ghi_chu", "cho"];

/// Tối đa số dòng khác in cho một ca.
const IN_TOI_DA: usize = 40;

// --- tham số -----------------------------------------------------------------------------

#[derive(Debug, Clone)]
pub struct TuyChon {
    /// Nhóm corpus (`corpus/<nhom>.jsonl`); rỗng = mọi nhóm.
    pub nhom: Vec<String>,
    /// Thư mục chứa `productplanner.db` (+ `-wal`, `-shm`, DB phụ) — chỉ chép ra.
    pub du_lieu: Option<PathBuf>,
    /// Master giả/thật: dựng DB gốc (khi không có `--du-lieu`) và thay `{excel}` trong corpus.
    pub excel: Option<PathBuf>,
    pub py: String,
    /// File chạy bản Rust; mặc định cạnh file chạy `parity` (qua `cargo run` thì build trước).
    pub rs: Option<PathBuf>,
    pub cong_py: u16,
    pub cong_rs: u16,
    /// Giữ thư mục làm việc (DB, outputs, log hai bên) để xem lại.
    pub giu: bool,
}

pub const CACH_DUNG: &str = "parity [--nhom <nhóm>[,…]] [--du-lieu <thư mục DB>] [--excel <master.xlsx>] \
[--py <python>] [--rs <ProductPlanner>] [--cong-py 8761] [--cong-rs 8762] [--giu]";

impl TuyChon {
    pub fn doc(args: &[String]) -> Result<TuyChon, String> {
        let mut t = TuyChon {
            nhom: Vec::new(),
            du_lieu: None,
            excel: None,
            py: if cfg!(windows) { "python" } else { "python3" }.into(),
            rs: None,
            cong_py: 8761,
            cong_rs: 8762,
            giu: false,
        };
        let mut i = 0;
        while i < args.len() {
            let a = args[i].as_str();
            if a == "--giu" {
                t.giu = true;
                i += 1;
                continue;
            }
            let v = args.get(i + 1).cloned().ok_or_else(|| format!("{a}: thiếu giá trị"))?;
            let cong = |v: &str| v.parse::<u16>().map_err(|_| format!("{a}: không phải số cổng: {v}"));
            match a {
                "--nhom" => t.nhom.extend(v.split(',').filter(|s| !s.is_empty()).map(String::from)),
                "--du-lieu" => t.du_lieu = Some(PathBuf::from(v)),
                "--excel" => t.excel = Some(PathBuf::from(v)),
                "--py" => t.py = v,
                "--rs" => t.rs = Some(PathBuf::from(v)),
                "--cong-py" => t.cong_py = cong(&v)?,
                "--cong-rs" => t.cong_rs = cong(&v)?,
                _ => return Err(format!("không hiểu tham số: {a}")),
            }
            i += 2;
        }
        if t.cong_py == t.cong_rs {
            return Err("--cong-py và --cong-rs phải khác nhau".into());
        }
        Ok(t)
    }
}

// --- corpus ------------------------------------------------------------------------------

#[derive(Debug, Clone, PartialEq)]
pub struct YeuCau {
    pub route: String,
    pub payload: Value,
    /// Đè header mặc định; giá trị rỗng = bỏ header đó.
    pub headers: Vec<(String, String)>,
    /// Sau yêu cầu này, chờ việc nền của mỗi bên xong rồi so trả lời cuối của `cho.route`.
    pub cho: Option<Cho>,
}

/// `"cho": {"route": "bom_status", "con_tro": "/buoc", "ket_thuc": ["xong", "loi", "huy"],
/// "mien": ["/giay"]}` — hỏi `route` (POST {}) mỗi 200 ms, tối đa 120 s, tới khi giá trị chữ ở
/// JSON Pointer `con_tro` nằm trong `ket_thuc`; rồi so trả lời cuối hai bên (bỏ `mien`).
#[derive(Debug, Clone, PartialEq)]
pub struct Cho {
    pub route: String,
    pub con_tro: String,
    pub ket_thuc: Vec<String>,
    pub mien: Vec<String>,
}

fn ds_chu(v: Option<&Value>, ten: &str, dong: usize) -> Result<Vec<String>, String> {
    v.and_then(Value::as_array).into_iter().flatten()
        .map(|x| x.as_str().map(String::from).ok_or_else(|| format!("dòng {dong}: \"{ten}\" phải là chuỗi")))
        .collect()
}

fn doc_cho(v: Option<&Value>, dong: usize) -> Result<Option<Cho>, String> {
    let Some(v) = v else { return Ok(None) };
    let m = v.as_object().ok_or_else(|| format!("dòng {dong}: \"cho\" phải là object"))?;
    if let Some(k) = m.keys().find(|k| !["route", "con_tro", "ket_thuc", "mien"].contains(&k.as_str())) {
        return Err(format!("dòng {dong}: \"cho\" có khoá lạ {k:?}"));
    }
    let chu = |k: &str| m.get(k).and_then(Value::as_str).map(String::from).ok_or_else(|| format!("dòng {dong}: \"cho\" thiếu {k}"));
    let ket_thuc = ds_chu(m.get("ket_thuc"), "ket_thuc", dong)?;
    if ket_thuc.is_empty() {
        return Err(format!("dòng {dong}: \"cho\" cần ket_thuc"));
    }
    Ok(Some(Cho { route: chu("route")?, con_tro: chu("con_tro")?, ket_thuc, mien: ds_chu(m.get("mien"), "mien", dong)? }))
}

#[derive(Debug, Clone, PartialEq)]
pub enum Loai {
    /// POST /api/<route>.
    Api(YeuCau),
    /// GET <đường dẫn> — file tĩnh / SPA.
    Tinh { get: String, headers: Vec<(String, String)> },
}

#[derive(Debug, Clone, PartialEq)]
pub struct Ca {
    pub ten: String,
    pub loai: Loai,
    pub ghi: bool,
    pub truoc: Vec<YeuCau>,
    pub mien: Vec<String>,
}

fn doc_headers(v: Option<&Value>, dong: usize) -> Result<Vec<(String, String)>, String> {
    match v {
        None => Ok(Vec::new()),
        Some(Value::Object(m)) => m.iter().map(|(k, x)| match x {
            Value::String(s) => Ok((k.clone(), s.clone())),
            _ => Err(format!("dòng {dong}: header {k} phải là chuỗi")),
        }).collect(),
        Some(_) => Err(format!("dòng {dong}: headers phải là object")),
    }
}

/// Đọc một file corpus (JSONL; dòng trống bỏ qua).
pub fn doc_corpus(chu: &str) -> Result<Vec<Ca>, String> {
    let mut ra = Vec::new();
    for (i, dong) in chu.lines().enumerate() {
        let so = i + 1;
        if dong.trim().is_empty() {
            continue;
        }
        let v: Value = serde_json::from_str(dong).map_err(|e| format!("dòng {so}: {e}"))?;
        let m = v.as_object().ok_or_else(|| format!("dòng {so}: không phải object"))?;
        if let Some(k) = m.keys().find(|k| !KHOA_CA.contains(&k.as_str())) {
            return Err(format!("dòng {so}: khoá lạ {k:?}"));
        }
        let ten = m.get("ten").and_then(Value::as_str).ok_or_else(|| format!("dòng {so}: thiếu \"ten\""))?.to_string();
        let headers = doc_headers(m.get("headers"), so)?;
        let loai = match (m.get("route"), m.get("get")) {
            (Some(Value::String(r)), None) => Loai::Api(YeuCau {
                route: r.clone(),
                payload: m.get("payload").cloned().unwrap_or_else(|| json!({})),
                headers,
                cho: doc_cho(m.get("cho"), so)?,
            }),
            (None, Some(Value::String(g))) if m.get("payload").is_none() && m.get("cho").is_none() => {
                Loai::Tinh { get: g.clone(), headers }
            }
            _ => return Err(format!("dòng {so} ({ten}): cần đúng một trong \"route\" / \"get\" (ca tĩnh không có payload)")),
        };
        let ghi = match m.get("ghi") {
            None => false,
            Some(Value::Bool(b)) => *b,
            Some(_) => return Err(format!("dòng {so}: \"ghi\" phải là true/false")),
        };
        let mut truoc = Vec::new();
        for t in m.get("truoc").and_then(Value::as_array).into_iter().flatten() {
            let tm = t.as_object().ok_or_else(|| format!("dòng {so}: phần tử \"truoc\" phải là object"))?;
            let route = tm.get("route").and_then(Value::as_str)
                .ok_or_else(|| format!("dòng {so}: \"truoc\" thiếu route"))?.to_string();
            if let Some(k) = tm.keys().find(|k| !["route", "payload", "headers", "cho"].contains(&k.as_str())) {
                return Err(format!("dòng {so}: \"truoc\" có khoá lạ {k:?}"));
            }
            truoc.push(YeuCau {
                route,
                payload: tm.get("payload").cloned().unwrap_or_else(|| json!({})),
                headers: doc_headers(tm.get("headers"), so)?,
                cho: doc_cho(tm.get("cho"), so)?,
            });
        }
        if !truoc.is_empty() && !ghi {
            return Err(format!("dòng {so} ({ten}): \"truoc\" chỉ dùng cho ca ghi (bản sao riêng)"));
        }
        let mien = m.get("mien").and_then(Value::as_array).into_iter().flatten()
            .map(|x| x.as_str().map(String::from).ok_or_else(|| format!("dòng {so}: \"mien\" phải là chuỗi")))
            .collect::<Result<Vec<_>, _>>()?;
        ra.push(Ca { ten, loai, ghi, truoc, mien });
    }
    Ok(ra)
}

// --- HTTP --------------------------------------------------------------------------------

#[derive(Debug, Clone)]
pub struct TraLoi {
    pub ma: u16,
    pub header: Vec<(String, String)>,
    pub than: Vec<u8>,
}

/// Một request HTTP/1.1 thô (`Connection: close`) — gửi đúng header đã chọn, không chuẩn hoá
/// đường dẫn (cần cho ca `/../app/db.py`).
pub fn goi(cong: u16, method: &str, path: &str, header: &[(String, String)], than: &[u8]) -> Result<TraLoi, String> {
    let addr = SocketAddr::from(([127, 0, 0, 1], cong));
    let mut s = TcpStream::connect(addr).map_err(|e| format!("kết nối {addr}: {e}"))?;
    s.set_read_timeout(Some(Duration::from_secs(600))).map_err(|e| e.to_string())?;
    let mut req = format!("{method} {path} HTTP/1.1\r\n");
    for (k, v) in header {
        req += &format!("{k}: {v}\r\n");
    }
    if method == "POST" {
        req += &format!("Content-Length: {}\r\n", than.len());
    }
    req += "Connection: close\r\n\r\n";
    s.write_all(req.as_bytes()).and_then(|_| s.write_all(than)).map_err(|e| format!("gửi tới {addr}: {e}"))?;
    let mut buf = Vec::new();
    if let Err(e) = s.read_to_end(&mut buf)
        && buf.is_empty()
    {
        return Err(format!("đọc từ {addr}: {e}"));
    }
    let cat = buf.windows(4).position(|w| w == b"\r\n\r\n")
        .ok_or_else(|| format!("trả lời thiếu dòng trống sau header: {:?}", String::from_utf8_lossy(&buf)))?;
    let dau = String::from_utf8_lossy(&buf[..cat]).into_owned();
    let mut dong = dau.split("\r\n");
    let dau_dong = dong.next().unwrap_or_default();
    let ma: u16 = dau_dong.split(' ').nth(1).and_then(|x| x.parse().ok())
        .ok_or_else(|| format!("dòng trạng thái lạ: {dau_dong:?}"))?;
    let header: Vec<(String, String)> = dong.filter_map(|l| l.split_once(':'))
        .map(|(k, v)| (k.trim().to_string(), v.trim().to_string())).collect();
    let mut than = buf[cat + 4..].to_vec();
    if let Some(n) = header.iter().find(|(k, _)| k.eq_ignore_ascii_case("content-length")).and_then(|(_, v)| v.parse::<usize>().ok()) {
        than.truncate(n);
    }
    Ok(TraLoi { ma, header, than })
}

/// Header mặc định rồi đè bằng `de` (so tên không phân biệt hoa thường; rỗng = bỏ).
pub fn tron_header(mac_dinh: Vec<(String, String)>, de: &[(String, String)]) -> Vec<(String, String)> {
    let mut h = mac_dinh;
    for (k, v) in de {
        h.retain(|(x, _)| !x.eq_ignore_ascii_case(k));
        if !v.is_empty() {
            h.push((k.clone(), v.clone()));
        }
    }
    h
}

// --- so ----------------------------------------------------------------------------------

/// Một bên đang chạy: cổng + cách đưa chữ riêng của bên (thư mục, cổng) về chung.
pub struct Ben {
    pub cong: u16,
    pub thay: Vec<(String, String)>,
}

pub fn thay_chu(s: &str, thay: &[(String, String)]) -> String {
    let mut s = s.to_string();
    for (a, b) in thay {
        if !a.is_empty() && s.contains(a.as_str()) {
            s = s.replace(a.as_str(), b);
        }
    }
    s
}

/// Chuẩn hoá JSON trả lời trước khi so: chữ riêng của bên → chung; giá trị chữ của khoá giờ →
/// `<giờ>` (vẫn so có/không và null).
pub fn chuan_json(v: Value, thay: &[(String, String)]) -> Value {
    match v {
        Value::String(s) => Value::String(thay_chu(&s, thay)),
        Value::Array(a) => Value::Array(a.into_iter().map(|x| chuan_json(x, thay)).collect()),
        Value::Object(m) => Value::Object(m.into_iter().map(|(k, x)| {
            let x = if KHOA_GIO.contains(&k.as_str()) && x.is_string() { Value::String("<giờ>".into()) } else { chuan_json(x, thay) };
            (k, x)
        }).collect()),
        x => x,
    }
}

fn header_chuan(h: &[(String, String)], thay: &[(String, String)]) -> BTreeMap<String, String> {
    let mut m: BTreeMap<String, String> = BTreeMap::new();
    for (k, v) in h {
        let k = k.to_ascii_lowercase();
        if HEADER_BO.contains(&k.as_str()) {
            continue;
        }
        let v = thay_chu(v, thay);
        m.entry(k).and_modify(|x| {
            x.push_str(", ");
            x.push_str(&v);
        }).or_insert(v);
    }
    m
}

/// Đoạn quanh chỗ khác đầu tiên của hai chuỗi.
fn cho_khac(a: &str, b: &str) -> String {
    let (ca, cb): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
    let i = ca.iter().zip(&cb).position(|(x, y)| x != y).unwrap_or(ca.len().min(cb.len()));
    let doan = |c: &[char]| -> String {
        let tu = i.saturating_sub(30);
        let den = (i + 50).min(c.len());
        format!("{:?}", c[tu.min(den)..den].iter().collect::<String>())
    };
    format!("ký tự {i} (độ dài py={} rs={}): py={} rs={}", ca.len(), cb.len(), doan(&ca), doan(&cb))
}

/// Mọi chỗ khác giữa hai trả lời (Python `a`, Rust `b`).
pub fn so_tra_loi(a: &TraLoi, b: &TraLoi, mien: &[String], ba: &Ben, bb: &Ben) -> Vec<String> {
    let mut k = Vec::new();
    if a.ma != b.ma {
        k.push(format!("mã HTTP: py={} rs={}", a.ma, b.ma));
    }
    let (ha, hb) = (header_chuan(&a.header, &ba.thay), header_chuan(&b.header, &bb.thay));
    for ten in ha.keys().chain(hb.keys()).collect::<BTreeSet<_>>() {
        if ha.get(ten) != hb.get(ten) {
            k.push(format!("header {ten}: py={:?} rs={:?}", ha.get(ten), hb.get(ten)));
        }
    }
    match (serde_json::from_slice::<Value>(&a.than), serde_json::from_slice::<Value>(&b.than)) {
        (Ok(x), Ok(y)) => {
            let (x, y) = (chuan_json(x, &ba.thay), chuan_json(y, &bb.thay));
            k.extend(so_json::so_json(&x, &y, mien).into_iter().map(|d| format!("JSON {d}")));
        }
        _ => {
            let x = thay_chu(&String::from_utf8_lossy(&a.than), &ba.thay);
            let y = thay_chu(&String::from_utf8_lossy(&b.than), &bb.thay);
            if x != y {
                k.push(format!("thân khác: {}", cho_khac(&x, &y)));
            }
        }
    }
    k
}

fn ten_file(d: &Path) -> BTreeSet<String> {
    fn di(goc: &Path, d: &Path, ra: &mut BTreeSet<String>) {
        let Ok(rd) = fs::read_dir(d) else { return };
        for e in rd.flatten() {
            let p = e.path();
            if p.is_dir() {
                di(goc, &p, ra);
            } else if let Ok(r) = p.strip_prefix(goc) {
                ra.insert(r.to_string_lossy().replace('\\', "/"));
            }
        }
    }
    let mut ra = BTreeSet::new();
    di(d, d, &mut ra);
    ra
}

fn la_chua_noi(n: &str) -> bool {
    DB_CHUA_NOI.iter().any(|d| n == *d || n.strip_prefix(d).is_some_and(|r| r.starts_with('-')))
}

/// So hai thư mục data sau khi server dừng: danh sách file (bắt `-wal` bỏ lại vì không đóng
/// DB, file sao lưu thừa/thiếu…) rồi mọi DB `*.db` (trừ `DB_CHUA_NOI`). Phải gọi trước khi
/// mở DB bằng `so_db` — mở chỉ đọc cũng tạo `-wal`/`-shm`.
pub fn so_data(a: &Path, b: &Path) -> Vec<String> {
    let mut k = Vec::new();
    let ds = |d: &Path| -> Vec<String> { ten_file(d).into_iter().filter(|n| !la_chua_noi(n)).collect() };
    let (la, lb) = (ds(a), ds(b));
    if la != lb {
        k.push(format!("file trong data: py={la:?} rs={lb:?}"));
    }
    let db = |d: &Path| -> BTreeSet<String> { ten_file(d).into_iter().filter(|n| n.ends_with(".db") && !n.contains('/')).collect() };
    let (da, dbb) = (db(a), db(b));
    for n in da.union(&dbb) {
        if la_chua_noi(n) {
            continue;
        }
        match (da.contains(n), dbb.contains(n)) {
            (true, true) => k.extend(so_db::so_db(&a.join(n), &b.join(n)).into_iter().map(|d| format!("{n}: {d}"))),
            (true, false) => k.push(format!("{n}: chỉ bên Python có")),
            _ => k.push(format!("{n}: chỉ bên Rust có")),
        }
    }
    k
}

/// So file trong hai thư mục outputs: cùng tên; `.xlsx` so bằng `so_xlsx`, file khác so từng byte.
pub fn so_out(a: &Path, b: &Path) -> Vec<String> {
    let (fa, fb) = (ten_file(a), ten_file(b));
    let mut k = Vec::new();
    for n in fa.union(&fb) {
        match (fa.contains(n), fb.contains(n)) {
            (true, true) if n.starts_with("BOM_") && n.to_ascii_lowercase().ends_with(".xlsx") => {
                let khac = match (xlsx::doc(&a.join(n)), xlsx::doc(&b.join(n))) {
                    (Ok(mut x), Ok(mut y)) => {
                        bo_gio_bom(&mut x);
                        bo_gio_bom(&mut y);
                        so_xlsx::so_sach(&x, &y)
                    }
                    (x, y) => vec![format!("không đọc được: py={:?} rs={:?}", x.err(), y.err())],
                };
                k.extend(khac.into_iter().map(|d| format!("{n}: {d}")));
            }
            (true, true) if n.to_ascii_lowercase().ends_with(".xlsx") => {
                k.extend(so_xlsx::so_xlsx(&a.join(n), &b.join(n)).into_iter().map(|d| format!("{n}: {d}")));
            }
            (true, true) => {
                if fs::read(a.join(n)).ok() != fs::read(b.join(n)).ok() {
                    k.push(format!("{n}: nội dung khác"));
                }
            }
            (true, false) => k.push(format!("{n}: chỉ bên Python có")),
            _ => k.push(format!("{n}: chỉ bên Rust có")),
        }
    }
    k
}

/// File kết quả BOM: ô "Thời điểm" (dd/mm/YYYY HH:MM) và "Thời gian chạy" (N giây) ở sheet
/// "Tóm tắt" phụ thuộc giờ chạy — hai bản chạy lệch nhau vài trăm ms, nên chỉ so khuôn (chữ số → 0).
pub fn bo_gio_bom(s: &mut xlsx::Sach) {
    for t in s.trang.iter_mut().filter(|t| t.ten == "Tóm tắt") {
        let hang: Vec<u32> = t.o.iter()
            .filter(|((_, c), o)| *c == 1 && matches!(&o.gia_tri, xlsx::GiaTri::Chu(x) if x == "Thời điểm" || x == "Thời gian chạy"))
            .map(|((r, _), _)| *r).collect();
        for r in hang {
            if let Some(o) = t.o.get_mut(&(r, 2))
                && let xlsx::GiaTri::Chu(x) = &o.gia_tri
            {
                o.gia_tri = xlsx::GiaTri::Chu(x.chars().map(|c| if c.is_ascii_digit() { '0' } else { c }).collect());
            }
        }
    }
}

// --- server ------------------------------------------------------------------------------

struct MayChu {
    ten: &'static str,
    con: Child,
    cong: u16,
    log: PathBuf,
}

fn duoi_log(p: &Path) -> String {
    let chu = fs::read_to_string(p).unwrap_or_default();
    let dong: Vec<&str> = chu.lines().collect();
    dong[dong.len().saturating_sub(30)..].join("\n")
}

fn kiem_cong_trong(cong: u16) -> Result<(), String> {
    TcpListener::bind(("127.0.0.1", cong)).map(drop)
        .map_err(|e| format!("cổng {cong} đang bận ({e}) — còn server so khớp cũ? Đổi bằng --cong-py/--cong-rs"))
}

impl MayChu {
    fn khoi_dong(ten: &'static str, mut lenh: Command, cong: u16, log: PathBuf) -> Result<MayChu, String> {
        kiem_cong_trong(cong)?;
        let f = fs::File::create(&log).map_err(|e| format!("{}: {e}", log.display()))?;
        let f2 = f.try_clone().map_err(|e| e.to_string())?;
        let con = lenh.stdin(Stdio::null()).stdout(f).stderr(f2).spawn()
            .map_err(|e| format!("không chạy được bản {ten} ({lenh:?}): {e}"))?;
        let mut m = MayChu { ten, con, cong, log };
        let het = Instant::now() + Duration::from_secs(60);
        let addr = SocketAddr::from(([127, 0, 0, 1], cong));
        loop {
            if let Ok(Some(st)) = m.con.try_wait() {
                return Err(format!("bản {} thoát sớm ({st}); log {}:\n{}", m.ten, m.log.display(), duoi_log(&m.log)));
            }
            if TcpStream::connect_timeout(&addr, Duration::from_millis(200)).is_ok() {
                return Ok(m);
            }
            if Instant::now() > het {
                m.dung();
                return Err(format!("bản {} không mở cổng {} sau 60 s; log:\n{}", m.ten, m.cong, duoi_log(&m.log)));
            }
            std::thread::sleep(Duration::from_millis(100));
        }
    }

    /// Dừng êm (SIGINT: Python đóng DB trong `finally`, Rust qua Ctrl+C) rồi mới giết.
    fn dung(&mut self) {
        if let Ok(Some(_)) = self.con.try_wait() {
            return;
        }
        #[cfg(unix)]
        {
            let _ = Command::new("kill").arg("-INT").arg(self.con.id().to_string())
                .stdout(Stdio::null()).stderr(Stdio::null()).status();
            let het = Instant::now() + Duration::from_secs(15);
            while Instant::now() < het {
                if let Ok(Some(_)) = self.con.try_wait() {
                    return;
                }
                std::thread::sleep(Duration::from_millis(50));
            }
            eprintln!("bản {} (cổng {}) không dừng sau SIGINT — giết", self.ten, self.cong);
        }
        let _ = self.con.kill();
        let _ = self.con.wait();
    }
}

impl Drop for MayChu {
    fn drop(&mut self) {
        self.dung();
    }
}

/// Thư mục một bên: `<tam>/<ten>/{data,out}` dựng mới từ DB gốc.
struct ThuMucBen {
    goc: PathBuf,
    data: PathBuf,
    out: PathBuf,
}

/// Chép `*.db`, `*.db-wal`, `*.db-shm` (chỉ đọc nguồn).
fn chep_db(tu: &Path, den: &Path) -> Result<usize, String> {
    let mut n = 0;
    let rd = fs::read_dir(tu).map_err(|e| format!("{}: {e}", tu.display()))?;
    for e in rd.flatten() {
        let ten = e.file_name().to_string_lossy().into_owned();
        if e.path().is_file() && (ten.ends_with(".db") || ten.ends_with(".db-wal") || ten.ends_with(".db-shm")) {
            fs::copy(e.path(), den.join(&ten)).map_err(|x| format!("chép {ten}: {x}"))?;
            n += 1;
        }
    }
    Ok(n)
}

fn chuan_bi_ben(tam: &Path, ten: &str, goc_db: &Path) -> Result<ThuMucBen, String> {
    let goc = tam.join(ten);
    if goc.exists() {
        // Chỉ thư mục con do chính lần chạy này tạo trong thư mục tạm của nó.
        fs::remove_dir_all(&goc).map_err(|e| format!("{}: {e}", goc.display()))?;
    }
    let (data, out) = (goc.join("data"), goc.join("out"));
    for d in [&data, &out] {
        fs::create_dir_all(d).map_err(|e| format!("{}: {e}", d.display()))?;
    }
    chep_db(goc_db, &data)?;
    Ok(ThuMucBen { goc, data, out })
}

struct Moi<'a> {
    co_tailscale: bool,
    t: &'a TuyChon,
    repo: &'a Path,
    rs_exe: &'a Path,
    tam: &'a Path,
    goc_db: &'a Path,
    bien: &'a Bien,
}

/// Một cặp server đang chạy trên hai bản sao mới.
struct Cap {
    py: MayChu,
    rs: MayChu,
    ben_py: Ben,
    ben_rs: Ben,
    dir_py: ThuMucBen,
    dir_rs: ThuMucBen,
}

impl Cap {
    fn khoi_dong(m: &Moi, nhan: &str) -> Result<Cap, String> {
        let dir_py = chuan_bi_ben(m.tam, "py", m.goc_db)?;
        let dir_rs = chuan_bi_ben(m.tam, "rs", m.goc_db)?;
        let log = m.tam.join("log");
        fs::create_dir_all(&log).map_err(|e| e.to_string())?;
        let nhan: String = nhan.chars().map(|c| if c.is_alphanumeric() { c } else { '_' }).collect();
        // Claude giả tất định cho khung BOM (rust/parity/gia/claude_gia.py) — cả hai bên.
        let claude = serde_json::to_string(&json!([&m.t.py, m.repo.join("rust/parity/gia/claude_gia.py").to_string_lossy()]))
            .map_err(|e| e.to_string())?;
        let mut lp = Command::new(&m.t.py);
        lp.arg(m.repo.join("rust/parity/py_server.py")).arg(m.t.cong_py.to_string())
            .arg(&dir_py.data).arg(&dir_py.out).current_dir(m.repo).env("PYTHONIOENCODING", "utf-8").env("PP_CLAUDE", &claude);
        let py = MayChu::khoi_dong("Python", lp, m.t.cong_py, log.join(format!("{nhan}-py.log")))?;
        let mut lr = Command::new(m.rs_exe);
        lr.arg("--data").arg(&dir_rs.data).arg("--out").arg(&dir_rs.out)
            .arg("--port").arg(m.t.cong_rs.to_string()).arg("server").current_dir(m.repo).env("PP_CLAUDE", &claude);
        let rs = MayChu::khoi_dong("Rust", lr, m.t.cong_rs, log.join(format!("{nhan}-rs.log")))?;
        let ben = |d: &ThuMucBen, cong: u16| {
            let mut thay = Vec::new();
            for p in [Some(d.goc.clone()), d.goc.canonicalize().ok()].into_iter().flatten() {
                thay.push((p.to_string_lossy().into_owned(), "{BEN}".to_string()));
                // Chuỗi JSON đã thoát `\` (đường dẫn Windows trong thân chưa parse).
                thay.push((p.to_string_lossy().replace('\\', "\\\\"), "{BEN}".to_string()));
            }
            thay.push((format!("127.0.0.1:{cong}"), "127.0.0.1:{CONG}".to_string()));
            Ben { cong, thay }
        };
        Ok(Cap { ben_py: ben(&dir_py, m.t.cong_py), ben_rs: ben(&dir_rs, m.t.cong_rs), py, rs, dir_py, dir_rs })
    }

    /// Dừng cả hai rồi so data + outputs; kèm nhãn số DB / file outputs bên Python đã so.
    fn dung_va_so(mut self) -> (Vec<String>, String) {
        self.py.dung();
        self.rs.dung();
        let mut k: Vec<String> = so_data(&self.dir_py.data, &self.dir_rs.data).into_iter().map(|d| format!("data {d}")).collect();
        k.extend(so_out(&self.dir_py.out, &self.dir_rs.out).into_iter().map(|d| format!("outputs {d}")));
        let so_db = ten_file(&self.dir_py.data).iter().filter(|n| n.ends_with(".db") && !la_chua_noi(n)).count();
        (k, format!("{so_db} DB, {} file outputs", ten_file(&self.dir_py.out).len()))
    }
}

// --- biến trong corpus -----------------------------------------------------------------

/// `{excel}` (đường dẫn tuyệt đối của `--excel`), `{asset}` (một file thật trong web/assets),
/// `{cong}` (cổng của bên đang gọi), `{ngay}` / `{ngay+N}` / `{ngay-N}` (hôm nay theo giờ
/// máy ± N ngày, YYYY-MM-DD — hai bản cùng chạy trên máy này).
struct Bien {
    excel: Option<String>,
    asset: Option<String>,
    hom_nay: chrono::NaiveDate,
}

/// Thay mọi `{ngay}`, `{ngay+N}`, `{ngay-N}` trong `s`.
fn thay_ngay(s: &str, hom_nay: chrono::NaiveDate) -> String {
    let mut ra = String::new();
    let mut con = s;
    while let Some(i) = con.find("{ngay") {
        ra.push_str(&con[..i]);
        let sau = &con[i + 5..];
        let Some(j) = sau.find('}') else {
            ra.push_str(&con[i..]);
            return ra;
        };
        let lech = &sau[..j];
        let n: Option<i64> = if lech.is_empty() { Some(0) } else { lech.strip_prefix('+').unwrap_or(lech).parse().ok() };
        match n {
            Some(n) => ra.push_str(&(hom_nay + chrono::Duration::days(n)).format("%Y-%m-%d").to_string()),
            None => ra.push_str(&con[i..i + 5 + j + 1]),
        }
        con = &sau[j + 1..];
    }
    ra.push_str(con);
    ra
}

impl Bien {
    fn thieu(&self, ca: &Ca) -> Option<&'static str> {
        let s = format!("{ca:?}");
        if s.contains("{excel}") && self.excel.is_none() {
            return Some("cần --excel");
        }
        if s.contains("{asset}") && self.asset.is_none() {
            return Some("web/assets trống");
        }
        None
    }

    fn chu(&self, s: &str, cong: u16) -> String {
        let mut s = s.replace("{cong}", &cong.to_string());
        if let Some(x) = &self.excel {
            s = s.replace("{excel}", x);
        }
        if let Some(x) = &self.asset {
            s = s.replace("{asset}", x);
        }
        thay_ngay(&s, self.hom_nay)
    }

    fn json(&self, v: &Value, cong: u16) -> Value {
        match v {
            Value::String(s) => Value::String(self.chu(s, cong)),
            Value::Array(a) => Value::Array(a.iter().map(|x| self.json(x, cong)).collect()),
            Value::Object(m) => Value::Object(m.iter().map(|(k, x)| (k.clone(), self.json(x, cong))).collect()),
            x => x.clone(),
        }
    }

    fn headers(&self, h: &[(String, String)], cong: u16) -> Vec<(String, String)> {
        h.iter().map(|(k, v)| (k.clone(), self.chu(v, cong))).collect()
    }
}

fn mac_dinh_post(cong: u16) -> Vec<(String, String)> {
    vec![("Host".into(), format!("127.0.0.1:{cong}")), ("Origin".into(), format!("http://127.0.0.1:{cong}")),
         ("Content-Type".into(), "application/json".into())]
}

fn gui_api(y: &YeuCau, cong: u16, bien: &Bien) -> Result<TraLoi, String> {
    let than = serde_json::to_vec(&bien.json(&y.payload, cong)).map_err(|e| e.to_string())?;
    let h = tron_header(mac_dinh_post(cong), &bien.headers(&y.headers, cong));
    goi(cong, "POST", &format!("/api/{}", y.route), &h, &than)
}

fn gui_get(get: &str, headers: &[(String, String)], cong: u16, bien: &Bien) -> Result<TraLoi, String> {
    let h = tron_header(vec![("Host".into(), format!("127.0.0.1:{cong}"))], &bien.headers(headers, cong));
    goi(cong, "GET", &bien.chu(get, cong), &h, b"")
}

/// So trả lời hai bên; kèm mã HTTP bên Python (in ra cạnh OK để thấy ca đi đúng đường —
/// cả hai cùng 403 vì header sai cũng "khớp"). Không gọi được bên nào cũng là khác.
fn so_cap(a: Result<TraLoi, String>, b: Result<TraLoi, String>, mien: &[String], cap: &Cap) -> (Vec<String>, Option<u16>) {
    match (a, b) {
        (Ok(x), Ok(y)) => (so_tra_loi(&x, &y, mien, &cap.ben_py, &cap.ben_rs), Some(x.ma)),
        (Err(e), Ok(_)) => (vec![format!("gọi bản Python lỗi: {e}")], None),
        (Ok(x), Err(e)) => (vec![format!("gọi bản Rust lỗi: {e}")], Some(x.ma)),
        (Err(e), Err(f)) => (vec![format!("gọi cả hai lỗi: py={e} rs={f}")], None),
    }
}

/// Hỏi `c.route` tới khi giá trị ở `c.con_tro` nằm trong `c.ket_thuc` (≤ 120 s); trả lời cuối.
fn cho_xong(c: &Cho, cong: u16, bien: &Bien) -> Result<TraLoi, String> {
    let het = Instant::now() + Duration::from_secs(120);
    let y = YeuCau { route: c.route.clone(), payload: json!({}), headers: Vec::new(), cho: None };
    loop {
        let r = gui_api(&y, cong, bien)?;
        let v: Value = serde_json::from_slice(&r.than).unwrap_or(Value::Null);
        let x = v.pointer(&c.con_tro).and_then(Value::as_str).unwrap_or_default().to_string();
        if c.ket_thuc.contains(&x) {
            return Ok(r);
        }
        if Instant::now() > het {
            return Err(format!("chờ {} {} quá 120 s (đang {x:?})", c.route, c.con_tro));
        }
        std::thread::sleep(Duration::from_millis(200));
    }
}

/// `cho` của một yêu cầu: chờ cả hai bên rồi so trả lời cuối.
fn so_cho(y: &YeuCau, cap: &Cap, bien: &Bien) -> Vec<String> {
    let Some(c) = &y.cho else { return Vec::new() };
    let (d, _) = so_cap(cho_xong(c, cap.ben_py.cong, bien), cho_xong(c, cap.ben_rs.cong, bien), &c.mien, cap);
    d.into_iter().map(|x| format!("chờ {} sau {}: {x}", c.route, y.route)).collect()
}

/// Chạy `truoc` rồi ca chính; trả (chỗ khác, mã HTTP bên Python của từng yêu cầu).
fn chay_ca(ca: &Ca, cap: &Cap, bien: &Bien) -> (Vec<String>, Vec<Option<u16>>) {
    let (cp, cr) = (cap.ben_py.cong, cap.ben_rs.cong);
    let (mut k, mut ma) = (Vec::new(), Vec::new());
    for (i, y) in ca.truoc.iter().enumerate() {
        let (d, m) = so_cap(gui_api(y, cp, bien), gui_api(y, cr, bien), &[], cap);
        k.extend(d.into_iter().map(|x| format!("trước[{i}] {}: {x}", y.route)));
        k.extend(so_cho(y, cap, bien).into_iter().map(|x| format!("trước[{i}] {x}")));
        ma.push(m);
    }
    let (d, m) = match &ca.loai {
        Loai::Api(y) => {
            let (mut d, m) = so_cap(gui_api(y, cp, bien), gui_api(y, cr, bien), &ca.mien, cap);
            d.extend(so_cho(y, cap, bien));
            (d, m)
        }
        Loai::Tinh { get, headers } => so_cap(gui_get(get, headers, cp, bien), gui_get(get, headers, cr, bien), &ca.mien, cap),
    };
    k.extend(d);
    ma.push(m);
    (k, ma)
}

fn nhan_ma(ma: &[Option<u16>]) -> String {
    let m: Vec<String> = ma.iter().map(|x| x.map_or("?".to_string(), |v| v.to_string())).collect();
    format!("[{}]", m.join("→"))
}

// --- chạy --------------------------------------------------------------------------------

#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct KetQua {
    pub so_ca: usize,
    pub so_khac: usize,
    pub so_bo: usize,
}

impl KetQua {
    fn ghi(&mut self, nhom: &str, ten: &str, khac: &[String], nhan: &str) {
        self.so_ca += 1;
        if khac.is_empty() {
            println!("OK   {nhom}/{ten} {nhan}");
            return;
        }
        self.so_khac += 1;
        println!("KHÁC {nhom}/{ten} {nhan}");
        for d in khac.iter().take(IN_TOI_DA) {
            println!("       {d}");
        }
        if khac.len() > IN_TOI_DA {
            println!("       … và {} chỗ khác nữa", khac.len() - IN_TOI_DA);
        }
    }

    fn bo(&mut self, nhom: &str, ten: &str, ly_do: &str) {
        self.so_bo += 1;
        println!("BỎ   {nhom}/{ten} ({ly_do})");
    }

    pub fn dong_tong(&self) -> String {
        let bo = if self.so_bo > 0 { format!(", {} bỏ qua", self.so_bo) } else { String::new() };
        format!("Tổng: {} ca, {} khác{bo}", self.so_ca, self.so_khac)
    }
}

/// Route đổi trạng thái máy thật (bật/tắt Tailscale): chỉ chạy trên máy KHÔNG có lệnh
/// `tailscale` (container, máy ảo) — có thì bỏ ca, không đụng Tailscale của người dùng.
const ROUTE_DOI_MAY: &[&str] = &["tailscale_on", "tailscale_off"];

/// Có file chạy `ten` trong PATH (Windows: thêm đuôi PATHEXT)?
fn co_lenh(ten: &str) -> bool {
    let duoi: Vec<String> = if cfg!(windows) {
        std::env::var("PATHEXT").unwrap_or_else(|_| ".EXE;.CMD;.BAT".into()).split(';').map(str::to_lowercase).collect()
    } else {
        vec![String::new()]
    };
    std::env::var_os("PATH").is_some_and(|p| std::env::split_paths(&p)
        .any(|d| duoi.iter().any(|x| d.join(format!("{ten}{x}")).is_file())))
}

fn doi_may(ca: &Ca) -> bool {
    let r = |y: &YeuCau| ROUTE_DOI_MAY.contains(&y.route.as_str());
    matches!(&ca.loai, Loai::Api(y) if r(y)) || ca.truoc.iter().any(r)
}

fn ly_do_bo(m: &Moi, ca: &Ca) -> Option<&'static str> {
    if doi_may(ca) && m.co_tailscale {
        return Some("máy có lệnh tailscale — ca này sẽ bật/tắt Tailscale thật");
    }
    if cfg!(windows) && matches!(&ca.loai, Loai::Api(y) if y.route == "bom_claude_login" && y.headers.is_empty()) {
        return Some("Windows — ca này mở cửa sổ đăng nhập Claude thật");
    }
    m.bien.thieu(ca)
}

fn chay_nhom(m: &Moi, nhom: &str, ds: &[Ca], kq: &mut KetQua) -> Result<(), String> {
    let doc: Vec<&Ca> = ds.iter().filter(|c| !c.ghi).collect();
    if !doc.is_empty() {
        let cap = Cap::khoi_dong(m, &format!("{nhom}-chi-doc"))?;
        for ca in doc {
            match ly_do_bo(m, ca) {
                Some(ly_do) => kq.bo(nhom, &ca.ten, ly_do),
                None => {
                    let (khac, ma) = chay_ca(ca, &cap, m.bien);
                    kq.ghi(nhom, &ca.ten, &khac, &nhan_ma(&ma));
                }
            }
        }
        let (khac, nhan) = cap.dung_va_so();
        kq.ghi(nhom, "(data + outputs sau các ca chỉ đọc)", &khac, &format!("[{nhan}]"));
    }
    for (i, ca) in ds.iter().filter(|c| c.ghi).enumerate() {
        if let Some(ly_do) = ly_do_bo(m, ca) {
            kq.bo(nhom, &ca.ten, ly_do);
            continue;
        }
        let cap = Cap::khoi_dong(m, &format!("{nhom}-ghi-{}", i + 1))?;
        let (mut khac, ma) = chay_ca(ca, &cap, m.bien);
        let (k2, nhan) = cap.dung_va_so();
        khac.extend(k2);
        kq.ghi(nhom, &ca.ten, &khac, &format!("{} [{nhan}]", nhan_ma(&ma)));
    }
    Ok(())
}

/// Gốc repo: thư mục có `app/server.py` và `rust/parity/py_server.py`, tìm từ file chạy rồi
/// từ thư mục hiện tại đi lên.
fn tim_repo() -> Result<PathBuf, String> {
    let tu: Vec<PathBuf> = [std::env::current_exe().ok().and_then(|p| p.parent().map(Path::to_path_buf)),
                            std::env::current_dir().ok()].into_iter().flatten().collect();
    for t in &tu {
        let mut d = Some(t.as_path());
        while let Some(x) = d {
            if x.join("app/server.py").is_file() && x.join("rust/parity/py_server.py").is_file() {
                return Ok(x.to_path_buf());
            }
            d = x.parent();
        }
    }
    Err("không thấy gốc repo (thư mục có app/server.py và rust/parity/py_server.py) — chạy từ trong repo".into())
}

/// File chạy bản Rust. Chạy qua `cargo run` (có biến `CARGO`) thì build `ProductPlanner` cùng
/// profile trước, để không so với một file chạy cũ.
fn tim_rs(t: &TuyChon) -> Result<PathBuf, String> {
    if let Some(p) = &t.rs {
        return if p.is_file() { Ok(p.clone()) } else { Err(format!("--rs: không có file {}", p.display())) };
    }
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let thu_muc = exe.parent().ok_or("file chạy không có thư mục cha")?.to_path_buf();
    let ten = if cfg!(windows) { "ProductPlanner.exe" } else { "ProductPlanner" };
    if let Some(cargo) = std::env::var_os("CARGO") {
        let ws = Path::new(env!("CARGO_MANIFEST_DIR")).join("..").join("Cargo.toml");
        let mut c = Command::new(cargo);
        c.args(["build", "-p", "productplanner", "--bin", "ProductPlanner", "--manifest-path"]).arg(&ws);
        match thu_muc.file_name().and_then(|x| x.to_str()) {
            Some("release") => {
                c.arg("--release");
            }
            Some("debug") | None => {}
            Some(p) => {
                c.args(["--profile", p]);
            }
        }
        let st = c.status().map_err(|e| format!("cargo build: {e}"))?;
        if !st.success() {
            return Err(format!("cargo build -p productplanner lỗi ({st})"));
        }
    }
    let p = thu_muc.join(ten);
    if p.is_file() {
        Ok(p)
    } else {
        Err(format!("không thấy {} — build: cargo build --release -p productplanner, hoặc chỉ --rs <file>", p.display()))
    }
}

fn tuyet_doi(p: &Path) -> PathBuf {
    if p.is_absolute() { p.to_path_buf() } else { std::env::current_dir().unwrap_or_default().join(p) }
}

/// DB gốc: chép `--du-lieu`, hoặc clone **Python** trên `--excel` (như `ProductPlanner clone`).
fn dung_goc(t: &TuyChon, repo: &Path, tam: &Path) -> Result<PathBuf, String> {
    let d = tam.join("goc");
    fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    if let Some(src) = &t.du_lieu {
        let n = chep_db(src, &d)?;
        if !d.join("productplanner.db").is_file() {
            return Err(format!("--du-lieu {}: không có productplanner.db", src.display()));
        }
        println!("DB gốc: chép {n} file từ {}", src.display());
        return Ok(d);
    }
    let x = t.excel.as_ref().ok_or("cần --excel (để dựng DB gốc bằng clone Python) hoặc --du-lieu")?;
    let ra = Command::new(&t.py).arg(repo.join("rust/parity/gen/clone_py.py")).arg(tuyet_doi(x))
        .arg(d.join("productplanner.db")).current_dir(repo).env("PYTHONIOENCODING", "utf-8").output()
        .map_err(|e| format!("không chạy được {}: {e}", t.py))?;
    if !ra.status.success() {
        return Err(format!("clone Python lỗi ({}):\n{}{}", ra.status, String::from_utf8_lossy(&ra.stdout),
                           String::from_utf8_lossy(&ra.stderr)));
    }
    let r: Value = serde_json::from_slice(&ra.stdout).unwrap_or(Value::Null);
    println!("DB gốc: clone Python {} → {} dòng đọc, trạng thái {}", x.display(), r["rows_read"], r["status"]);
    Ok(d)
}

fn tim_asset(repo: &Path) -> Option<String> {
    let mut ten: Vec<String> = fs::read_dir(repo.join("web/assets")).ok()?.flatten()
        .filter(|e| e.path().is_file()).map(|e| e.file_name().to_string_lossy().into_owned()).collect();
    ten.sort();
    let chon = ten.iter().find(|n| n.ends_with(".js")).or(ten.first())?;
    Some(format!("/assets/{chon}"))
}

/// Route trong danh mục Python chưa có ca nào ở mọi file corpus (Task 30: phải rỗng).
pub fn route_chua_co(repo: &Path) -> Result<(Vec<String>, usize), String> {
    let dm: Value = serde_json::from_str(&fs::read_to_string(repo.join("rust/parity/danh_muc_python.json"))
        .map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    let mut co = BTreeSet::new();
    let dir = repo.join("rust/parity/corpus");
    for e in fs::read_dir(&dir).map_err(|e| format!("{}: {e}", dir.display()))?.flatten() {
        if e.path().extension().is_some_and(|x| x == "jsonl") {
            let chu = fs::read_to_string(e.path()).map_err(|x| x.to_string())?;
            for ca in doc_corpus(&chu).map_err(|x| format!("{}: {x}", e.path().display()))? {
                if let Loai::Api(y) = &ca.loai {
                    co.insert(y.route.clone());
                }
                co.extend(ca.truoc.iter().map(|y| y.route.clone()));
            }
        }
    }
    // api.ROUTES + hai route vòng đời (instance, focus — server tự trả lời, desktop gọi).
    let tat_ca: Vec<String> = dm["route"].as_array().into_iter().chain(dm["vong_doi"].as_array()).flatten()
        .filter_map(Value::as_str).map(String::from).collect();
    let thieu = tat_ca.iter().filter(|r| !co.contains(*r)).cloned().collect();
    Ok((thieu, tat_ca.len()))
}

/// Lệnh mặc định của `parity`: chạy các nhóm corpus, in từng ca và dòng tổng.
pub fn chay(t: &TuyChon) -> Result<KetQua, String> {
    let repo = tim_repo()?;
    let dir = repo.join("rust/parity/corpus");
    let nhom: Vec<String> = if t.nhom.is_empty() {
        let mut v: Vec<String> = fs::read_dir(&dir).map_err(|e| format!("{}: {e}", dir.display()))?.flatten()
            .map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
            .filter_map(|p| p.file_stem().map(|s| s.to_string_lossy().into_owned())).collect();
        v.sort();
        v
    } else {
        t.nhom.clone()
    };
    let mut cac_nhom = Vec::new();
    for n in &nhom {
        let p = dir.join(format!("{n}.jsonl"));
        let chu = fs::read_to_string(&p).map_err(|e| format!("{}: {e}", p.display()))?;
        cac_nhom.push((n.clone(), doc_corpus(&chu).map_err(|e| format!("{}: {e}", p.display()))?));
    }
    let rs_exe = tim_rs(t)?;
    let tam = std::env::temp_dir().join(format!("pp-parity-{}-{}", std::process::id(),
        std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0)));
    fs::create_dir_all(&tam).map_err(|e| format!("{}: {e}", tam.display()))?;
    println!("Python: {} cổng {} · Rust: {} cổng {}", t.py, t.cong_py, rs_exe.display(), t.cong_rs);
    let kq = (|| -> Result<KetQua, String> {
        let goc_db = dung_goc(t, &repo, &tam)?;
        let bien = Bien {
            excel: t.excel.as_ref().map(|x| tuyet_doi(x).to_string_lossy().into_owned()),
            asset: tim_asset(&repo),
            hom_nay: chrono::Local::now().date_naive(),
        };
        let m = Moi { co_tailscale: co_lenh("tailscale"), t, repo: &repo, rs_exe: &rs_exe, tam: &tam, goc_db: &goc_db,
                      bien: &bien };
        let mut kq = KetQua::default();
        for (n, ds) in &cac_nhom {
            chay_nhom(&m, n, ds, &mut kq)?;
        }
        Ok(kq)
    })();
    if t.giu || kq.is_err() {
        println!("Thư mục làm việc (DB, outputs, log hai bên): {}", tam.display());
    } else {
        // Chỉ thư mục tạm do chính lần chạy này tạo.
        let _ = fs::remove_dir_all(&tam);
    }
    match route_chua_co(&repo) {
        Ok((thieu, tong)) if thieu.is_empty() => println!("Route có ca trong corpus: {tong}/{tong}"),
        Ok((thieu, tong)) => println!("Route chưa có ca trong corpus: {}/{tong}: {}", thieu.len(), thieu.join(", ")),
        Err(e) => println!("Không đếm được route: {e}"),
    }
    kq
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn doc_corpus_dung_va_bao_khoa_la() {
        let c = doc_corpus(r#"{"ten":"a","route":"meta","payload":{}}
{"ten":"b","get":"/","headers":{"Host":"x"}}

{"ten":"c","route":"set_source","payload":{"source_path":"{excel}"},"ghi":true,"truoc":[{"route":"meta"}],"mien":["/x"]}"#).unwrap();
        assert_eq!(c.len(), 3);
        assert_eq!(c[1].loai, Loai::Tinh { get: "/".into(), headers: vec![("Host".into(), "x".into())] });
        assert!(c[2].ghi && c[2].truoc[0].route == "meta" && c[2].mien == ["/x"]);
        assert!(doc_corpus(r#"{"ten":"a","route":"meta","mein":[]}"#).unwrap_err().contains("khoá lạ"));
        assert!(doc_corpus(r#"{"ten":"a","route":"meta","get":"/"}"#).is_err());
        assert!(doc_corpus(r#"{"ten":"a","route":"meta","truoc":[{"route":"meta"}]}"#).is_err());
    }

    #[test]
    fn doc_cho_truoc_va_chinh() {
        let c = doc_corpus(r#"{"ten":"a","route":"bom_cancel","ghi":true,"truoc":[{"route":"bom_start","payload":{"chu":"x"},"cho":{"route":"bom_status","con_tro":"/buoc","ket_thuc":["cham"]}}],"cho":{"route":"bom_status","con_tro":"/buoc","ket_thuc":["xong","huy"],"mien":["/giay"]}}"#).unwrap();
        let Loai::Api(y) = &c[0].loai else { panic!() };
        assert_eq!(y.cho.as_ref().unwrap().ket_thuc, ["xong", "huy"]);
        assert_eq!(y.cho.as_ref().unwrap().mien, ["/giay"]);
        assert_eq!(c[0].truoc[0].cho.as_ref().unwrap().ket_thuc, ["cham"]);
        assert!(doc_corpus(r#"{"ten":"a","route":"x","cho":{"route":"s","con_tro":"/b"}}"#).unwrap_err().contains("ket_thuc"));
        assert!(doc_corpus(r#"{"ten":"a","route":"x","cho":{"route":"s","con_tro":"/b","ket_thuc":["x"],"la":1}}"#).is_err());
        assert!(doc_corpus(r#"{"ten":"a","get":"/","cho":{"route":"s","con_tro":"/b","ket_thuc":["x"]}}"#).is_err());
        assert!(doc_corpus(r#"{"ten":"a","route":"x","ghi":true,"truoc":[{"route":"y","choo":1}]}"#).is_err());
    }

    #[test]
    fn tham_so() {
        let a: Vec<String> = ["--nhom", "p1,p2", "--excel", "m.xlsx", "--giu", "--cong-rs", "9000"].iter().map(|s| s.to_string()).collect();
        let t = TuyChon::doc(&a).unwrap();
        assert_eq!(t.nhom, ["p1", "p2"]);
        assert_eq!((t.cong_py, t.cong_rs, t.giu), (8761, 9000, true));
        assert!(TuyChon::doc(&["--nhom".to_string()]).is_err());
        assert!(TuyChon::doc(&["--la".to_string(), "x".to_string()]).is_err());
    }

    #[test]
    fn chuan_json_mien_gio_giu_null() {
        let thay = vec![("/tmp/x/py".to_string(), "{BEN}".to_string())];
        let v = chuan_json(json!({"started_at": "2026-01-01T00:00:00", "finished_at": null,
                                  "items": [{"updated_at": "x", "file": "/tmp/x/py/out/a.xlsx"}]}), &thay);
        assert_eq!(v, json!({"started_at": "<giờ>", "finished_at": null,
                             "items": [{"updated_at": "<giờ>", "file": "{BEN}/out/a.xlsx"}]}));
    }

    #[test]
    fn so_tra_loi_bat_ma_header_than() {
        let ba = Ben { cong: 1, thay: vec![] };
        let bb = Ben { cong: 2, thay: vec![] };
        let r = |ma, ct: &str, than: &str| TraLoi {
            ma,
            header: vec![("Content-Type".into(), ct.into()), ("Date".into(), "x".into())],
            than: than.as_bytes().to_vec(),
        };
        assert!(so_tra_loi(&r(200, "a", "{\"x\": 1}"), &r(200, "a", "{\"x\":1}"), &[], &ba, &bb).is_empty());
        let k = so_tra_loi(&r(200, "a", "{\"x\": 1}"), &r(400, "b", "{\"x\": 1.0}"), &[], &ba, &bb);
        assert_eq!(k.len(), 3, "{k:?}");
        assert!(so_tra_loi(&r(404, "t", "khong"), &r(404, "t", "khong"), &[], &ba, &bb).is_empty());
        assert_eq!(so_tra_loi(&r(404, "t", "khong"), &r(404, "t", "khôn"), &[], &ba, &bb).len(), 1);
    }

    #[test]
    fn bien_ngay() {
        let d = chrono::NaiveDate::from_ymd_opt(2026, 12, 30).unwrap();
        assert_eq!(thay_ngay("{ngay}|{ngay+2}|{ngay-30}|{ngay+x}|{ngay", d),
                   "2026-12-30|2027-01-01|2026-11-30|{ngay+x}|{ngay");
    }

    #[test]
    fn tron_header_de_va_bo() {
        let h = tron_header(mac_dinh_post(5), &[("content-type".into(), "text/plain".into()), ("Origin".into(), String::new())]);
        assert_eq!(h, vec![("Host".to_string(), "127.0.0.1:5".to_string()), ("content-type".into(), "text/plain".into())]);
    }
}
