//! Hàm đọc cho tài khoản kinh doanh (zca-js `getQuickMessageList.ts`; P3: `getAutoReplyList.ts`, `getBizAccount.ts`,
//! `getCatalogList.ts`, `getListBank.ts`, `getListBankAccount.ts`, `getProductCatalogList.ts`).
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_ma_hoa};
use super::{chuoi_bat_buoc, doi_tuong, khac_rong_hoac, tham_so_hoac, LoiGoi, MoiTruong};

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
