//! Route AutoZalo (`autozalo_*`), đều chỉ-tại-máy: 10 route LOCAL_ONLY (chạy ngoài khoá DB, đọc/ghi DB bằng
//! `run_locked` ngắn, không giữ khoá DB khi chờ Chrome hay mạng) và 11 route LOCAL_DB. Thứ tự cho mọi lời gọi hàm Zalo:
//! tìm hàm → kiểm khoá → giới hạn tần suất → đã port chưa → sau cùng mới nối Chrome.
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::sync::Arc;
use std::time::{Duration, Instant};

use serde_json::{json, Map, Value};

use super::cdp::{KenhChrome, SuKienCdp};
use super::chrome::dua_tab_len;
use super::danh_muc::{danh_muc, loi_khong_co_ham, nhom_khoa, tim_ham, NhomKhoa};
use super::ham::chung::LoiZalo;
use super::ham::dong_bo;
use super::ham::tai_len::HET_GIO_FILE_DONE;
use super::ham::{da_port, goi_ham, LoiGoi, MoiTruong};
use super::cap_nhat;
use super::kho::{self, CaiDat};
use super::khoa::{khoa_lai_nhom, kiem_khoa, mo_khoa_nhom, LoiKhoa};
use super::mahoa::so_lon_thanh_chuoi;
use super::nen::{dam_bao_ngu_canh, dam_bao_tab, TinGoi, TrangThaiChung};
use super::vanchuyen::{LOI_DONG_TAB, LOI_ROI_TAB, LOI_TAB_DANG_TAI, LOI_TRANG_LOI_MANG};
use crate::api::{p_get, p_req, Ctx, Fail};

/// Hạn giờ mỗi lời gọi hàm Zalo.
const HET_GIO_GOI: Duration = Duration::from_secs(30);
const HET_GIO_LENH: Duration = Duration::from_secs(10);

fn loi(thong_bao: impl Into<String>) -> Value {
    json!({"error": thong_bao.into()})
}

fn trang_thai_json(ctx: &Ctx) -> Value {
    let az = &ctx.app.autozalo;
    let tt = az.trang_thai();
    let phien = az.tab_hien_tai();
    let dm = danh_muc();
    json!({
        "chrome": !matches!(tt, TrangThaiChung::MatChrome | TrangThaiChung::Tat),
        "tab": phien.is_some(),
        "dang_nhap": az.phien_hien_tai().is_some(),
        "nghe": tt.ma(),
        "chu": az.dong_khay(),
        "uid": az.uid(),
        "ten": Value::Null,
        "cong": az.cong(),
        "moc": {"commit": dm["commit"], "phien_ban": dm["phien_ban"]},
        "cap_nhat": cap_nhat_tom_tat(ctx, dm["commit"].as_str().unwrap_or_default()),
    })
}

fn cap_nhat_tom_tat(ctx: &Ctx, moc: &str) -> Value {
    match ctx.conn {
        Some(c) => cap_nhat::tom_tat(c, moc),
        None => ctx.app.run_locked(|c| cap_nhat::tom_tat(c, moc)),
    }
}

/// `{}` → trạng thái Chrome (cổng CDP) / tab / đăng nhập / nghe (không có giá trị bí mật nào).
pub fn trang_thai(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(trang_thai_json(ctx))
}

/// `{}` → mở Chrome nếu cần, gắn tab Zalo có sẵn hoặc mở tab nền, dựng ngữ cảnh.
pub fn ket_noi(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let luc = ctx.app.he.epoch_ms();
    Ok(match dam_bao_ngu_canh(ctx.app, true, true, luc) {
        Ok(_) => trang_thai_json(ctx),
        Err(e) => {
            let mut v = trang_thai_json(ctx);
            v["error"] = Value::String(e);
            v
        }
    })
}

/// `{}` → đưa tab Zalo lên trước để quét QR (nối và mở tab nếu cần).
pub fn dang_nhap(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let luc = ctx.app.he.epoch_ms();
    let (k, tab) = match dam_bao_tab(ctx.app, true, true, luc) {
        Ok(x) => x,
        Err(e) => return Ok(loi(e)),
    };
    Ok(match dua_tab_len(k.as_ref(), &tab) {
        Ok(()) => json!({"ok": true}),
        Err(e) => loi(e),
    })
}

/// `{}` → ngắt (16/12): đóng tab Zalo riêng của AutoZalo như lúc app thoát, bỏ ngữ cảnh và bộ nghe, **giữ** kết nối CDP
/// tới Chrome để Kết nối mở lại tab ngay. Vòng nền không tự mở lại tab (quyền tự mở chỉ dùng một lần mỗi lần chạy app).
pub fn ngat(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    ctx.app.autozalo.dong_tab_rieng(ctx.app.he.epoch_ms());
    Ok(trang_thai_json(ctx))
}

/// `{}` → tải lại tab Zalo (nút "Bắt đầu nhận tin": bắt khung khoá đầu tiên của WebSocket).
pub fn bat_dau_nghe(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let Some((k, tab)) = ctx.app.autozalo.tab_hien_tai() else {
        return Ok(loi("Chưa nối tab Zalo: bấm Kết nối"));
    };
    Ok(match k.lenh(Some(&tab.phien), "Page.reload", json!({}), HET_GIO_LENH) {
        Ok(_) => json!({"ok": true}),
        Err(e) => loi(e),
    })
}

fn doc_cai_dat(ctx: &Ctx) -> CaiDat {
    match ctx.conn {
        Some(c) => kho::doc_cai_dat(c),
        None => ctx.app.run_locked(kho::doc_cai_dat),
    }
}

fn ly_do_khoa(e: LoiKhoa, ten: &str) -> String {
    match e {
        LoiKhoa::DangKhoa(n) => format!("Đang khoá: {}", n.nhan()),
        LoiKhoa::CanXacNhanTenHam => format!("Gõ đúng tên hàm \"{ten}\" để chạy hàm Phá huỷ"),
        LoiKhoa::ChromeDamNhiem => "Chrome đảm nhiệm: dùng ô Đăng nhập / Nhận tin".into(),
    }
}

/// `{}` → 173 hàm (kèm `trang_thai_ham`: chay / chua_port / khoa / chrome, `ly_do_khoa`) và 17 sự kiện.
pub fn danh_muc_route(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let cd = doc_cai_dat(ctx);
    let dm = danh_muc();
    let ham: Vec<Value> = dm["ham"]
        .as_array()
        .map(|a| {
            a.iter()
                .map(|h| {
                    let ten = h["ten"].as_str().unwrap_or("");
                    let mut v = h.clone();
                    let (trang_thai, ly_do, can_xac_nhan) = match kiem_khoa(h, &cd, None) {
                        Ok(()) => (if da_port(ten) { "chay" } else { "chua_port" }, Value::Null, false),
                        Err(LoiKhoa::CanXacNhanTenHam) => (if da_port(ten) { "chay" } else { "chua_port" }, Value::Null, true),
                        Err(LoiKhoa::ChromeDamNhiem) => ("chrome", json!(ly_do_khoa(LoiKhoa::ChromeDamNhiem, ten)), false),
                        Err(e) => ("khoa", json!(ly_do_khoa(e, ten)), false),
                    };
                    v["trang_thai_ham"] = json!(trang_thai);
                    v["ly_do_khoa"] = ly_do;
                    v["can_xac_nhan"] = json!(can_xac_nhan);
                    v
                })
                .collect()
        })
        .unwrap_or_default();
    Ok(json!({"ham": ham, "su_kien": dm["su_kien"], "moc": {"commit": dm["commit"], "phien_ban": dm["phien_ban"]}}))
}

/// Tên tham số và độ dài giá trị (không bao giờ ghi giá trị: số điện thoại, nội dung tin…).
fn tham_so_rut_gon(tham_so: &Value) -> String {
    let do_dai = |v: &Value| match v {
        Value::String(s) => s.chars().count(),
        khac => khac.to_string().chars().count(),
    };
    match tham_so {
        Value::Object(m) => m.iter().map(|(k, v)| format!("{k}({})", do_dai(v))).collect::<Vec<_>>().join(", "),
        Value::Null => String::new(),
        khac => format!("({})", do_dai(khac)),
    }
}

fn mo_ta_loi_zalo(e: &LoiZalo) -> (String, Option<i64>) {
    match e {
        LoiZalo::Http(s) => (format!("Zalo trả HTTP {s}"), Some(i64::from(*s))),
        LoiZalo::Zalo { ma, thong_bao } => (format!("Zalo: {thong_bao} (mã {ma})"), Some(*ma)),
        LoiZalo::GiaiMa => ("Không giải mã được phản hồi Zalo".into(), None),
        LoiZalo::Tab(e) => (e.clone(), None),
    }
}

/// Thêm vào lỗi của hàm ghi (mọi nhóm trừ Đọc) khi lời gọi dừng lúc yêu cầu có thể đã tới Zalo: POST dạng form không có
/// preflight nên Zalo có thể đã xử lý dù trình duyệt chặn đọc phản hồi (spec, Gọi hàm, R10). Không tự thử lại.
const CHUA_RO: &str = " — chưa rõ Zalo đã thực hiện hay chưa: kiểm tra trên Zalo trước khi gọi lại";

/// Kênh CDP riêng của một lời gọi: khi route thôi chờ (huỷ, hết giờ) thì từ chối mọi lệnh sau đó, để hàm nhiều bước
/// (logout, tải tệp theo khúc, gửi tin kèm tệp) không gửi tiếp phần còn lại lúc người dùng đã được báo là dừng. Lệnh đang
/// chạy dở vẫn chạy hết (yêu cầu có thể đã tới Zalo: route báo "chưa rõ").
struct KenhCuaLoiGoi {
    kenh: Arc<dyn KenhChrome>,
    thoi: Arc<AtomicBool>,
}

impl KenhChrome for KenhCuaLoiGoi {
    fn lenh(&self, phien: Option<&str>, method: &str, params: Value, het_gio: Duration) -> Result<Value, String> {
        if self.thoi.load(Ordering::SeqCst) {
            return Err("Lời gọi đã dừng (huỷ hoặc hết giờ): không gửi tiếp".into());
        }
        self.kenh.lenh(phien, method, params, het_gio)
    }
    fn nhan_su_kien(&self, cho: Duration) -> Option<SuKienCdp> {
        self.kenh.nhan_su_kien(cho)
    }
    /// Lời gọi đã dừng thì coi như mất kênh: hàm chạy lâu (đồng bộ từ điện thoại) biết lời gọi đã bị huỷ mà dừng.
    fn con_song(&self) -> bool {
        !self.thoi.load(Ordering::SeqCst) && self.kenh.con_song()
    }
    fn the_gioi(&self, phien: &str) -> Option<i64> {
        self.kenh.the_gioi(phien)
    }
    fn dat_the_gioi(&self, phien: &str, id: Option<i64>) {
        self.kenh.dat_the_gioi(phien, id)
    }
    // `dong` giữ mặc định (không làm gì): kết nối CDP là của cả app, lời gọi không được đóng nó.
}

/// Hạn chờ của route cho một lời gọi: 30 s, cộng 60 s cho mỗi tệp `{ten, mime, base64}` có trong tham số (tìm sâu),
/// để việc tải theo khúc và chờ `file_done` không bị cắt ở 30 s (R11).
#[doc(hidden)]
pub fn han_cho_goi(tham_so: &Value) -> Duration {
    fn so_tep(v: &Value) -> u32 {
        match v {
            Value::Object(o) if ["ten", "mime", "base64"].iter().all(|k| o.get(*k).is_some_and(Value::is_string)) => 1,
            Value::Object(o) => o.values().map(so_tep).sum(),
            Value::Array(a) => a.iter().map(so_tep).sum(),
            _ => 0,
        }
    }
    HET_GIO_GOI + HET_GIO_FILE_DONE * so_tep(tham_so)
}

/// Hạn chờ của route cho hàm `ten`: `syncMessages` chờ hạn tổng 30 phút của lần đồng bộ (cộng 10 s để hàm kịp tự dừng và
/// báo lỗi trước); hàm khác theo `han_cho_goi`.
pub fn han_cho_ham(ten: &str, tham_so: &Value) -> Duration {
    if ten == "syncMessages" {
        return Duration::from_secs(30 * 60 + 10);
    }
    han_cho_goi(tham_so)
}

/// `(thông báo, mã lỗi)` của một lỗi hàm cho route: ghi chú "chưa rõ" khi yêu cầu có thể đã tới Zalo (hàm ghi), phần
/// đã gửi (`DaGuiMotPhan`) nối sau cùng.
fn mo_ta_loi_goi(e: &LoiGoi, ten: &str, la_ghi: bool) -> (String, Option<i64>) {
    match e {
        LoiGoi::ThamSo(s) => (format!("Tham số: {s}"), None),
        LoiGoi::Zalo(z) => {
            let (tb, ma) = mo_ta_loi_zalo(z);
            (if la_ghi && co_the_da_gui(z) { format!("{tb}{CHUA_RO}") } else { tb }, ma)
        }
        LoiGoi::ChuaPort => (format!("Chưa port: {ten}"), None),
        LoiGoi::DaGuiMotPhan { da_gui, loi } => {
            let (tb, ma) = mo_ta_loi_goi(loi, ten, la_ghi);
            (format!("{tb} — {da_gui}"), ma)
        }
    }
}

/// Lỗi xảy ra khi yêu cầu có thể đã gửi đi: lỗi trong tab lúc chạy `fetch` (trừ các lỗi kiểm tab trước khi gửi) hoặc
/// phản hồi tới mà không giải mã được.
fn co_the_da_gui(e: &LoiZalo) -> bool {
    match e {
        LoiZalo::Tab(s) => ![LOI_ROI_TAB, LOI_DONG_TAB, LOI_TRANG_LOI_MANG, LOI_TAB_DANG_TAI].contains(&s.as_str()),
        LoiZalo::GiaiMa => true,
        LoiZalo::Http(_) | LoiZalo::Zalo { .. } => false,
    }
}

/// `{ham, tham_so, xac_nhan?, id_goi?}` → `{ok: true, ket_qua}` hoặc `{error, khoa?, cho_ms?, chua_port?, ma_loi?}`.
pub fn goi(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let ten = p_req(p, "ham")?.as_str().unwrap_or("").to_owned();
    let tham_so = match p_get(p, "tham_so")? {
        Value::Null => json!({}),
        v => v,
    };
    let xac_nhan = p_get(p, "xac_nhan")?.as_str().map(str::to_owned);
    let id_goi = p_get(p, "id_goi")?.as_str().map(str::to_owned);
    let app = ctx.app;
    let bat_dau = Instant::now();
    let luc = app.he.epoch_ms();
    let rut_gon = tham_so_rut_gon(&tham_so);
    let ghi = |ket_qua: &str, ma_loi: Option<i64>| {
        let ms = bat_dau.elapsed().as_millis() as i64;
        if let Err(e) = app.run_locked(|c| kho::ghi_goi(c, luc, &ten, ket_qua, ma_loi, ms, &rut_gon)) {
            eprintln!("AutoZalo: không ghi được nhật ký gọi: {e}");
        }
    };
    // 1. tìm hàm
    let Some(ham) = tim_ham(&ten) else {
        return Ok(loi(loi_khong_co_ham(&ten)));
    };
    // 2. khoá
    let cd = doc_cai_dat(ctx);
    if let Err(e) = kiem_khoa(ham, &cd, xac_nhan.as_deref()) {
        ghi("khoa", None);
        let nhom = match e {
            LoiKhoa::DangKhoa(n) => n,
            LoiKhoa::CanXacNhanTenHam => nhom_khoa(ham),
            LoiKhoa::ChromeDamNhiem => NhomKhoa::Chrome,
        };
        let mut v = json!({"error": ly_do_khoa(e, &ten), "khoa": nhom.ma()});
        if e == LoiKhoa::CanXacNhanTenHam {
            v["can_xac_nhan"] = json!(true);
        }
        return Ok(v);
    }
    // 3. giới hạn tần suất
    if let Err(cho_ms) = app.autozalo.xin_luot(&cd, &ten, luc) {
        ghi("gioi_han", None);
        return Ok(json!({"error": format!("Giới hạn tần suất: chờ {cho_ms} ms"), "cho_ms": cho_ms}));
    }
    // 4. đã port chưa
    if !da_port(&ten) {
        ghi("loi", None);
        return Ok(json!({"error": format!("Chưa port: {ten}"), "chua_port": true}));
    }
    // 4b. syncMessages: mỗi lúc một lần, giữ tới khi luồng chạy hàm xong hẳn
    let la_dong_bo = ten == "syncMessages";
    let giu_dong_bo = match la_dong_bo {
        false => None,
        true => match app.autozalo.bat_dau_dong_bo() {
            Some(g) => Some(g),
            None => {
                ghi("loi", None);
                return Ok(loi("Đang đồng bộ"));
            }
        },
    };
    // 5. sau cùng mới nối Chrome (không mở Chrome, không tạo tab)
    let (kenh, tab, nc) = match app.autozalo.phien_hien_tai() {
        Some(x) => x,
        None => match dam_bao_ngu_canh(app, false, false, luc) {
            Ok(x) => x,
            Err(e) => {
                ghi("loi", None);
                return Ok(loi(e));
            }
        },
    };
    // 6. chạy hàm trên luồng riêng: route chờ kết quả, hết giờ hoặc lệnh huỷ
    let (tx, rx) = mpsc::channel();
    if let Some(id) = &id_goi {
        if !app.autozalo.dang_ky_goi(id, tx.clone()) {
            return Ok(loi(format!("id_goi {id} đang được dùng")));
        }
    }
    let la_ghi = nhom_khoa(ham) != NhomKhoa::Doc;
    let chua_ro = |thong_bao: String| if la_ghi { format!("{thong_bao}{CHUA_RO}") } else { thong_bao };
    let han = han_cho_ham(&ten, &tham_so);
    let tu_ms = dong_bo::tu_ms(app.he.as_ref(), &tham_so);
    let he = app.he.clone();
    let tay_nghe = app.autozalo.tay_nghe(he.clone());
    let ten_ham = ten.clone();
    let tx_viec = tx.clone();
    drop(tx);
    let thoi = Arc::new(AtomicBool::new(false));
    let kenh = KenhCuaLoiGoi { kenh, thoi: thoi.clone() };
    let tao = std::thread::Builder::new().name("autozalo-goi".into()).spawn(move || {
        let _giu = giu_dong_bo;
        let mt = MoiTruong { kenh: &kenh, tab: &tab, nc: &nc, he: he.as_ref(), nghe: Some(&tay_nghe) };
        let _ = tx_viec.send(TinGoi::Xong(goi_ham(&mt, &ten_ham, &tham_so)));
    });
    if let Err(e) = tao {
        if let Some(id) = &id_goi {
            app.autozalo.bo_dang_ky_goi(id);
        }
        return Ok(loi(format!("Không tạo được luồng gọi hàm: {e}")));
    }
    let nhan = rx.recv_timeout(han);
    if !matches!(nhan, Ok(TinGoi::Xong(_))) {
        thoi.store(true, Ordering::SeqCst); // huỷ, hết giờ: luồng chạy hàm không gửi thêm gì
    }
    if let Some(id) = &id_goi {
        app.autozalo.bo_dang_ky_goi(id);
    }
    // syncMessages: ghi lần đồng bộ (xong: kèm hội thoại và tin; lỗi, huỷ, hết giờ: chỉ trạng thái), route trả tóm tắt
    let luu_dong_bo = |trang_thai: &'static str, loi_v: Value, ket_qua: Option<&Value>| -> Result<Value, String> {
        let lan = kho::LanDongBo { bat_dau: luc, ket_thuc: app.he.epoch_ms(), tu_ms, trang_thai, loi: loi_v };
        app.run_locked(|c| kho::luu_dong_bo(c, &lan, ket_qua)).map_err(|e| format!("Không lưu được kết quả đồng bộ: {e}"))
    };
    let ghi_loi_dong_bo = |trang_thai: &'static str, thong_bao: &str| {
        if la_dong_bo {
            if let Err(e) = luu_dong_bo(trang_thai, json!(thong_bao), None) {
                eprintln!("AutoZalo: {e}");
            }
        }
    };
    let ra = match nhan {
        Ok(TinGoi::Xong(Ok(mut v))) => match la_dong_bo.then(|| luu_dong_bo("xong", v["errors"].clone(), Some(&v))) {
            Some(Err(e)) => {
                ghi("loi", None);
                loi(e)
            }
            tom_tat => {
                if let Some(Ok(t)) = tom_tat {
                    v = t;
                }
                ghi("ok", None);
                so_lon_thanh_chuoi(&mut v);
                json!({"ok": true, "ket_qua": v})
            }
        },
        Ok(TinGoi::Xong(Err(e))) => {
            let (thong_bao, ma_loi) = mo_ta_loi_goi(&e, &ten, la_ghi);
            ghi("loi", ma_loi);
            ghi_loi_dong_bo("loi", &thong_bao);
            let mut v = json!({"error": thong_bao});
            if let Some(m) = ma_loi {
                v["ma_loi"] = json!(m);
            }
            v
        }
        Ok(TinGoi::Huy) => {
            ghi("loi", None);
            ghi_loi_dong_bo("huy", "Đã huỷ");
            loi(chua_ro("Đã huỷ".into()))
        }
        Err(RecvTimeoutError::Timeout) => {
            ghi("loi", None);
            let thong_bao = format!("Hết giờ: {} s chưa có kết quả", han.as_secs());
            ghi_loi_dong_bo("loi", &thong_bao);
            loi(chua_ro(thong_bao))
        }
        Err(RecvTimeoutError::Disconnected) => {
            ghi("loi", None);
            ghi_loi_dong_bo("loi", "Lỗi khi chạy hàm");
            loi("Lỗi khi chạy hàm")
        }
    };
    if la_dong_bo {
        app.autozalo.xoa_tien_trinh();
    }
    Ok(ra)
}

/// `{id_goi}` → lời gọi đang chờ trả ngay `{error: "Đã huỷ"}`.
pub fn huy(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let id = p_req(p, "id_goi")?;
    let da_huy = id.as_str().is_some_and(|id| ctx.app.autozalo.huy_goi(id));
    Ok(json!({"ok": true, "da_huy": da_huy}))
}

/// `{since}` → `{events, next, trang_thai}` (bộ đệm 2.000 sự kiện gần nhất, như `flow_poll`).
pub fn poll(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let since = p_get(p, "since")?.as_u64().unwrap_or(0);
    let (ds, next) = ctx.app.autozalo.su_kien_tu(since);
    let events: Vec<Value> = ds
        .into_iter()
        .map(|(so, mut v)| {
            v["so"] = json!(so);
            v
        })
        .collect();
    Ok(json!({"events": events, "next": next, "trang_thai": ctx.app.autozalo.trang_thai().ma(),
              "dong_bo": ctx.app.autozalo.tien_trinh_dong_bo()}))
}

fn conn<'a>(ctx: &'a Ctx) -> Result<&'a rusqlite::Connection, Fail> {
    ctx.conn.ok_or_else(|| Fail::from("RuntimeError: route AutoZalo này cần DB".to_string()))
}

fn sq(e: rusqlite::Error) -> Fail {
    Fail::from(format!("sqlite3.Error: {e}"))
}

/// `{loai?, tu?, gioi_han?}` → sự kiện đã lưu, mới nhất trước (`tu`: chỉ lấy `luc` ≥ tu).
pub fn su_kien_list(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let c = conn(ctx)?;
    let loai = p_get(p, "loai")?.as_str().map(str::to_owned);
    let tu = p_get(p, "tu")?.as_i64().unwrap_or(i64::MIN);
    let gioi_han = p_get(p, "gioi_han")?.as_u64().unwrap_or(200).clamp(1, 2_000) as i64;
    let mut st = c
        .prepare(
            "SELECT id, luc, loai, thread_id, thread_type, tu_uid, tom_tat, du_lieu_json FROM az.su_kien \
             WHERE (?1 IS NULL OR loai = ?1) AND luc >= ?2 ORDER BY id DESC LIMIT ?3",
        )
        .map_err(sq)?;
    let items = st
        .query_map(rusqlite::params![loai, tu, gioi_han], |r| {
            let du_lieu: Option<String> = r.get(7)?;
            Ok(json!({
                "id": r.get::<_, i64>(0)?, "luc": r.get::<_, i64>(1)?, "loai": r.get::<_, String>(2)?,
                "thread_id": r.get::<_, Option<String>>(3)?, "thread_type": r.get::<_, Option<String>>(4)?,
                "tu_uid": r.get::<_, Option<String>>(5)?, "tom_tat": r.get::<_, Option<String>>(6)?,
                "du_lieu": du_lieu.and_then(|s| serde_json::from_str::<Value>(&s).ok()).unwrap_or(Value::Null),
            }))
        })
        .map_err(sq)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(sq)?;
    Ok(json!({"items": items}))
}

/// `{}` → thống kê tin nhận cho dashboard (`thong_ke::thong_ke`, múi giờ của máy) kèm `db.kich_thuoc`: dung lượng
/// autozalo.db cộng file `-wal` nếu có (không đọc được thì `null`).
pub fn thong_ke_route(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let c = conn(ctx)?;
    let lech_phut = chrono::Local::now().offset().local_minus_utc() / 60;
    let mut v = super::thong_ke::thong_ke(c, ctx.app.he.epoch_ms(), lech_phut).map_err(sq)?;
    let duong = ctx.app.az_path.lock().unwrap_or_else(|e| e.into_inner()).clone();
    let kich_thuoc = duong.and_then(|p| {
        let goc = std::fs::metadata(&p).ok()?.len();
        let wal = std::fs::metadata(format!("{}-wal", p.display())).map(|m| m.len()).unwrap_or(0);
        Some(goc + wal)
    });
    v["db"]["kich_thuoc"] = json!(kich_thuoc);
    Ok(v)
}

/// `{}` → xoá hết sự kiện đã lưu.
pub fn su_kien_xoa(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let n = conn(ctx)?.execute("DELETE FROM az.su_kien", []).map_err(sq)?;
    Ok(json!({"ok": true, "da_xoa": n}))
}

/// `{}` → 50 lần đồng bộ từ điện thoại gần nhất và các hội thoại đã đồng bộ (kèm số tin).
pub fn dong_bo_list(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    kho::ds_dong_bo(conn(ctx)?).map_err(sq)
}

/// `{partition, truoc?, so?}` → tin đã đồng bộ của hội thoại, mới nhất trước (`so` mặc định 100, kẹp 1–500; `truoc`: chỉ
/// tin có `ts` nhỏ hơn).
pub fn dong_bo_tin(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let partition = p_req(p, "partition")?;
    let Some(partition) = partition.as_str() else {
        return Ok(loi("partition phải là chuỗi"));
    };
    let truoc = p_get(p, "truoc")?.as_i64();
    let so = p_get(p, "so")?.as_i64().unwrap_or(100).clamp(1, 500);
    kho::tin_dong_bo(conn(ctx)?, partition, truoc, so).map_err(sq)
}

/// `{}` → xoá mọi dữ liệu đồng bộ (`{ok, da_xoa: {lan, hoi_thoai, tin}}`).
pub fn dong_bo_xoa(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    kho::xoa_dong_bo(conn(ctx)?).map_err(sq)
}

/// `{}` → 200 dòng nhật ký gọi mới nhất.
pub fn nhat_ky(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let c = conn(ctx)?;
    let mut st = c
        .prepare("SELECT id, luc, ham, ket_qua, ma_loi, thoi_gian_ms, tham_so_rut_gon FROM az.goi ORDER BY id DESC LIMIT 200")
        .map_err(sq)?;
    let items = st
        .query_map([], |r| {
            Ok(json!({
                "id": r.get::<_, i64>(0)?, "luc": r.get::<_, i64>(1)?, "ham": r.get::<_, String>(2)?,
                "ket_qua": r.get::<_, String>(3)?, "ma_loi": r.get::<_, Option<i64>>(4)?,
                "thoi_gian_ms": r.get::<_, Option<i64>>(5)?, "tham_so_rut_gon": r.get::<_, Option<String>>(6)?,
            }))
        })
        .map_err(sq)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(sq)?;
    Ok(json!({"items": items}))
}

fn cai_dat_json(cd: &CaiDat) -> Value {
    let mut mo_khoa = Map::new();
    let mut nhom = Vec::new();
    for n in NhomKhoa::TAT_CA {
        if matches!(n, NhomKhoa::Doc | NhomKhoa::Chrome) {
            continue;
        }
        mo_khoa.insert(n.ma().into(), json!(cd.mo_khoa.contains(&n)));
        nhom.push(json!({"ma": n.ma(), "nhan": n.nhan()}));
    }
    json!({
        "mo_khoa": mo_khoa,
        "nhom_khoa": nhom,
        "gioi_han": {"moi_giay": cd.moi_giay, "don_toi_da": cd.don_toi_da, "tra_sdt_moi_gio": cd.tra_sdt_moi_gio},
        "chrome": {"shortcut": cd.shortcut.as_ref().map(|p| p.to_string_lossy().into_owned())},
        "luu_su_kien": cd.luu_su_kien,
    })
}

/// `{}` → cài đặt AutoZalo.
pub fn cai_dat_get(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let c = conn(ctx)?;
    Ok(cai_dat_json(&kho::doc_cai_dat(c)))
}

/// `{khoa, gia_tri, xac_nhan?}`: mở khoá nhóm phải gõ đúng tên nhóm (`xac_nhan`); khoá lại thì không cần.
pub fn cai_dat_set(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let khoa = p_req(p, "khoa")?.as_str().unwrap_or("").to_owned();
    let gia_tri = p_req(p, "gia_tri")?;
    let xac_nhan = p_get(p, "xac_nhan")?.as_str().unwrap_or("").to_owned();
    let c = conn(ctx)?;
    let mut cd = kho::doc_cai_dat(c);
    let so_nguyen = |v: &Value| v.as_u64().filter(|n| (1..=1_000_000).contains(n));
    let ghi = match khoa.as_str() {
        k if k.starts_with("mo_khoa.") => {
            let Some(nhom) = NhomKhoa::tu_chuoi(&k["mo_khoa.".len()..]) else {
                return Ok(loi(format!("Không có nhóm khoá {k}")));
            };
            match gia_tri.as_bool() {
                Some(true) => match mo_khoa_nhom(&mut cd, nhom, &xac_nhan) {
                    Ok(()) => json!(true),
                    Err(e) => return Ok(loi(e)),
                },
                Some(false) => {
                    khoa_lai_nhom(&mut cd, nhom);
                    json!(false)
                }
                None => return Ok(loi("mo_khoa.* nhận true/false")),
            }
        }
        "gioi_han.moi_giay" => match gia_tri.as_f64().filter(|x| x.is_finite() && *x > 0.0 && *x <= 1_000_000.0) {
            Some(x) => json!(x),
            None => return Ok(loi("gioi_han.moi_giay phải là số > 0")),
        },
        "gioi_han.don_toi_da" | "gioi_han.tra_sdt_moi_gio" => match so_nguyen(&gia_tri) {
            Some(n) => json!(n),
            None => return Ok(loi(format!("{khoa} phải là số nguyên ≥ 1"))),
        },
        "chrome.shortcut" => match &gia_tri {
            Value::String(s) => json!(s.trim()),
            Value::Null => json!(""),
            _ => return Ok(loi("chrome.shortcut phải là đường dẫn")),
        },
        "luu_su_kien" => match gia_tri.as_bool() {
            Some(b) => json!(b),
            None => return Ok(loi("luu_su_kien nhận true/false")),
        },
        _ => return Ok(loi(format!("Khoá cài đặt không hợp lệ: {khoa}"))),
    };
    kho::ghi_cai_dat(c, &khoa, &ghi).map_err(sq)?;
    let cd = kho::doc_cai_dat(c);
    if khoa.starts_with("gioi_han.") {
        ctx.app.autozalo.cap_nhat_gioi_han(&cd);
    }
    Ok(cai_dat_json(&cd))
}

/// `{}` → kiểm `main` của zca-js ngay (nút Kiểm tra ngay, P4): kết quả không kèm diff; lỗi (mạng, GitHub giới hạn,
/// đang có lần kiểm khác) → `{"error"}`. LOCAL_ONLY: chờ mạng ngoài khoá DB.
pub fn cap_nhat_kiem(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(match cap_nhat::kiem_va_luu(ctx.app, false) {
        Ok(v) => v,
        Err(e) => loi(e),
    })
}

/// `{}` → `{moc, lan_kiem, moi_nhat, cac_lan}` cho khung Cập nhật zca-js.
pub fn cap_nhat_lich_su(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(cap_nhat::lich_su_json(conn(ctx)?, danh_muc()))
}

/// `{}` → lập phiếu port từ kết quả kiểm hiện hành: ghi (đè) `outputs/autozalo_port_<YYMMDD>.md`, trả `{ok, tep}`.
/// Không có file nguồn lệch (chưa kiểm, `main` ở mốc, kết quả của mốc khác) → `{"error"}`.
pub fn phieu_port_route(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let c = conn(ctx)?;
    let moc = danh_muc()["commit"].as_str().unwrap_or_default();
    let Some(kq) = cap_nhat::hien_hanh(c, moc).filter(|v| v["file"].as_array().is_some_and(|a| !a.is_empty())) else {
        return Ok(loi(cap_nhat::LOI_KHONG_CO_THAY_DOI));
    };
    let ngay = ctx.app.he.hom_nay();
    let thu_muc = &ctx.app.paths.out;
    let tep = thu_muc.join(format!("autozalo_port_{}.md", ngay.format("%y%m%d")));
    if let Err(e) = std::fs::create_dir_all(thu_muc).and_then(|_| std::fs::write(&tep, cap_nhat::phieu_port(&kq, ngay))) {
        return Ok(loi(format!("Không ghi được phiếu {}: {e}", tep.display())));
    }
    Ok(json!({"ok": true, "tep": tep.to_string_lossy()}))
}
