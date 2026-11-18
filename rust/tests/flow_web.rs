mod common;
use std::{sync::Arc, thread};
use productplanner::{paths::Paths, server};
use common::http::get;

#[test]
fn flowdeck_web_local_cache_spa_va_bao_ve_duong_dan() {
    let t=tempfile::tempdir().unwrap();
    let web=t.path().join("web-flowdeck");
    std::fs::create_dir_all(web.join("assets")).unwrap();
    std::fs::create_dir_all(t.path().join("web")).unwrap();
    std::fs::write(web.join("index.html"), "FlowDeck <meta name=\"pp-settings\" content=\"\"> ").unwrap();
    std::fs::write(web.join("assets/a.js"), "hello").unwrap();
    std::fs::write(t.path().join("web/index.html"), "Product Planner").unwrap();
    let h=Arc::new(server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap());
    let h2=h.clone();thread::spawn(move||server::run(&h2));
    assert_eq!(get(h.addr,"/flowdeck/",&[]).ma,200);
    assert!(get(h.addr,"/flowdeck/",&[]).chu().contains("FlowDeck"));
    assert_eq!(get(h.addr,"/flowdeck",&[]).ma,301);
    assert_eq!(get(h.addr,"/flowdeck/route",&[]).ma,200);
    let asset=get(h.addr,"/flowdeck/assets/a.js",&[]);
    assert_eq!(asset.ma,200);
    assert!(asset.header("Cache-Control").unwrap().contains("immutable"));
    for path in ["/flowdeck/assets/missing.js","/flowdeck/../data/flow.db","/flowdeck/../../web/index.html"] {
        assert_eq!(get(h.addr,path,&[]).ma,404,"{path}");
    }
    for headers in [vec![("Tailscale-User-Login","user")],vec![("Host","machine.tail.ts.net")],vec![("X-Forwarded-For","127.0.0.1")]] {
        assert_eq!(get(h.addr,"/flowdeck/",&headers).ma,403);
    }
    assert_eq!(get(h.addr,"/",&[]).chu(),"Product Planner");
    server::stop(&h);
}

#[test]
fn mo_dau_o_flowdeck_khi_ui_app_flowdeck() {
    let t=tempfile::tempdir().unwrap();let h=server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap();
    assert_eq!(productplanner::desktop::duong_mo_dau(&h.app),"/");
    h.app.goi("ui_settings_set",&serde_json::json!({"values":{"ui.app":"flowdeck"}}));
    // Chưa có bản build web-flowdeck/: mở Product Planner, không mở ra trang 404 không lối về.
    assert_eq!(productplanner::desktop::duong_mo_dau(&h.app),"/");
    std::fs::create_dir_all(t.path().join("web-flowdeck")).unwrap();
    std::fs::write(t.path().join("web-flowdeck/index.html"),"FlowDeck").unwrap();
    assert_eq!(productplanner::desktop::duong_mo_dau(&h.app),"/flowdeck/");server::stop(&h);
}
