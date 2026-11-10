//! Client HTTP/1.1 tối giản cho test server — gửi đúng header mình đặt (Host, Origin,
//! Content-Type) như urllib.request trong test Python; mỗi lần một kết nối, `Connection: close`.
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::Duration;

#[derive(Debug)]
pub struct TraLoi {
    pub ma: u16,
    pub header: Vec<(String, String)>,
    pub than: Vec<u8>,
}

impl TraLoi {
    pub fn header(&self, ten: &str) -> Option<&str> {
        self.header.iter().find(|(k, _)| k.eq_ignore_ascii_case(ten)).map(|(_, v)| v.as_str())
    }

    pub fn json(&self) -> serde_json::Value {
        serde_json::from_slice(&self.than).unwrap_or_else(|e| panic!("không phải JSON ({e}): {:?}",
                                                                     String::from_utf8_lossy(&self.than)))
    }

    pub fn chu(&self) -> String {
        String::from_utf8_lossy(&self.than).into_owned()
    }
}

/// Gửi một request. `header` đè mặc định (Host = 127.0.0.1:<cổng>); giá trị rỗng = bỏ header.
pub fn goi(addr: SocketAddr, method: &str, path: &str, header: &[(&str, &str)], than: &[u8]) -> TraLoi {
    let mut s = TcpStream::connect(addr).unwrap();
    s.set_read_timeout(Some(Duration::from_secs(10))).unwrap();
    let mut h: Vec<(String, String)> = vec![("Host".into(), format!("127.0.0.1:{}", addr.port()))];
    for (k, v) in header {
        h.retain(|(x, _)| !x.eq_ignore_ascii_case(k));
        if !v.is_empty() {
            h.push((k.to_string(), v.to_string()));
        }
    }
    let mut req = format!("{method} {path} HTTP/1.1\r\n");
    for (k, v) in &h {
        req += &format!("{k}: {v}\r\n");
    }
    if method == "POST" {
        req += &format!("Content-Length: {}\r\n", than.len());
    }
    req += "Connection: close\r\n\r\n";
    s.write_all(req.as_bytes()).unwrap();
    s.write_all(than).unwrap();
    let mut buf = Vec::new();
    s.read_to_end(&mut buf).unwrap();
    let cat = buf.windows(4).position(|w| w == b"\r\n\r\n").expect("thiếu dòng trống sau header");
    let dau = String::from_utf8_lossy(&buf[..cat]).into_owned();
    let mut dong = dau.split("\r\n");
    let ma: u16 = dong.next().unwrap().split(' ').nth(1).unwrap().parse().unwrap();
    let header: Vec<(String, String)> = dong.filter_map(|l| l.split_once(':'))
        .map(|(k, v)| (k.trim().to_string(), v.trim().to_string())).collect();
    let mut than = buf[cat + 4..].to_vec();
    if let Some(n) = header.iter().find(|(k, _)| k.eq_ignore_ascii_case("content-length")).and_then(|(_, v)| v.parse::<usize>().ok()) {
        than.truncate(n);
    }
    TraLoi { ma, header, than }
}

/// POST /api/<ten> JSON (Content-Type application/json) với header thêm.
pub fn post(addr: SocketAddr, ten: &str, payload: &serde_json::Value, header: &[(&str, &str)]) -> TraLoi {
    let mut h = vec![("Content-Type", "application/json")];
    h.extend_from_slice(header);
    goi(addr, "POST", &format!("/api/{ten}"), &h, payload.to_string().as_bytes())
}

pub fn get(addr: SocketAddr, path: &str, header: &[(&str, &str)]) -> TraLoi {
    goi(addr, "GET", path, header, b"")
}
