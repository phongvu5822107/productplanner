//! Bộ công cụ tra cứu cho Claude khi chấm BOM — server MCP qua stdio, CHỈ ĐỌC — port
//! `app/bom/mcp_tra.py` (lệnh `ProductPlanner mcp-tra --db <productplanner.db> --bom-db <bom.db>`).
//!
//! JSON-RPC 2.0, mỗi dòng một thông điệp. Ba công cụ: tim_ma, xem_ma, bai_hoc. Hai DB mở bằng
//! URI `mode=ro`: Claude không ghi được gì dù cố. `TOOLS` xuất từ Python
//! (rust/parity/gen/tao_golden_mcp.py), không chép tay.
use std::io::{BufRead, Write};
use std::sync::LazyLock;

use rusqlite::{Connection, OpenFlags};
use serde_json::{Map, Value, json};

use super::khop::{self, DanhMuc};
use super::{kho, ung_vien};
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

static TOOLS: LazyLock<Value> =
    LazyLock::new(|| serde_json::from_str(include_str!("mcp_tools.json")).expect("mcp_tools.json hỏng"));

const CACH_DUNG: &str = "usage: ProductPlanner mcp-tra [-h] --db DB --bom-db BOM_DB";

/// `argparse`: `--db`, `--bom-db` (bắt buộc; nhận cả dạng `--db=…`).
fn doc_tham_so(args: &[String]) -> Result<(String, String), (i32, String)> {
    let (mut db, mut bom) = (None, None);
    let mut i = 0;
    while i < args.len() {
        let a = &args[i];
        if a == "-h" || a == "--help" {
            return Err((0, format!("{CACH_DUNG}\n\noptions:\n  -h, --help       show this help message and exit\n  \
                                    --db DB\n  --bom-db BOM_DB\n")));
        }
        let (ten, gia) = match a.split_once('=') {
            Some((t, g)) if t.starts_with("--") => (t.to_string(), Some(g.to_string())),
            _ => (a.clone(), None),
        };
        let o = match ten.as_str() {
            "--db" => &mut db,
            "--bom-db" => &mut bom,
            _ => return Err((2, format!("{CACH_DUNG}\nProductPlanner mcp-tra: error: unrecognized arguments: {a}\n"))),
        };
        match gia {
            Some(g) => *o = Some(g),
            None => {
                i += 1;
                let Some(g) = args.get(i).filter(|g| !g.starts_with('-') || g.len() == 1) else {
                    return Err((2, format!("{CACH_DUNG}\nProductPlanner mcp-tra: error: argument {ten}: expected one argument\n")));
                };
                *o = Some(g.clone());
            }
        }
        i += 1;
    }
    match (db, bom) {
        (Some(d), Some(b)) => Ok((d, b)),
        (d, b) => {
            let thieu: Vec<&str> = [("--db", d.is_none()), ("--bom-db", b.is_none())].iter().filter(|x| x.1).map(|x| x.0).collect();
            Err((2, format!("{CACH_DUNG}\nProductPlanner mcp-tra: error: the following arguments are required: {}\n", thieu.join(", "))))
        }
    }
}

/// `_mo`: hai DB chỉ đọc (`file:<path>?mode=ro`).
fn mo(db: &str, bom_db: &str) -> Result<Connection, String> {
    let co = OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_CREATE | OpenFlags::SQLITE_OPEN_URI;
    let conn = Connection::open_with_flags(format!("file:{db}?mode=ro"), co).map_err(crate::db::loi_sqlite)?;
    conn.execute("ATTACH DATABASE ? AS bom", [format!("file:{bom_db}?mode=ro")]).map_err(crate::db::loi_sqlite)?;
    Ok(conn)
}

fn khong_co(ten: &Value) -> PyLoi {
    PyLoi::new("LookupError", format!("Không có công cụ {}", py::str_json(ten)))
}

/// `args.get(k)` (args phải là dict).
fn lay<'a>(args: &'a Value, k: &str) -> Result<&'a Value, PyLoi> {
    match args {
        Value::Object(m) => Ok(m.get(k).unwrap_or(&Value::Null)),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(khac)))),
    }
}

/// `dm.theo_id(v)` = `dict.get(v)`: int (và float/bool bằng nó) thì tra; list/dict không băm được.
fn theo_id<'a>(dm: &'a DanhMuc, v: &Value) -> Result<Option<&'a khop::SP>, PyLoi> {
    match v {
        Value::Array(_) | Value::Object(_) => Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(v)))),
        Value::Bool(b) => Ok(dm.theo_id(i64::from(*b))),
        Value::Number(n) => Ok(match (n.as_i64(), n.as_f64()) {
            (Some(i), _) => dm.theo_id(i),
            (None, Some(f)) if f.fract() == 0.0 && f.abs() < 9.2e18 => dm.theo_id(f as i64),
            _ => None,
        }),
        _ => Ok(None),
    }
}

/// `_goi`: chạy một công cụ.
fn goi(conn: &Connection, dm: &DanhMuc, ten: &Value, args: &Value) -> Result<Value, PyLoi> {
    match ten.as_str() {
        Some("tim_ma") => {
            let (loai, tu_khoa, thong_so) = (lay(args, "loai")?, lay(args, "tu_khoa")?, lay(args, "thong_so")?);
            let chi = la_truthy(lay(args, "chi_con_ton")?);
            Ok(Value::Array(ung_vien::tim_ma(dm, loai, tu_khoa, thong_so, chi, ung_vien::GIOI_HAN)?))
        }
        Some("xem_ma") => {
            let id = lay(args, "sku_id")?;
            let p = if !id.is_null() {
                theo_id(dm, id)?
            } else {
                let m = lay(args, "model")?;
                let k = khop::chuan(&if la_truthy(m) { py::str_json(m) } else { String::new() });
                dm.ds.iter().find(|x| khop::chuan(&x.model) == k)
            };
            let p = p.ok_or_else(|| PyLoi::new("LookupError", "Không có mã này trong danh mục Tengen đang bán"))?;
            Ok(ung_vien::mo_ta(p))
        }
        Some("bai_hoc") => {
            let rut = |ds: Vec<Map<String, Value>>| -> Value {
                Value::Array(ds.into_iter().map(|b| json!({"kind": b["kind"], "khoa": b["khoa"], "gia_tri": b["gia_tri"]})).collect())
            };
            Ok(json!({"da_duyet": rut(kho::danh_sach(conn, Some("da_duyet"))?), "da_bo": rut(kho::danh_sach(conn, Some("da_bo"))?)}))
        }
        _ => Err(khong_co(ten)),
    }
}

/// `params.get(k, mac_dinh)` khi xử lý `initialize` (params không phải dict → AttributeError,
/// như Python: server dừng).
fn p_lay(p: &Value, k: &str) -> Result<Option<Value>, PyLoi> {
    lay(p, k).map(|v| if v.is_null() && !p.as_object().is_some_and(|m| m.contains_key(k)) { None } else { Some(v.clone()) })
}

/// Các dòng Python thấy trong một dòng của `vao` (`dong` đã bỏ "\n" / "\r\n" cuối): stdin của
/// Python trên POSIX dùng newline="\n" (chỉ \n tách dòng), trên Windows newline=None — dòng mới
/// phổ quát, `\r` đơn cũng tách (`reconfigure(encoding=…)` giữ nguyên chế độ này).
pub fn tach_dong(dong: &str, pho_quat: bool) -> Vec<&str> {
    if pho_quat { dong.split('\r').collect() } else { vec![dong] }
}

/// = `mcp_tra.main`: đọc thông điệp từ `vao` tới hết, trả lời ra `ra`; mã thoát như Python
/// (0 xong; 2 sai tham số; 1 mở DB hỏng / ngoại lệ không bắt).
pub fn main(args: &[String], vao: &mut dyn BufRead, ra: &mut dyn Write, loi: &mut dyn Write) -> i32 {
    let (db, bom_db) = match doc_tham_so(args) {
        Ok(x) => x,
        Err((ma, chu)) => {
            let _ = if ma == 0 { ra.write_all(chu.as_bytes()) } else { loi.write_all(chu.as_bytes()) };
            return ma;
        }
    };
    let chet = |loi: &mut dyn Write, e: &str| -> i32 {
        let _ = writeln!(loi, "Traceback (most recent call last):\n{e}");
        1
    };
    let conn = match mo(&db, &bom_db) {
        Ok(c) => c,
        Err(e) => return chet(loi, &e),
    };
    let dm = match DanhMuc::tu_db(&conn) {
        Ok(d) => d,
        Err(e) => return chet(loi, &e.to_string()),
    };
    let gui = |ra: &mut dyn Write, obj: Value| {
        let _ = writeln!(ra, "{}", py::json_dumps(&obj));
        let _ = ra.flush();
    };
    for dong in vao.lines() {
        let dong = match dong {
            Ok(d) => d,
            Err(e) => return chet(loi, &format!("UnicodeDecodeError: {e}")),
        };
        for dong in tach_dong(&dong, cfg!(windows)) {
            if py::strip(dong).is_empty() {
                continue;
            }
            let Ok(msg) = serde_json::from_str::<Value>(dong) else {
                gui(ra, json!({"jsonrpc": "2.0", "id": null, "error": {"code": -32700, "message": "JSON hỏng"}}));
                continue;
            };
            let Value::Object(msg) = msg else {
                return chet(loi, &format!("AttributeError: '{}' object has no attribute 'get'", py::ten_kieu(&msg)));
            };
            let mid = msg.get("id").cloned().unwrap_or(Value::Null);
            let method = msg.get("method").cloned().unwrap_or(Value::Null);
            let p = msg.get("params").filter(|v| la_truthy(v)).cloned().unwrap_or(json!({}));
            if mid.is_null() {
                continue; // thông báo (notifications/…): không trả lời
            }
            match method.as_str() {
                Some("initialize") => {
                    let pv = match p_lay(&p, "protocolVersion") {
                        Ok(v) => v.unwrap_or(json!("2025-06-18")),
                        Err(e) => return chet(loi, &e.to_string()),
                    };
                    gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {
                        "protocolVersion": pv, "capabilities": {"tools": {}}, "serverInfo": {"name": "pp", "version": "1"}}}));
                }
                Some("tools/list") => gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {"tools": &*TOOLS}})),
                Some("tools/call") => {
                    let kq = lay(&p, "name").and_then(|ten| {
                        let a = lay(&p, "arguments")?;
                        let a = if la_truthy(a) { a.clone() } else { json!({}) };
                        goi(&conn, &dm, ten, &a)
                    });
                    match kq {
                        Ok(kq) => gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {
                            "content": [{"type": "text", "text": py::json_dumps(&kq)}]}})),
                        // lỗi công cụ trả cho Claude đọc
                        Err(e) => gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {
                            "content": [{"type": "text", "text": e.cau}], "isError": true}})),
                    }
                }
                _ => gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {}})),
            }
        }
    }
    0
}
