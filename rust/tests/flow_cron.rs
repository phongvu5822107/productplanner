use productplanner::flow::cron::Cron;
use chrono::NaiveDateTime;

fn matches(expr: &str, t: &str) -> bool {
    Cron::phan_tich(expr).unwrap().khop(NaiveDateTime::parse_from_str(t, "%Y-%m-%d %H:%M").unwrap())
}
#[test]
fn moi_phut() { assert!(matches("* * * * *", "2026-11-13 10:23")); }
#[test]
fn gio_co_dinh() {
    assert!(matches("37 8 * * 1-5", "2026-11-09 08:37"));
    assert!(!matches("37 8 * * 1-5", "2026-11-14 08:37"));
}
#[test]
fn buoc() {
    for h in 0..24 {
        assert_eq!(matches("0 8-16/2 * * *", &format!("2026-11-13 {h:02}:00")), [8,10,12,14,16].contains(&h));
    }
}
#[test]
fn chu_nhat_0_va_7() {
    for weekday in ["0", "7", "sun", "SUN"] { assert!(matches(&format!("0 8 * NOV {weekday}"), "2026-11-15 08:00")); }
}
#[test]
fn sau_truong_giay_0() {
    assert!(matches("0 0 8 * * *", "2026-11-13 08:00"));
    assert!(Cron::phan_tich("1 0 8 * * *").is_err());
}
#[test]
fn sai_cu_phap_tra_loi() {
    for s in ["61 * * * *", "* * *", "a b c d e", "*/0 * * * *", "* 24 * * *", "* * 0 * *", "* * * 13 *", "* * * * 8", "* * * * 5-1"] {
        assert!(Cron::phan_tich(s).is_err(), "{s}");
    }
}
#[test]
fn ngay_va_thu_phai_cung_khop() {
    assert!(matches("0 8 13 * FRI", "2026-11-13 08:00"));
    assert!(!matches("0 8 13 * MON", "2026-11-13 08:00"));
}

#[test]
fn bang_cron_sinh_tu_giao_dien_flowdeck_cu() {
    let cases:serde_json::Value=serde_json::from_str(include_str!("fixtures/flow/cron-ui.json")).unwrap();
    for case in cases.as_array().unwrap() {
        let expr=case["cron"].as_str().unwrap();
        for day in 0..7 {
            // 15/11/2026 là Chủ nhật, đúng quy ước 0 của node-cron.
            let time=format!("2026-11-{} 09:15",15+day);
            assert_eq!(matches(expr,&time),case["weekdays"].as_array().unwrap().contains(&serde_json::json!(day)),"{case} {time}");
            assert!(!matches(expr,&format!("2026-11-{} 09:16",15+day)));
        }
    }
}
