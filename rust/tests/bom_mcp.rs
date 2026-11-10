//! Ứng viên + bộ công cụ tra cứu MCP chỉ-đọc cho Claude (danh mục mockup) — port
//! tests/test_bom_mcp.py (máy chủ chạy bằng chính file chạy `ProductPlanner mcp-tra`) và golden
//! một phiên của bản Python (rust/parity/gen/tao_golden_mcp.py) so từng dòng trả lời.
mod common;

use std::io::Write;
use std::path::Path;
use std::process::{Command, Stdio};

use common::bom::mo_db_danh_muc;
use productplanner::bom::khop::{self, BaiHoc, DanhMuc};
use productplanner::bom::{kho, ung_vien};
use rusqlite::Connection;
use serde_json::{Value, json};

struct Ca {
    tmp: tempfile::TempDir,
    conn: Option<Connection>,
    dm: DanhMuc,
    bh: BaiHoc,
}

fn ca() -> Ca {
    let tmp = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(tmp.path(), None);
    let dm = DanhMuc::tu_db(&conn).unwrap();
    let bh = BaiHoc::tu_ds(&kho::danh_sach(&conn, Some("da_duyet")).unwrap()).unwrap();
    Ca { tmp, conn: Some(conn), dm, bh }
}

// --- TestUngVien ------------------------------------------------------------------------------------

#[test]
fn test_ung_vien_noi_dan() {
    let c = ca();
    let ids = ung_vien::ung_vien(&khop::tach("MCCB 3P 175A 30kA", "", &c.bh).unwrap(), &c.dm, ung_vien::GIOI_HAN).unwrap();
    assert!(ids.len() >= 5 && ids.len() <= 20, "{ids:?}");
    let mut khac = ids.clone();
    khac.sort();
    khac.dedup();
    assert_eq!(khac.len(), ids.len());
    assert!(ids.iter().all(|i| { let p = c.dm.theo_id(*i).unwrap(); p.loai == "MCCB" && p.cuc == "3P" }));
}

#[test]
fn test_ung_vien_cuon_cat() {
    let c = ca();
    let ids = ung_vien::ung_vien(&khop::tach("Shunt trip", "SHT-M3", &c.bh).unwrap(), &c.dm, ung_vien::GIOI_HAN).unwrap();
    assert!(!ids.is_empty());
    assert!(ids.iter().all(|i| productplanner::py::lower(c.dm.theo_id(*i).unwrap().s_chu("Loại").unwrap_or("")).contains("shunt")));
}

#[test]
fn test_tim_ma_ka_la_toi_thieu() {
    let c = ca();
    let kq = ung_vien::tim_ma(&c.dm, &json!("MCCB"), &Value::Null, &json!({"cuc": "3P", "a": 400, "ka": 42}), false, 20).unwrap();
    assert!(!kq.is_empty());
    assert!(kq.iter().all(|x| khop::so(x["thong_so"]["Icu (400V)"].as_str()).unwrap() >= 42.0));
}

#[test]
fn test_tim_ma_tu_khoa_va_gioi_han() {
    let c = ca();
    let kq = ung_vien::tim_ma(&c.dm, &Value::Null, &json!("mb1-63 3p"), &Value::Null, false, 20).unwrap();
    assert!(!kq.is_empty());
    assert!(kq.iter().all(|x| { let m = x["model"].as_str().unwrap(); m.contains("MB1-63") && m.contains("3P") }));
    assert!(ung_vien::tim_ma(&c.dm, &Value::Null, &Value::Null, &Value::Null, false, 50).unwrap().len() <= 20);
}

#[test]
fn test_mo_ta() {
    let c = ca();
    let p = c.dm.ds.iter().find(|p| p.model == "MB1-63 1P C20").unwrap();
    let m = ung_vien::mo_ta(p);
    let mut k: Vec<&String> = m.as_object().unwrap().keys().collect();
    k.sort();
    assert_eq!(k, ["gia_list", "loai", "model", "sku_id", "ten", "thong_so", "ton_mb", "ton_mn"]);
    assert_eq!(m["gia_list"].as_f64(), Some(420.0)); // Python: 420.0 == 420
}

// --- TestMcp ----------------------------------------------------------------------------------------

/// Chạy `ProductPlanner mcp-tra` với các dòng `vao`; trả các dòng ra (mã thoát phải 0).
fn chay(tmp: &Path, vao: &[String]) -> Vec<String> {
    let mut p = Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .args(["mcp-tra", "--db", &tmp.join("p.db").to_string_lossy(), "--bom-db", &tmp.join("bom.db").to_string_lossy()])
        .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().unwrap();
    p.stdin.take().unwrap().write_all(vao.iter().map(|x| format!("{x}\n")).collect::<String>().as_bytes()).unwrap();
    let r = p.wait_with_output().unwrap();
    assert!(r.status.success(), "{}", String::from_utf8_lossy(&r.stderr));
    String::from_utf8(r.stdout).unwrap().lines().filter(|x| !x.trim().is_empty()).map(str::to_string).collect()
}

fn goi(c: &Ca, msgs: &[Value]) -> Vec<Value> {
    let vao: Vec<String> = msgs.iter().map(Value::to_string).collect();
    chay(c.tmp.path(), &vao).iter().map(|x| serde_json::from_str(x).unwrap()).collect()
}

fn text(r: &Value) -> Value {
    serde_json::from_str(r["result"]["content"][0]["text"].as_str().unwrap()).unwrap()
}

#[test]
fn test_mcp_giao_thuc() {
    let c = ca();
    let r = goi(&c, &[
        json!({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}}),
        json!({"jsonrpc": "2.0", "method": "notifications/initialized"}),
        json!({"jsonrpc": "2.0", "id": 2, "method": "tools/list"}),
        json!({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "tim_ma", "arguments": {"loai": "MCB", "thong_so": {"cuc": "1P"}}}}),
        json!({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "xem_ma", "arguments": {"model": "KHONG-CO"}}}),
        json!({"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "bai_hoc", "arguments": {}}}),
    ]);
    let (init, ds, tim, xem_la, bh) = (&r[0], &r[1], &r[2], &r[3], &r[4]);
    assert_eq!(r.len(), 5);
    assert_eq!(init["result"]["serverInfo"]["name"], "pp");
    assert_eq!(init["result"]["protocolVersion"], "2025-06-18");
    let mut ten: Vec<&str> = ds["result"]["tools"].as_array().unwrap().iter().map(|t| t["name"].as_str().unwrap()).collect();
    ten.sort();
    assert_eq!(ten, ["bai_hoc", "tim_ma", "xem_ma"]);
    let hang = text(tim);
    let hang = hang.as_array().unwrap();
    assert!(!hang.is_empty() && hang.len() <= 20);
    assert!(hang.iter().all(|h| h["loai"] == "MCB"));
    assert_eq!(xem_la["result"]["isError"], true);
    let b = text(bh);
    assert!(b["da_duyet"].as_array().unwrap().iter().any(|x| x["khoa"] == "APTOMAT KHỐI"));
    assert_eq!(b["da_bo"], json!([]));
}

#[test]
fn test_xem_ma_theo_id() {
    let c = ca();
    let p = c.dm.ds.iter().find(|p| p.model == "MS-63RA1").unwrap();
    let r = goi(&c, &[json!({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}),
                      json!({"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "xem_ma", "arguments": {"sku_id": p.sku_id}}})]);
    assert_eq!(text(&r[1])["model"], "MS-63RA1");
}

#[test]
fn test_mcp_chi_doc() {
    let mut c = ca();
    drop(c.conn.take());
    let mtime = |f: &str| std::fs::metadata(c.tmp.path().join(f)).unwrap().modified().unwrap();
    let truoc = (mtime("p.db"), mtime("bom.db"));
    goi(&c, &[json!({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "tim_ma", "arguments": {"loai": "MCCB"}}})]);
    assert_eq!((mtime("p.db"), mtime("bom.db")), truoc);
}

// --- golden Python ----------------------------------------------------------------------------------

/// Một phiên 26 dòng (initialize, tools/list, mỗi công cụ đúng + sai tham số, method lạ, JSON
/// hỏng, dòng trống, id chuỗi / null) — từng dòng trả lời giống hệt bản Python (cả chữ JSON).
#[test]
fn phien_mcp_giong_python() {
    let c = ca();
    let conn = c.conn.as_ref().unwrap();
    let a = kho::de_xuat(conn, "mac_dinh", "SPD.imax", &json!(80), &json!("x"), &[], "claude").unwrap();
    kho::quyet(conn, &a["id"], false).unwrap();
    kho::de_xuat(conn, "ghi_nho", "NXM-250S/3300", &json!(9006), &json!("y"), &[json!({"run_id": 1, "stt": 2})], "claude").unwrap();
    let g: Value = serde_json::from_str(&std::fs::read_to_string(
        Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_mcp/phien.json")).unwrap()).unwrap();
    let vao: Vec<String> = g["vao"].as_array().unwrap().iter().map(|x| x.as_str().unwrap().to_string()).collect();
    let ra = chay(c.tmp.path(), &vao);
    let py: Vec<&str> = g["ra"].as_array().unwrap().iter().map(|x| x.as_str().unwrap()).collect();
    assert_eq!(ra.len(), py.len(), "{ra:#?}");
    for (i, (r, p)) in ra.iter().zip(&py).enumerate() {
        assert_eq!(r, p, "dòng {i}");
    }
}

/// Thiếu / thừa tham số → mã 2 như argparse, không mở DB.
#[test]
fn tham_so_sai_thi_ma_2() {
    for a in [vec!["mcp-tra"], vec!["mcp-tra", "--db", "x.db"], vec!["mcp-tra", "--db", "x", "--bom-db", "y", "--la"]] {
        let r = Command::new(env!("CARGO_BIN_EXE_ProductPlanner")).args(&a).stdin(Stdio::null()).output().unwrap();
        assert_eq!(r.status.code(), Some(2), "{a:?}: {}", String::from_utf8_lossy(&r.stderr));
    }
}

/// Dòng như `for dong in sys.stdin` của Python: POSIX chỉ \n tách dòng; Windows dòng mới phổ
/// quát (\r đơn cũng tách) — `main` chọn theo `cfg!(windows)`.
#[test]
fn tach_dong_nhu_stdin_python() {
    use productplanner::bom::mcp_tra::tach_dong;
    assert_eq!(tach_dong("{\"id\":1}\r{\"id\":2}", false), ["{\"id\":1}\r{\"id\":2}"]);
    assert_eq!(tach_dong("{\"id\":1}\r{\"id\":2}", true), ["{\"id\":1}", "{\"id\":2}"]);
    assert_eq!(tach_dong("a\r\rb\r", true), ["a", "", "b", ""]);
    assert_eq!(tach_dong("", true), [""]);
}
