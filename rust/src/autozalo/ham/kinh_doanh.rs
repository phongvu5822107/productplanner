//! Hàm đọc cho tài khoản kinh doanh (zca-js `getQuickMessageList.ts`; P3: `getAutoReplyList.ts`, `getBizAccount.ts`,
//! `getCatalogList.ts`, `getListBank.ts`, `getListBankAccount.ts`, `getProductCatalogList.ts`). Ghi (P3 Task 10, khoá
//! mặc định): trả lời tự động, tài khoản ngân hàng, danh mục, sản phẩm, tin nhắn nhanh — không nhận ảnh, xem `BANG`.
use serde_json::{json, Map, Value};
use unicode_normalization::UnicodeNormalization;

use super::chung::{dich_vu, goi_ma_hoa, loai_hoi_thoai, LoaiHoiThoai};
use super::{
    bool_bat_buoc, chuoi_bat_buoc, chuoi_duoc_rong, co_bat_buoc, doi_tuong, doi_tuong_bat_buoc, khac_rong_hoac,
    mot_hay_nhieu_chuoi, so_bat_buoc, so_duoc_0, tham_so_hoac, LoiGoi, MoiTruong,
};
use super::tai_len::{doc_tep, goi_multipart, kiem_anh, phan_tep, url_co_params};
use crate::autozalo::mo_hinh::la_truthy;

/// `getQuickMessageList()`: GET `${quick_message}/api/quickmessage/list`, `{version: 0, lang: 0, imei}`.
pub fn get_quick_message_list(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/quickmessage/list", dich_vu(mt.nc, "quick_message")?);
    let ts = json!({"version": 0, "lang": 0, "imei": mt.nc.imei});
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getAutoReplyList()`: GET `${auto_reply}/api/autoreply/list`, `{version: 0, cliLang}`.
pub fn get_auto_reply_list(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/autoreply/list", dich_vu(mt.nc, "auto_reply")?);
    let ts = json!({"version": 0, "cliLang": mt.nc.language});
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getBizAccount(friendId)`: POST `${profile}/api/social/friend/get-bizacc`, `{fid}`; một request (R8).
pub fn get_biz_account(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/social/friend/get-bizacc", dich_vu(mt.nc, "profile")?);
    let ts = json!({"fid": chuoi_bat_buoc(p, "friendId")?});
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getCatalogList(payload?)`: POST `${catalog}/api/prodcatalog/catalog/list`,
/// `{version_list_catalog: 0, limit ?? 20, last_product_id: lastProductId ?? -1, page ?? 0}`.
pub fn get_catalog_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong(p, "payload")?;
    let ts = json!({
        "version_list_catalog": 0,
        "limit": khac_rong_hoac(&tt, "limit", json!(20)),
        "last_product_id": khac_rong_hoac(&tt, "lastProductId", json!(-1)),
        "page": khac_rong_hoac(&tt, "page", json!(0)),
    });
    let url = format!("{}/api/prodcatalog/catalog/list", dich_vu(mt.nc, "catalog")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getListBank()`: GET `${zimsg}/api/transfer/conf`, tham số `{}`.
pub fn get_list_bank(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/transfer/conf", dich_vu(mt.nc, "zimsg")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({})), true)?)
}

/// `getListBankAccount(page = 0, limit = 20)`: GET `${zimsg}/api/transfer/list`.
pub fn get_list_bank_account(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/transfer/list", dich_vu(mt.nc, "zimsg")?);
    let ts = json!({"page": tham_so_hoac(p, "page", json!(0)), "limit": tham_so_hoac(p, "limit", json!(20))});
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getProductCatalogList(payload)`: POST `${catalog}/api/prodcatalog/product/list`, `{catalog_id, limit ?? 100,
/// version_catalog ?? 0, last_product_id ?? -1, page ?? 0}`. Thiếu `payload.catalogId` → lỗi tham số.
pub fn get_product_catalog_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong(p, "payload")?;
    let ts = json!({
        "catalog_id": chuoi_bat_buoc(&tt, "catalogId")?,
        "limit": khac_rong_hoac(&tt, "limit", json!(100)),
        "version_catalog": khac_rong_hoac(&tt, "versionCatalog", json!(0)),
        "last_product_id": khac_rong_hoac(&tt, "lastProductId", json!(-1)),
        "page": khac_rong_hoac(&tt, "page", json!(0)),
    });
    let url = format!("{}/api/prodcatalog/product/list", dich_vu(mt.nc, "catalog")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

// P3 Task 10: ghi kinh doanh không có ảnh (khoá mặc định).

/// `${dich_vu}<duong_dan>`: GET (tham số trong URL) hoặc POST (tham số trong body).
fn ghi(mt: &MoiTruong, dv: &str, method: &'static str, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, dv)?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, method, Some(&ts), true)?)
}

/// Tham số của createAutoReply/updateAutoReply (`id` chỉ có khi sửa): `uids` chỉ giữ khi phạm vi là bạn bè chọn riêng
/// (2) hoặc trừ ra (3), còn lại là `[]`.
fn tham_so_tra_loi_tu_dong(mt: &MoiTruong, tt: &Value, id: Option<Value>) -> Result<Value, LoiGoi> {
    let pham_vi = so_duoc_0(tt, "scope")?;
    let pv = pham_vi.as_f64().filter(|x| [0.0, 1.0, 2.0, 3.0].contains(x)).ok_or_else(|| {
        LoiGoi::ThamSo("scope phải là 0 (mọi người), 1 (người lạ), 2 (bạn bè chọn riêng) hoặc 3 (bạn bè trừ ra)".into())
    })?;
    let uids = if pv == 2.0 || pv == 3.0 { json!(mot_hay_nhieu_chuoi(tt, "uids")?) } else { json!([]) };
    let mut ts = Map::new();
    ts.insert("cliLang".into(), json!(mt.nc.language));
    if let Some(id) = id {
        ts.insert("id".into(), id);
    }
    ts.insert("enable".into(), json!(bool_bat_buoc(tt, "isEnable")?));
    ts.insert("content".into(), json!(chuoi_duoc_rong(tt, "content")?));
    ts.insert("startTime".into(), so_duoc_0(tt, "startTime")?);
    ts.insert("endTime".into(), so_duoc_0(tt, "endTime")?);
    ts.insert("recurrence".into(), json!(["RRULE:FREQ=DAILY;"]));
    ts.insert("scope".into(), pham_vi);
    ts.insert("uids".into(), uids);
    Ok(Value::Object(ts))
}

/// `createAutoReply(payload)`: POST `${auto_reply}/api/autoreply/create`.
pub fn create_auto_reply(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = tham_so_tra_loi_tu_dong(mt, &tt, None)?;
    ghi(mt, "auto_reply", "POST", "/api/autoreply/create", ts)
}

/// `updateAutoReply(payload)`: POST `${auto_reply}/api/autoreply/update`.
pub fn update_auto_reply(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let id = so_bat_buoc(&tt, "id")?;
    let ts = tham_so_tra_loi_tu_dong(mt, &tt, Some(id))?;
    ghi(mt, "auto_reply", "POST", "/api/autoreply/update", ts)
}

/// `deleteAutoReply(id)`: POST `${auto_reply}/api/autoreply/delete`.
pub fn delete_auto_reply(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"cliLang": mt.nc.language, "id": so_bat_buoc(p, "id")?});
    ghi(mt, "auto_reply", "POST", "/api/autoreply/delete", ts)
}

/// `normalizeHolderName` của zca-js: bỏ dấu (NFD, bỏ dấu kết hợp U+0300–U+036F), đ/Đ → d, viết hoa, mỗi cụm ký tự
/// ngoài A–Z/0–9 thành một dấu cách, cắt hai đầu; rỗng hoặc ngắn hơn 5 ký tự → không có (zca-js bỏ `holder_name`).
fn chuan_hoa_ten_chu_tk(ten: &str) -> Option<String> {
    let bo_dau: String = ten
        .nfd()
        .filter(|c| !('\u{300}'..='\u{36f}').contains(c))
        .map(|c| if c == 'đ' || c == 'Đ' { 'd' } else { c })
        .collect();
    let mut ra = String::new();
    let mut trong_cum = false;
    for c in bo_dau.to_uppercase().chars() {
        if c.is_ascii_uppercase() || c.is_ascii_digit() {
            ra.push(c);
            trong_cum = false;
        } else if !trong_cum {
            ra.push(' ');
            trong_cum = true;
        }
    }
    let ra = ra.trim();
    (ra.len() >= 5).then(|| ra.to_owned())
}

/// Tham số của createBankAccount/updateBankAccount (`account_id` chỉ có khi sửa).
fn tham_so_tai_khoan(mt: &MoiTruong, tt: &Value, account_id: Option<Value>) -> Result<Value, LoiGoi> {
    let mut ts = Map::new();
    if let Some(id) = account_id {
        ts.insert("account_id".into(), id);
    }
    ts.insert("bin".into(), so_bat_buoc(tt, "binBank")?);
    ts.insert("bank_number".into(), json!(chuoi_bat_buoc(tt, "numAccBank")?));
    if let Some(ten) = chuan_hoa_ten_chu_tk(&chuoi_duoc_rong(tt, "nameAccBank")?) {
        ts.insert("holder_name".into(), json!(ten));
    }
    ts.insert("language".into(), json!(mt.nc.language));
    Ok(Value::Object(ts))
}

/// `createBankAccount(payload)`: POST `${zimsg}/api/transfer/create`.
pub fn create_bank_account(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = tham_so_tai_khoan(mt, &tt, None)?;
    ghi(mt, "zimsg", "POST", "/api/transfer/create", ts)
}

/// `updateBankAccount(payload)`: POST `${zimsg}/api/transfer/update`.
pub fn update_bank_account(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let id = so_bat_buoc(&tt, "accountId")?;
    let ts = tham_so_tai_khoan(mt, &tt, Some(id))?;
    ghi(mt, "zimsg", "POST", "/api/transfer/update", ts)
}

/// `deleteBankAccount(payload)`: POST `${zimsg}/api/transfer/delete`.
pub fn delete_bank_account(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = json!({
        "account_id": so_bat_buoc(&tt, "accountId")?,
        "is_default": bool_bat_buoc(&tt, "isDefault")?,
        "language": mt.nc.language,
    });
    ghi(mt, "zimsg", "POST", "/api/transfer/delete", ts)
}

/// `createCatalog(catalogName)`: POST `${catalog}/api/prodcatalog/catalog/create`, không ảnh (`catalog_photo: ""`).
pub fn create_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"catalog_name": chuoi_duoc_rong(p, "catalogName")?, "catalog_photo": ""});
    ghi(mt, "catalog", "POST", "/api/prodcatalog/catalog/create", ts)
}

/// `updateCatalog(payload)`: POST `${catalog}/api/prodcatalog/catalog/update`, không ảnh.
pub fn update_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = json!({
        "catalog_id": chuoi_bat_buoc(&tt, "catalogId")?,
        "catalog_name": chuoi_duoc_rong(&tt, "catalogName")?,
        "catalog_photo": "",
    });
    ghi(mt, "catalog", "POST", "/api/prodcatalog/catalog/update", ts)
}

/// `deleteCatalog(catalogId)`: POST `${catalog}/api/prodcatalog/catalog/delete`.
pub fn delete_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi(mt, "catalog", "POST", "/api/prodcatalog/catalog/delete", json!({"catalog_id": chuoi_bat_buoc(p, "catalogId")?}))
}

/// `registerCatalog(enable)`: POST `${catalog}/api/prodcatalog/catalog/register`, `enable` 1/0.
pub fn register_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let bat = co_bat_buoc(p, "enable")?;
    ghi(mt, "catalog", "POST", "/api/prodcatalog/catalog/register", json!({"enable": i32::from(bat)}))
}

/// `product_photos` của sản phẩm: URL ảnh đã tải lên (uploadProductPhoto), tối đa 5. `files` (tệp để zca-js tự tải)
/// không nhận: zca-js 7d514b9 bỏ qua `files` khác rỗng (lỗi `length == 0`), ở đây báo rõ thay vì lặng lẽ bỏ.
fn anh_san_pham(tt: &Value) -> Result<Value, LoiGoi> {
    if tt.get("files").is_some_and(|f| f.as_array().map_or(la_truthy(f), |a| !a.is_empty())) {
        return Err(LoiGoi::ThamSo(
            "Chưa nhận files: tải ảnh bằng uploadProductPhoto rồi truyền URL vào product_photos".into(),
        ));
    }
    let anh = match tt.get("product_photos") {
        Some(v) if !la_truthy(v) => json!([]),
        None => json!([]),
        Some(v @ Value::Array(a)) if a.iter().all(Value::is_string) => v.clone(),
        Some(_) => return Err(LoiGoi::ThamSo("product_photos phải là mảng URL ảnh".into())),
    };
    if anh.as_array().is_some_and(|a| a.len() > 5) {
        return Err(LoiGoi::ThamSo("Maximum 5 media files are allowed".into()));
    }
    Ok(anh)
}

/// Tham số của createProductCatalog/updateProductCatalog: `product_id` chỉ có khi sửa; `create_time` là
/// `Date.now()` khi tạo, `payload.createTime` khi sửa.
fn tham_so_san_pham(tt: &Value, product_id: Option<String>, tao_luc: Value) -> Result<Value, LoiGoi> {
    let mut ts = Map::new();
    if let Some(id) = product_id {
        ts.insert("product_id".into(), json!(id));
    }
    ts.insert("product_name".into(), json!(chuoi_duoc_rong(tt, "productName")?));
    ts.insert("price".into(), json!(chuoi_duoc_rong(tt, "price")?));
    ts.insert("description".into(), json!(chuoi_duoc_rong(tt, "description")?));
    ts.insert("product_photos".into(), anh_san_pham(tt)?);
    ts.insert("catalog_id".into(), json!(chuoi_bat_buoc(tt, "catalogId")?));
    ts.insert("currency_unit".into(), json!("₫"));
    ts.insert("create_time".into(), tao_luc);
    Ok(Value::Object(ts))
}

/// `createProductCatalog(payload)`: POST `${catalog}/api/prodcatalog/product/create`.
pub fn create_product_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = tham_so_san_pham(&tt, None, json!(mt.he.epoch_ms()))?;
    ghi(mt, "catalog", "POST", "/api/prodcatalog/product/create", ts)
}

/// `updateProductCatalog(payload)`: POST `${catalog}/api/prodcatalog/product/update`.
pub fn update_product_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let id = chuoi_bat_buoc(&tt, "productId")?;
    let tao_luc = so_duoc_0(&tt, "createTime")?;
    let ts = tham_so_san_pham(&tt, Some(id), tao_luc)?;
    ghi(mt, "catalog", "POST", "/api/prodcatalog/product/update", ts)
}

/// `deleteProductCatalog(payload)`: POST `${catalog}/api/prodcatalog/product/mdelete`, một hay nhiều sản phẩm.
pub fn delete_product_catalog(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = json!({"product_ids": mot_hay_nhieu_chuoi(&tt, "productIds")?, "catalog_id": chuoi_bat_buoc(&tt, "catalogId")?});
    ghi(mt, "catalog", "POST", "/api/prodcatalog/product/mdelete", ts)
}

/// Tin nhắn nhanh chỉ có chữ (`type: 0`): `media` (ảnh zca-js tự tải lên) chưa nhận.
fn khong_anh_tin_nhanh(tt: &Value) -> Result<(), LoiGoi> {
    if tt.get("media").is_some_and(la_truthy) {
        return Err(LoiGoi::ThamSo("Tin nhắn nhanh có ảnh (media) chưa hỗ trợ: chỉ nhận keyword và title".into()));
    }
    Ok(())
}

/// `addQuickMessage(addPayload)`: GET `${quick_message}/api/quickmessage/create`, chỉ chữ.
pub fn add_quick_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "addPayload")?;
    khong_anh_tin_nhanh(&tt)?;
    let ts = json!({
        "keyword": chuoi_bat_buoc(&tt, "keyword")?,
        "message": {"title": chuoi_duoc_rong(&tt, "title")?, "params": ""},
        "type": 0,
        "imei": mt.nc.imei,
    });
    ghi(mt, "quick_message", "GET", "/api/quickmessage/create", ts)
}

/// `removeQuickMessage(itemIds)`: GET `${quick_message}/api/quickmessage/delete`, một số hay mảng số khác rỗng.
pub fn remove_quick_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ids = match p.get("itemIds") {
        Some(v @ Value::Number(_)) => json!([v]),
        Some(v @ Value::Array(a)) if !a.is_empty() && a.iter().all(Value::is_number) => v.clone(),
        _ => return Err(LoiGoi::ThamSo("itemIds phải là số hoặc mảng số khác rỗng".into())),
    };
    ghi(mt, "quick_message", "GET", "/api/quickmessage/delete", json!({"itemIds": ids}))
}

/// `updateQuickMessage(updatePayload, itemId)`: GET `${quick_message}/api/quickmessage/update`, chỉ chữ.
pub fn update_quick_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "updatePayload")?;
    khong_anh_tin_nhanh(&tt)?;
    let ts = json!({
        "itemId": so_bat_buoc(p, "itemId")?,
        "keyword": chuoi_bat_buoc(&tt, "keyword")?,
        "message": {"title": chuoi_duoc_rong(&tt, "title")?, "params": ""},
        "type": 0,
    });
    ghi(mt, "quick_message", "GET", "/api/quickmessage/update", ts)
}

/// `sendBankCard(payload, threadId, type = User)` (Gửi tin, khoá cứng; P3 Task 11): POST `${zimsg}/api/transfer/card`.
/// `nameAccBank` viết hoa như `toUpperCase` của JS, thiếu hoặc rỗng → "---".
pub fn send_bank_card(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ten = match tt.get("nameAccBank") {
        None | Some(Value::Null) => String::new(),
        Some(Value::String(s)) => s.to_uppercase(),
        Some(_) => return Err(LoiGoi::ThamSo("nameAccBank phải là chuỗi".into())),
    };
    let bay_gio = mt.he.epoch_ms();
    let ts = json!({
        "binBank": so_bat_buoc(&tt, "binBank")?,
        "numAccBank": chuoi_bat_buoc(&tt, "numAccBank")?,
        "nameAccBank": if ten.is_empty() { "---".to_owned() } else { ten },
        "cliMsgId": bay_gio.to_string(),
        "tsMsg": bay_gio,
        "destUid": chuoi_bat_buoc(p, "threadId")?,
        "destType": i32::from(loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom),
    });
    ghi(mt, "zimsg", "POST", "/api/transfer/card", ts)
}

/// `uploadProductPhoto` (P3 Task 12; chữ ký ghi đè `file: AttachmentSource`, R3): POST multipart
/// `${file}/api/product/upload/photo` (params trong URL), phần `chunkContent` tên "undefined",
/// `application/octet-stream` như zca-js. `toid` (send2me_id của loginInfo) phiên AutoZalo không có nên bỏ, như zca-js
/// khi loginInfo rỗng.
pub fn upload_product_photo(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tep = doc_tep(p, "file")?;
    kiem_anh(mt.nc, &tep)?;
    let bay_gio = mt.he.epoch_ms();
    let ts = json!({
        "totalChunk": 1,
        "fileName": format!("Base64_Img_Picker_{bay_gio}.jpg"),
        "clientId": bay_gio,
        "totalSize": tep.du_lieu.len(),
        "imei": mt.nc.imei,
        "chunkId": 1,
        "featureId": 1,
    });
    let url = url_co_params(mt, "file", "/api/product/upload/photo", &ts)?;
    Ok(goi_multipart(mt, url, vec![phan_tep("chunkContent", "undefined", "application/octet-stream", tep.du_lieu)])?)
}
