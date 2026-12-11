//! Giải zstd và hai khúc protobuf `SyncChunk` của dữ liệu đồng bộ (`syncMessages`), theo `sync/zstd.ts` và
//! `sync/proto.ts` của zca-js @7d514b9: cùng tên trường, giá trị mặc định, `uint64`/`int64` là chuỗi, `int32` theo
//! `asIntN(32)`, kiểu `number` là số; trường lạ được bỏ qua theo wire type. Lỗi luôn bắt đầu bằng `Dữ liệu đồng bộ hỏng: `.
use std::io::Read;

use serde_json::{json, Map, Number, Value};

const TIEN_TO_LOI: &str = "Dữ liệu đồng bộ hỏng: ";

fn hong(ly_do: &str) -> String {
    format!("{TIEN_TO_LOI}{ly_do}")
}

/// Giải nén zstd (mọi khung nối nhau), như `zstdDecompress` của zca-js.
pub fn giai_zstd(b: &[u8]) -> Result<Vec<u8>, String> {
    let mut nguon = b;
    let mut ra = Vec::new();
    // Node giải mọi khung nối nhau; StreamingDecoder chỉ đọc một khung nên lặp tới khi hết nguồn.
    loop {
        let mut giai = ruzstd::decoding::StreamingDecoder::new(&mut nguon).map_err(|e| hong(&format!("zstd: {e}")))?;
        giai.read_to_end(&mut ra).map_err(|e| hong(&format!("zstd: {e}")))?;
        if nguon.is_empty() {
            break;
        }
    }
    Ok(ra)
}

struct Doc<'a> {
    buf: &'a [u8],
    vt: usize,
}

impl<'a> Doc<'a> {
    fn xong(&self) -> bool {
        self.vt >= self.buf.len()
    }

    /// Varint tối đa 10 byte; giá trị giữ 70 bit nên dùng u128 (như BigInt của zca-js).
    fn varint(&mut self) -> Result<u128, String> {
        let mut kq: u128 = 0;
        let mut dich: u32 = 0;
        loop {
            let Some(&byte) = self.buf.get(self.vt) else { return Err(hong("varint bị cụt")) };
            self.vt += 1;
            kq |= u128::from(byte & 0x7f) << dich;
            if byte & 0x80 == 0 {
                return Ok(kq);
            }
            dich += 7;
            if dich > 63 {
                return Err(hong("varint quá dài"));
            }
        }
    }

    fn bytes(&mut self) -> Result<&'a [u8], String> {
        let dai = self.varint()?;
        let het = (self.vt as u128) + dai;
        if het > self.buf.len() as u128 {
            return Err(hong("trường bị cụt"));
        }
        let lat = &self.buf[self.vt..het as usize];
        self.vt = het as usize;
        Ok(lat)
    }

    fn bo_qua(&mut self, wire: u32) -> Result<(), String> {
        match wire {
            0 => self.varint().map(|_| ()),
            1 => {
                self.vt += 8;
                Ok(())
            }
            2 => self.bytes().map(|_| ()),
            5 => {
                self.vt += 4;
                Ok(())
            }
            _ => Err(hong(&format!("wire type {wire} không hỗ trợ"))),
        }
    }
}

#[derive(Clone, Copy)]
enum Kieu {
    Chuoi,
    Uint64,
    Int64,
    So,
    Int32,
    Bool,
    Con(&'static LuocDo),
}

struct Truong {
    so: u32,
    ten: &'static str,
    kieu: Kieu,
    lap: bool,
}

struct LuocDo {
    truong: &'static [Truong],
    /// Trường có sẵn giá trị mặc định (và kiểu mảng rỗng cho trường `lap`) khi dây không có.
    mac_dinh: fn() -> Map<String, Value>,
}

const fn t(so: u32, ten: &'static str, kieu: Kieu) -> Truong {
    Truong { so, ten, kieu, lap: false }
}
const fn tl(so: u32, ten: &'static str, kieu: Kieu) -> Truong {
    Truong { so, ten, kieu, lap: true }
}

fn md(m: Value) -> Map<String, Value> {
    match m {
        Value::Object(o) => o,
        _ => Map::new(),
    }
}

static HOI_THOAI: LuocDo = LuocDo {
    truong: &[
        t(1, "convId", Kieu::Chuoi),
        t(2, "convType", Kieu::So),
        t(3, "respondedByMe", Kieu::Bool),
        t(4, "lastTs", Kieu::So),
        t(5, "lastGlobalId", Kieu::Uint64),
        t(6, "lastClientId", Kieu::Uint64),
    ],
    mac_dinh: || {
        md(json!({"convId": "", "convType": 0, "respondedByMe": false, "lastTs": 0, "lastGlobalId": "0", "lastClientId": "0"}))
    },
};

static KHUC_HOI_THOAI: LuocDo = LuocDo {
    truong: &[t(1, "platform", Kieu::So), tl(2, "conversations", Kieu::Con(&HOI_THOAI))],
    mac_dinh: || md(json!({"platform": 0, "conversations": []})),
};

static DINH_KEM: LuocDo = LuocDo {
    truong: &[
        t(1, "type", Kieu::Chuoi),
        t(2, "extInfo", Kieu::Chuoi),
        t(3, "action", Kieu::Chuoi),
        t(4, "params", Kieu::Chuoi),
        t(5, "title", Kieu::Chuoi),
        t(6, "href", Kieu::Chuoi),
        t(7, "thumb", Kieu::Chuoi),
        t(8, "description", Kieu::Chuoi),
        t(9, "catId", Kieu::Int32),
        t(10, "id", Kieu::Int32),
        t(11, "childNumber", Kieu::Int32),
        t(12, "remains", Kieu::Chuoi),
        t(13, "zinstantData", Kieu::Chuoi),
        t(14, "zinstantMsg", Kieu::Chuoi),
    ],
    mac_dinh: Map::new,
};

static NHAC_TEN: LuocDo = LuocDo {
    truong: &[t(1, "uid", Kieu::Chuoi), t(2, "pos", Kieu::Int32), t(3, "len", Kieu::Int32), t(4, "type", Kieu::Int32)],
    mac_dinh: || md(json!({"uid": "", "pos": 0, "len": 0, "type": 0})),
};

static THAM_CHIEU: LuocDo = LuocDo {
    truong: &[t(1, "type", Kieu::Int32), t(2, "data", Kieu::Chuoi)],
    mac_dinh: || md(json!({"type": 0, "data": ""})),
};

static TRICH_DAN: LuocDo = LuocDo {
    truong: &[
        t(1, "attach", Kieu::Chuoi),
        t(2, "ownerId", Kieu::Chuoi),
        t(3, "ts", Kieu::So),
        t(4, "fromD", Kieu::Chuoi),
        t(5, "cliMsgId", Kieu::Uint64),
        t(6, "globalMsgId", Kieu::Uint64),
        t(7, "msg", Kieu::Chuoi),
        t(8, "cliMsgType", Kieu::Int32),
        t(9, "ttl", Kieu::So),
        t(10, "partialQuote", Kieu::Chuoi),
    ],
    mac_dinh: || {
        md(json!({"attach": "", "ownerId": "", "ts": 0, "fromD": "", "cliMsgId": "0", "globalMsgId": "0", "msg": "", "cliMsgType": 0}))
    },
};

static THUOC_TINH: LuocDo = LuocDo {
    truong: &[
        t(1, "size", Kieu::Int32),
        t(2, "color", Kieu::Int32),
        t(3, "type", Kieu::Int32),
        t(4, "subType", Kieu::Int32),
        t(5, "ext", Kieu::Chuoi),
    ],
    mac_dinh: Map::new,
};

static META: LuocDo = LuocDo {
    truong: &[
        tl(1, "attachs", Kieu::Con(&DINH_KEM)),
        tl(2, "mentions", Kieu::Con(&NHAC_TEN)),
        t(3, "reference", Kieu::Con(&THAM_CHIEU)),
        t(4, "quote", Kieu::Con(&TRICH_DAN)),
        t(5, "property", Kieu::Con(&THUOC_TINH)),
        t(6, "ttl", Kieu::So),
    ],
    mac_dinh: || md(json!({"attachs": [], "mentions": []})),
};

static TIN: LuocDo = LuocDo {
    truong: &[
        t(1, "senderId", Kieu::Chuoi),
        t(2, "clientId", Kieu::Uint64),
        t(3, "msgStatus", Kieu::So),
        t(4, "msgType", Kieu::Int32),
        t(5, "timestamp", Kieu::So),
        t(6, "globalId", Kieu::Int64),
        t(7, "content", Kieu::Chuoi),
        t(8, "meta", Kieu::Con(&META)),
    ],
    mac_dinh: || {
        md(json!({"senderId": "", "clientId": "0", "msgStatus": 0, "msgType": 0, "timestamp": 0, "globalId": "0", "content": ""}))
    },
};

static PHAN_VUNG: LuocDo = LuocDo {
    truong: &[t(1, "id", Kieu::Chuoi), tl(2, "messages", Kieu::Con(&TIN))],
    mac_dinh: || md(json!({"id": "", "messages": []})),
};

static KHUC_TIN: LuocDo = LuocDo {
    truong: &[t(1, "platform", Kieu::So), tl(2, "partitions", Kieu::Con(&PHAN_VUNG))],
    mac_dinh: || md(json!({"platform": 0, "partitions": []})),
};

/// `TextDecoder("utf-8")` của zca-js: bỏ BOM đầu, byte sai thành U+FFFD.
fn chuoi_utf8(b: &[u8]) -> String {
    String::from_utf8_lossy(b.strip_prefix(&[0xef, 0xbb, 0xbf][..]).unwrap_or(b)).into_owned()
}

/// `Number(bigint)` của JS: số nguyên an toàn giữ nguyên, lớn hơn thành số thực làm tròn như JS.
fn so_js(raw: u128) -> Value {
    if raw <= 9_007_199_254_740_991 {
        Value::from(raw as u64)
    } else {
        Number::from_f64(raw as f64).map_or(Value::Null, Value::Number)
    }
}

fn giai(luoc: &LuocDo, buf: &[u8]) -> Result<Value, String> {
    let mut doc = Doc { buf, vt: 0 };
    let mut ra = (luoc.mac_dinh)();
    while !doc.xong() {
        let tag = doc.varint()?;
        // `Number(tag) >>> 3` và `& 7`: Number() làm tròn về f64, rồi ToUint32.
        let tag32 = ((tag as f64) % 4_294_967_296.0) as u32;
        let (so, wire) = (tag32 >> 3, tag32 & 7);
        let Some(tr) = luoc.truong.iter().find(|x| x.so == so) else {
            doc.bo_qua(wire)?;
            continue;
        };
        let gia_tri = match tr.kieu {
            Kieu::Con(con) => giai(con, doc.bytes()?)?,
            Kieu::Chuoi => Value::String(chuoi_utf8(doc.bytes()?)),
            kieu => {
                let raw = doc.varint()?;
                match kieu {
                    Kieu::Bool => Value::Bool(raw != 0),
                    Kieu::Uint64 => Value::String(raw.to_string()),
                    Kieu::Int64 => Value::String((raw as u64 as i64).to_string()),
                    Kieu::Int32 => Value::from(raw as u32 as i32),
                    _ => so_js(raw),
                }
            }
        };
        if tr.lap {
            if let Some(Value::Array(m)) = ra.get_mut(tr.ten) {
                m.push(gia_tri);
            }
        } else {
            ra.insert(tr.ten.to_string(), gia_tri);
        }
    }
    Ok(Value::Object(ra))
}

/// `decodeConversationChunk`: `{platform, conversations: [{convId, convType, respondedByMe, lastTs, lastGlobalId,
/// lastClientId}]}`.
pub fn giai_khuc_hoi_thoai(b: &[u8]) -> Result<Value, String> {
    giai(&KHUC_HOI_THOAI, b)
}

/// `decodeMessageChunk`: `{platform, partitions: [{id, messages: [...]}]}`.
pub fn giai_khuc_tin(b: &[u8]) -> Result<Value, String> {
    giai(&KHUC_TIN, b)
}
