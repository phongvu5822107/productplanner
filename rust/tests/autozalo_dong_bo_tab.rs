//! libzproto trong tab (autozalo::dong_bo_tab, P5): Rust dựng biểu thức gọi `__azZproto` trong isolated world và kiểm
//! chặt giá trị trả về; khoá riêng và `sessionRecord` ở lại trong tab. libzproto của Zalo không có trong repo nên
//! `zproto.js` thật chỉ chạy ở nghiệm thu; ở đây ChromeGia trả kết quả thay cho tab.
mod common;

use common::ChromeGia;
use productplanner::autozalo::cdp::KenhChrome;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::dong_bo_tab::{
    dong_lan, giai_lo, khoa_tam, mo_lan, nap, ten_worker, tim_worker, NguonHtml, JS_ZPROTO, LOI_LIBZPROTO,
    LOI_TAI_LAI_GIUA_CHUNG,
};
use productplanner::autozalo::vanchuyen::LOI_DONG_TAB;
use serde_json::{json, Value};

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn bieu_thuc(p: &Value) -> &str {
    p["expression"].as_str().unwrap_or("")
}

/// Các biểu thức `Runtime.evaluate` đã chạy, theo thứ tự.
fn cac_bieu_thuc(c: &ChromeGia) -> Vec<String> {
    c.da_goi().into_iter().filter(|(_, m, _)| m == "Runtime.evaluate").map(|(_, _, p)| bieu_thuc(&p).to_owned()).collect()
}

/// Tab Zalo (isolated world 5) mà mọi `Runtime.evaluate` trả `gia_tri`.
fn tab_tra(gia_tri: Value) -> ChromeGia {
    let c = ChromeGia::tab_zalo();
    c.tra_loi("Runtime.evaluate", Ok(json!({"result": {"type": "object", "value": gia_tri}})));
    c
}

/// HTML của frame chính F1 (`Page.getResourceTree` + `Page.getResourceContent`).
fn co_html(c: &ChromeGia, html: &str) {
    c.tra_loi(
        "Page.getResourceTree",
        Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}, "resources": [
            {"url": "https://zalo-chat-static.zadn.vn/v1/main.0123abcd.js", "type": "Script"}]}})),
    );
    let html = html.to_owned();
    c.tra_loi_khi(
        "Page.getResourceContent",
        |p| p["frameId"] == "F1" && p["url"] == "https://chat.zalo.me/",
        Ok(json!({"content": html, "base64Encoded": false})),
    );
}

fn vi_tri(c: &ChromeGia, method: &str) -> usize {
    c.da_goi().iter().position(|(_, m, _)| m == method).unwrap_or_else(|| panic!("không gọi {method}"))
}

#[test]
fn ten_worker_tu_html() {
    let html = r#"<!DOCTYPE html><html><head><link rel="preload" href="/sync-v2-worker.9f3ab1.js" as="worker"></head></html>"#;
    assert_eq!(ten_worker(html).as_deref(), Some("sync-v2-worker.9f3ab1.js"));
    // chỗ khớp đầu tiên, như `html.match(/sync-v2-worker\.[0-9a-f]+\.js/)[0]`
    assert_eq!(ten_worker("a sync-v2-worker.0a.js b sync-v2-worker.1b.js").as_deref(), Some("sync-v2-worker.0a.js"));
    assert_eq!(ten_worker(r#"src="https://chat.zalo.me/sync-v2-worker.ab12.js?v=2""#).as_deref(), Some("sync-v2-worker.ab12.js"));
    for khong in [
        "",
        "<html></html>",
        "sync-v2-worker..js",
        "sync-v2-worker.AB12.js",
        "sync-v2-worker.ab12.mjs",
        "sync-v1-worker.ab12.js",
        "sync-v2-worker-ab12.js",
    ] {
        assert_eq!(ten_worker(khong), None, "{khong}");
    }
}

#[test]
fn nap_doc_html_roi_chay_js() {
    let c = tab_tra(json!({}));
    co_html(&c, r#"<html><script>self.__w = "sync-v2-worker.ab12.js";</script></html>"#);
    nap(&c, &tab()).unwrap();

    let goi = c.da_goi();
    let (i_chay, (phien, _, p)) = goi.iter().enumerate().find(|(_, (_, m, _))| m == "Runtime.evaluate").unwrap();
    assert!(vi_tri(&c, "Page.getResourceContent") < i_chay, "đọc HTML trước rồi mới chạy JS: {goi:?}");
    // như mọi lời gọi trong tab: kiểm URL tab → đánh thức → chạy
    assert!(vi_tri(&c, "Target.getTargetInfo") < vi_tri(&c, "Page.setWebLifecycleState"));
    assert!(vi_tri(&c, "Page.setWebLifecycleState") < i_chay);
    assert_eq!(phien.as_deref(), Some("S-ZALO"));
    assert_eq!(
        (p["contextId"].clone(), p["awaitPromise"].clone(), p["returnByValue"].clone()),
        (json!(5), json!(true), json!(true))
    );
    let bt = bieu_thuc(p);
    assert!(bt.contains(JS_ZPROTO), "biểu thức phải nhúng nguyên zproto.js");
    assert!(bt.contains(r#""https://chat.zalo.me/sync-v2-worker.ab12.js""#));
    assert!(bt.starts_with("(async () => { if (!globalThis.__azZproto) {"), "{}", &bt[..80]);
    assert!(
        bt.ends_with(r#"} return await __azZproto.nap("https://chat.zalo.me/sync-v2-worker.ab12.js"); })()"#),
        "{}",
        &bt[bt.len() - 120..]
    );
    assert_eq!(cac_bieu_thuc(&c).len(), 1);

    // nap chỉ nhận `{}`
    for la in [json!({"ok": true}), json!(null), json!({"loi": 1})] {
        let c = tab_tra(la.clone());
        co_html(&c, "sync-v2-worker.ab12.js");
        assert!(nap(&c, &tab()).is_err(), "{la}");
    }
}

/// Các biểu thức gọi `__azZproto` đã chạy (không tính lần đọc HTML trong tab).
fn cac_lenh_zproto(c: &ChromeGia) -> Vec<String> {
    cac_bieu_thuc(c).into_iter().filter(|b| b.contains("__azZproto")).collect()
}

/// Tab mà biểu thức đọc HTML (`outerHTML`) trả `html`, lệnh `__azZproto` trả `{}`; `Page.getResourceContent` của frame
/// chính hỏng như khi Chrome không giữ HTML trong cache (`Cache-Control: no-store`).
fn tab_khong_cache(html: Value) -> ChromeGia {
    let c = tab_tra(json!({}));
    c.tra_loi("Page.getResourceTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}, "resources": []}})));
    c.tra_loi("Page.getResourceContent", Err("CDP Page.getResourceContent: Content unavailable. Resource was not cached (-32000)".into()));
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("outerHTML"), Ok(json!({"result": {"type": "string", "value": html}})));
    c
}

#[test]
fn nap_doc_html_trong_tab_khi_khong_co_cache() {
    let c = tab_khong_cache(json!(r#"<html><head><link rel="prefetch" href="/sync-v2-worker.cd34.js"></head><body>…</body></html>"#));
    assert_eq!(tim_worker(&c, &tab()).unwrap(), ("sync-v2-worker.cd34.js".to_owned(), NguonHtml::Dom));
    let c = tab_khong_cache(json!(r#"<html><head><link rel="prefetch" href="/sync-v2-worker.cd34.js"></head><body>…</body></html>"#));
    nap(&c, &tab()).unwrap();
    let bt = cac_bieu_thuc(&c);
    assert_eq!(bt.len(), 2, "đọc HTML trong tab rồi mới chạy zproto.js: {bt:?}");
    // đọc HTML qua isolated world (như mọi lời gọi trong tab), chỉ khi trang đúng là chat.zalo.me
    assert!(bt[0].contains("document.documentElement.outerHTML") && bt[0].contains(r#"location.origin === "https://chat.zalo.me""#), "{}", bt[0]);
    assert!(!bt[0].contains("__azZproto"));
    assert!(bt[1].ends_with(r#"} return await __azZproto.nap("https://chat.zalo.me/sync-v2-worker.cd34.js"); })()"#));
    let ctx: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Runtime.evaluate").map(|(_, _, p)| p["contextId"].clone()).collect();
    assert_eq!(ctx, vec![json!(5), json!(5)]);
    assert!(vi_tri(&c, "Page.getResourceContent") < vi_tri(&c, "Runtime.evaluate"), "thử cache trước");

    // HTML trong cache có mà không có tên worker → cũng tìm trong tab
    let c = tab_khong_cache(json!("<html>sync-v2-worker.ef56.js</html>"));
    co_html(&c, "<html><p>bản HTML không có tên worker</p></html>");
    assert_eq!(tim_worker(&c, &tab()).unwrap(), ("sync-v2-worker.ef56.js".to_owned(), NguonHtml::Dom));

    // cache có tên worker → không đọc trong tab
    let c = tab_tra(json!({}));
    co_html(&c, "<html>sync-v2-worker.ab12.js</html>");
    assert_eq!(tim_worker(&c, &tab()).unwrap(), ("sync-v2-worker.ab12.js".to_owned(), NguonHtml::Cache));
    assert!(cac_bieu_thuc(&c).is_empty());

    // cả hai đều không được: lỗi như cũ, không chạy zproto.js
    let c = tab_khong_cache(Value::Null); // trang đang hiện chưa phải chat.zalo.me
    assert_eq!(nap(&c, &tab()).unwrap_err(), "Không đọc được HTML của tab Zalo");
    assert!(cac_lenh_zproto(&c).is_empty());
    let c = tab_khong_cache(json!("<html>không có</html>"));
    let e = nap(&c, &tab()).unwrap_err();
    assert!(e.starts_with(&format!("{LOI_LIBZPROTO}: ")) && e.contains("sync-v2-worker"), "{e}");
    assert!(cac_lenh_zproto(&c).is_empty());
}

#[test]
fn mo_lan_chi_nhan_khoa_cong_khai() {
    let c = tab_tra(json!({"ik": "BQECAw=="}));
    assert_eq!(mo_lan(&c, &tab(), "lan-1").unwrap(), "BQECAw==");
    assert!(cac_bieu_thuc(&c)[0].ends_with(r#"} return await __azZproto.moLan("lan-1"); })()"#));
    let c = tab_tra(json!({"ek": "BAUG"}));
    assert_eq!(khoa_tam(&c, &tab(), "lan-1", "S0ync1d").unwrap(), "BAUG");
    assert!(cac_bieu_thuc(&c)[0].ends_with(r#"} return await __azZproto.khoaTam("lan-1", "S0ync1d"); })()"#));

    // khoá thừa, sai kiểu, sai khoá, không phải base64 → Err, và lỗi không mang giá trị tab trả
    for la in [
        json!({"ik": "BQECAw==", "rieng": "QklNQVQ="}),
        json!({"ik": "BQECAw==", "loi": "QklNQVQ="}),
        json!({"ik": 5}),
        json!({"ik": ["BQECAw=="]}),
        json!({"ik": ""}),
        json!({"ik": "QklNQVQ khác base64"}),
        json!({"ek": "BQECAw=="}),
        json!({}),
        json!(null),
        json!("BQECAw=="),
        json!([{"ik": "BQECAw=="}]),
        json!({"loi": 5}),
    ] {
        let c = tab_tra(la.clone());
        let e = mo_lan(&c, &tab(), "lan-1").unwrap_err();
        assert!(!e.contains("QklNQVQ") && !e.contains("BQECAw"), "{la} → lỗi lộ giá trị: {e}");
    }
    for la in [json!({"ik": "BAUG"}), json!({"ek": "BAUG", "khoa_rieng": "QklNQVQ="}), json!({"ek": null})] {
        let c = tab_tra(la.clone());
        let e = khoa_tam(&c, &tab(), "lan-1", "s").unwrap_err();
        assert!(!e.contains("QklNQVQ") && !e.contains("BAUG"), "{la} → {e}");
    }

    // tab đã đóng: không chạy gì
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Err("No target with given id found (-32602)".into()));
    assert_eq!(mo_lan(&c, &tab(), "lan-1").unwrap_err(), LOI_DONG_TAB);
    assert!(cac_bieu_thuc(&c).is_empty());
}

#[test]
fn giai_lo_tra_ban_ro() {
    let c = tab_tra(json!({"ban_ro": ["AAEC", "", "/w=="]}));
    let url = "https://f21-org.zdn.vn/sync/lo-1.bin?tk=x&e=1";
    let ban_ro = giai_lo(&c, &tab(), "lan-1", "S0ync1d", url, true).unwrap();
    assert_eq!(ban_ro, vec![vec![0, 1, 2], vec![], vec![0xff]]);
    assert!(cac_bieu_thuc(&c)[0].ends_with(
        r#"} return await __azZproto.giaiLo("lan-1", "S0ync1d", "https://f21-org.zdn.vn/sync/lo-1.bin?tk=x&e=1", true); })()"#
    ));

    let c = tab_tra(json!({"ban_ro": []}));
    assert_eq!(giai_lo(&c, &tab(), "lan-1", "s", "https://x/2", false).unwrap(), Vec::<Vec<u8>>::new());
    assert!(cac_bieu_thuc(&c)[0].contains(r#"__azZproto.giaiLo("lan-1", "s", "https://x/2", false)"#));
    // đối số là chuỗi JSON: không chèn được code vào biểu thức
    giai_lo(&c, &tab(), "lan-1", "s", r#"https://x/"); alert(1); //"#, false).unwrap();
    assert!(cac_bieu_thuc(&c)[1].contains(r#"__azZproto.giaiLo("lan-1", "s", "https://x/\"); alert(1); //", false)"#));

    for la in [
        json!({"ban_ro": ["AAEC", 5]}),
        json!({"ban_ro": "AAEC"}),
        json!({"ban_ro": ["AAEC"], "khoa": "QklNQVQ="}),
        json!({"ban_ro": ["AAEC"], "session_record": ["QklNQVQ="]}),
        json!({"ban_ro": ["@@"]}),
        json!({"ban_ro": null}),
        json!({"ban_ro": [["AAEC"]]}),
        json!({"ban_ro": [{"b64": "AAEC"}]}),
    ] {
        let c = tab_tra(la.clone());
        let e = giai_lo(&c, &tab(), "lan-1", "s", "https://x/1", true).unwrap_err();
        assert!(!e.contains("QklNQVQ"), "{la} → {e}");
    }
}

#[test]
fn giai_lo_mat_lan_bao_tai_lai() {
    let c = tab_tra(json!({"loi": "mat_lan"}));
    assert_eq!(giai_lo(&c, &tab(), "lan-1", "s", "https://x/1", false).unwrap_err(), LOI_TAI_LAI_GIUA_CHUNG);
    assert_eq!(giai_lo(&c, &tab(), "lan-1", "s", "https://x/1", true).unwrap_err(), LOI_TAI_LAI_GIUA_CHUNG);
    assert_eq!(mo_lan(&c, &tab(), "lan-1").unwrap_err(), LOI_TAI_LAI_GIUA_CHUNG);
    assert_eq!(khoa_tam(&c, &tab(), "lan-1", "s").unwrap_err(), LOI_TAI_LAI_GIUA_CHUNG);

    // lỗi khác của tab giữ nguyên chữ
    let c = tab_tra(json!({"loi": "Điện thoại chưa gửi khoá để giải dữ liệu đồng bộ"}));
    assert_eq!(
        giai_lo(&c, &tab(), "lan-1", "s", "https://x/1", false).unwrap_err(),
        "Điện thoại chưa gửi khoá để giải dữ liệu đồng bộ"
    );

    // tab tải lại: context cũ mất → tạo isolated world mới, chạy lại một lần; world mới tự nạp zproto.js nhưng
    // không còn lần đồng bộ → mat_lan
    let c = ChromeGia::tab_zalo();
    c.dat_the_gioi("S-ZALO", Some(4));
    c.tra_loi_khi(
        "Runtime.evaluate",
        |p| p["contextId"] == 4,
        Err("CDP Runtime.evaluate: Cannot find context with specified id (-32000)".into()),
    );
    c.tra_loi_khi("Runtime.evaluate", |p| p["contextId"] == 5, Ok(json!({"result": {"type": "object", "value": {"loi": "mat_lan"}}})));
    assert_eq!(giai_lo(&c, &tab(), "lan-1", "s", "https://x/1", true).unwrap_err(), LOI_TAI_LAI_GIUA_CHUNG);
    let bt = cac_bieu_thuc(&c);
    assert_eq!(bt.len(), 2);
    assert!(bt[1].contains(JS_ZPROTO));

    // tab tải lại đúng lúc lời gọi đang chạy (Chrome 158 báo "Inspected target navigated or closed", có bản báo context
    // bị huỷ) → cũng là tải lại giữa chừng, không chạy lại
    for loi_cdp in [
        "CDP Runtime.evaluate: Inspected target navigated or closed (-32000)",
        "CDP Runtime.evaluate: Execution context was destroyed. (-32000)",
    ] {
        let c = ChromeGia::tab_zalo();
        c.tra_loi("Runtime.evaluate", Err(loi_cdp.into()));
        assert_eq!(giai_lo(&c, &tab(), "lan-1", "s", "https://x/1", true).unwrap_err(), LOI_TAI_LAI_GIUA_CHUNG, "{loi_cdp}");
        assert_eq!(cac_bieu_thuc(&c).len(), 1);
    }
    // lỗi CDP khác giữ nguyên
    let c = ChromeGia::tab_zalo();
    c.tra_loi("Runtime.evaluate", Err("CDP Runtime.evaluate: hết giờ sau 60000 ms".into()));
    assert_eq!(khoa_tam(&c, &tab(), "lan-1", "s").unwrap_err(), "CDP Runtime.evaluate: hết giờ sau 60000 ms");
}

#[test]
fn libzproto_khong_khop_bao_ro() {
    let c = tab_tra(json!({"loi": "khong_khop: thiếu export zprotoSync2DecryptMessage"}));
    co_html(&c, r#"<script src="/sync-v2-worker.ab12.js"></script>"#);
    assert_eq!(nap(&c, &tab()).unwrap_err(), format!("{LOI_LIBZPROTO}: thiếu export zprotoSync2DecryptMessage"));
    let c = tab_tra(json!({"loi": "khong_khop"}));
    co_html(&c, "sync-v2-worker.ab12.js");
    assert_eq!(nap(&c, &tab()).unwrap_err(), LOI_LIBZPROTO);

    // HTML (cache lẫn trong tab) không còn tên worker: báo ngay, không chạy zproto.js
    let c = tab_tra(json!({}));
    co_html(&c, r#"<html><script src="/main.0123.js"></script></html>"#);
    let e = nap(&c, &tab()).unwrap_err();
    assert!(e.starts_with(&format!("{LOI_LIBZPROTO}: ")) && e.contains("sync-v2-worker"), "{e}");
    assert!(cac_lenh_zproto(&c).is_empty());

    // không đọc được HTML trang: lỗi khác, cũng không chạy zproto.js
    let c = tab_tra(json!({}));
    c.tra_loi("Page.getResourceTree", Err("Agent is not enabled.".into()));
    assert_eq!(nap(&c, &tab()).unwrap_err(), "Không đọc được HTML của tab Zalo");
    assert!(cac_lenh_zproto(&c).is_empty());
}

#[test]
fn dong_lan_xoa_trong_tab_bo_qua_loi() {
    let c = tab_tra(json!({}));
    dong_lan(&c, &tab(), "lan-1");
    assert!(cac_bieu_thuc(&c)[0].ends_with(r#"} return await __azZproto.dongLan("lan-1"); })()"#));
    // tab đã tải lại hay đã đóng: bỏ qua
    dong_lan(&tab_tra(json!({"loi": "mat_lan"})), &tab(), "lan-1");
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Err("No target with given id found (-32602)".into()));
    dong_lan(&c, &tab(), "lan-1");
    assert!(cac_bieu_thuc(&c).is_empty());
}

/// Danh sách export bắt buộc phải giữ đúng `REQUIRED_EXPORTS` của `sync/zproto.ts` (zca-js @7d514b9).
#[test]
fn zproto_js_giu_required_exports_cua_zca_js() {
    for ten in [
        "memory",
        "__wbindgen_add_to_stack_pointer",
        "__wbindgen_export_0",
        "__wbindgen_export_1",
        "__wbindgen_export_2",
        "__wbindgen_export_3",
        "zprotoEd25519GenerateKeyPair",
        "zprotoed25519keypair_publicKey",
        "zprotoed25519keypair_privateKey",
        "__wbg_zprotoed25519keypair_free",
        "zprotoSync2DecryptMetadata",
        "zprotosyncmetadatadecrypted_sessionId",
        "zprotosyncmetadatadecrypted_plaintext",
        "zprotosyncmetadatadecrypted_senderIdentity",
        "zprotosyncmetadatadecrypted_sessionRecord",
        "__wbg_zprotosyncmetadatadecrypted_free",
        "zprotoSync2DecryptMessage",
        "zprotosyncmessagedecrypted_sessionId",
        "zprotosyncmessagedecrypted_plaintext",
        "__wbg_zprotosyncmessagedecrypted_free",
    ] {
        assert!(JS_ZPROTO.contains(&format!("\"{ten}\"")), "thiếu {ten}");
    }
    assert!(JS_ZPROTO.contains("globalThis.__azZproto ="));
}
