//! Ports the behavior cases in FlowDeck/tests/condition.test.cjs and
//! conditionMigrate.test.mjs. UI-only grouping tests belong to the frontend port.
use productplanner::flow::condition::{
    self, eval_config, eval_node, migrate_expression, to_number,
};
use serde_json::{Value, json};

fn rule(left: &str, op: &str, right: &str) -> condition::KetQuaDK {
    eval_config(
        json!({"left":left,"op":op,"right":right})
            .as_object()
            .unwrap(),
    )
}

#[test]
fn to_number_so_nguyen_va_so_thap_phan() {
    for (s, n) in [("42", 42.), (" -7 ", -7.), ("3.5", 3.5)] {
        assert_eq!(to_number(&json!(s)), Some(n));
    }
}

#[test]
fn to_number_bieu_thuc_so_hoc() {
    for (s, n) in [("2 * 5", 10.), ("(1 + 2) * 3", 9.), ("10 / 4", 2.5)] {
        assert_eq!(to_number(&json!(s)), Some(n));
    }
}

#[test]
fn to_number_khong_phai_so_thi_tra_null() {
    for s in [
        json!("OK"),
        json!(""),
        json!("   "),
        Value::Null,
        json!("1,5"),
        json!("Da xoa 5706 o cu"),
    ] {
        assert_eq!(to_number(&s), None);
    }
}

#[test]
fn to_number_chan_code_khong_crash() {
    for s in [
        "process.exit(1)",
        "require('fs')",
        "1;2",
        "((1+2)",
        "1/0",
        &"1".repeat(300),
    ] {
        assert_eq!(to_number(&json!(s)), None, "{s}");
    }
}

#[test]
fn match_one_op_chu_mac_dinh_khong_phan_biet_hoa_thuong() {
    for (a, b, op, want) in [
        ("Google Sheets sync OK", "ok", "contains", true),
        ("OK", "ok", "equals", true),
        ("hoan tat", "hoan", "starts_with", true),
        ("hoan tat", "tat", "ends_with", true),
        ("da xong", "xong", "starts_with", false),
    ] {
        assert_eq!(rule(a, op, b).ket_qua, want);
    }
    for op in ["contains", "equals"] {
        assert!(
            !eval_config(
                json!({"left":"OK","right":"ok","op":op,"caseSensitive":true})
                    .as_object()
                    .unwrap()
            )
            .ket_qua
        );
    }
}

#[test]
fn match_one_unicode_tieng_viet() {
    assert!(rule("Đã hoàn tất", "contains", "hoàn").ket_qua);
    assert!(rule("ĐÃ HOÀN TẤT", "contains", "hoàn tất").ket_qua);
}

#[test]
fn match_one_equals_so_so_khi_ca_hai_ve_la_so() {
    assert!(rule("10", "equals", "10.0").ket_qua);
    assert!(rule("007", "equals", "7").ket_qua);
    assert!(!rule("OK", "equals", "10").ket_qua);
}

#[test]
fn match_one_op_so() {
    for (a, b, op) in [
        ("25", "10", "gt"),
        ("10", "10", "gte"),
        ("10", "9", "gt"),
        ("12", "2 * 5", "gt"),
        ("3", "10", "lt"),
        ("3", "3", "lte"),
    ] {
        assert!(rule(a, op, b).ket_qua);
    }
}

#[test]
fn match_one_op_so_gap_ve_khong_phai_so() {
    for (a, b) in [("OK", "10"), ("10", "OK")] {
        let r = rule(a, "gt", b);
        assert!(!r.ket_qua);
        assert!(r.warning.is_some());
    }
}

#[test]
fn match_one_regex() {
    assert!(rule("950 rows written", "regex", r"^\d+ rows").ket_qua);
    assert!(rule("ABC", "regex", "abc").ket_qua);
    assert!(
        !eval_config(
            json!({"left":"ABC","right":"abc","op":"regex","caseSensitive":true})
                .as_object()
                .unwrap()
        )
        .ket_qua
    );
    assert!(rule("bat ky", "regex", "[[").warning.is_some());
}

#[test]
fn op_labels_du_13_op() {
    for (op, label) in [
        ("contains", "có chứa"),
        ("not_contains", "không chứa"),
        ("equals", "bằng đúng"),
        ("not_equals", "khác"),
        ("starts_with", "bắt đầu bằng"),
        ("ends_with", "kết thúc bằng"),
        ("regex", "khớp regex"),
        ("is_empty", "rỗng"),
        ("is_not_empty", "không rỗng"),
        ("gt", "lớn hơn"),
        ("gte", "lớn hơn hoặc bằng"),
        ("lt", "nhỏ hơn"),
        ("lte", "nhỏ hơn hoặc bằng"),
    ] {
        assert!(rule("x", op, "x").tom_tat.contains(label), "{op}");
    }
}

const STDOUT_SYNC_DB: &str = "Nguon: StockExport-20260904-1227.xlsx (950 dong x 6 cot)\r\nMaster: C:\\Users\\user\\Desktop\\Product Agentic\\Product Master Database.xlsx\r\nBackup: Product Master Database_20260904-131848.xlsx\r\nDa xoa 5706 o cu (A-F), ghi 951 dong tu dong 1 (dong 1 la header).\r\nDa mo bang Excel, tinh lai va luu.\r\nI1 = thoi gian sync, I2 = OK - 950 dong du lieu tu StockExport-20260904-1227.xlsx";

#[test]
fn eval_config_ca_thuc_te_stdout_nhieu_dong_contains_ok() {
    let r = rule(STDOUT_SYNC_DB, "contains", "OK");
    assert!(r.ket_qua);
    assert!(r.warning.is_none());
    assert!(r.tom_tat.contains("TRUE"));
}

#[test]
fn eval_config_equals_tren_stdout_nhieu_dong_false() {
    assert!(!rule(STDOUT_SYNC_DB, "equals", "OK").ket_qua);
}

#[test]
fn eval_config_co_dong_nao_khop_la_du() {
    assert!(rule("dong mot\ndong hai\nOK", "equals", "OK").ket_qua);
}

#[test]
fn eval_config_tach_dong_kieu_windows() {
    assert!(rule("abc\r\nOK\r\n", "equals", "OK").ket_qua);
}

#[test]
fn eval_config_not_contains_khi_khong_dong_nao_chua_b() {
    assert!(rule("dong mot\ndong hai", "not_contains", "loi").ket_qua);
    assert!(!rule("dong mot\nco loi roi", "not_contains", "loi").ket_qua);
}

#[test]
fn eval_config_not_equals() {
    assert!(!rule("OK", "not_equals", "OK").ket_qua);
    assert!(rule("OK", "not_equals", "LOI").ket_qua);
}

#[test]
fn eval_config_rong_khong_rong_xet_ca_khoi() {
    for (s, op, want) in [
        ("   \n  ", "is_empty", true),
        ("   \n x", "is_empty", false),
        ("x", "is_not_empty", true),
        ("", "is_not_empty", false),
    ] {
        assert_eq!(rule(s, op, "").ket_qua, want);
    }
}

#[test]
fn eval_config_op_so_gap_text_false_kem_warning() {
    let r = rule("khong phai so", "gt", "10");
    assert!(!r.ket_qua);
    assert_eq!(
        r.warning.as_deref(),
        Some("Không so sánh được kiểu số: giá trị bên trái không phải số.")
    );
    assert_eq!(
        rule("10", "gt", "OK").warning.as_deref(),
        Some("Không so sánh được kiểu số: \"OK\" không phải số.")
    );
}

#[test]
fn eval_config_regex_sai_false_kem_warning() {
    let r = rule("abc", "regex", "[[");
    assert!(!r.ket_qua);
    assert_eq!(
        r.warning.as_deref(),
        Some("Mẫu regex không hợp lệ: \"[[\".")
    );
}

#[test]
fn eval_config_op_la_false_kem_warning() {
    let r = rule("abc", "khong_ton_tai", "x");
    assert!(!r.ket_qua);
    assert_eq!(
        r.warning.as_deref(),
        Some("Phép so sánh không hợp lệ: \"khong_ton_tai\".")
    );
}

#[test]
fn eval_config_summary_rut_gon_va_thay_xuong_dong() {
    assert!(
        rule(&"a".repeat(200), "contains", "a")
            .tom_tat
            .chars()
            .count()
            < 140
    );
    assert_eq!(
        rule("x\ny", "contains", "x").tom_tat,
        "◆ Điều kiện: \"x⏎y\" có chứa \"x\" → TRUE"
    );
}

#[test]
fn router_co_op_duong_moi_khong_op_duong_cu() {
    assert!(
        eval_node(
            json!({"left":"OK","op":"equals","right":"OK","expression":"cannot migrate"})
                .as_object()
                .unwrap()
        )
        .unwrap()
        .ket_qua
    );
    let cu = eval_node(json!({"expression":"5 > 3"}).as_object().unwrap()).unwrap();
    assert!(cu.ket_qua);
    assert_eq!(cu.tom_tat, "◆ Điều kiện \"5 > 3\" → TRUE");
    assert_eq!(
        eval_node(json!({"expression":"1 == 1 && 2 > 1"}).as_object().unwrap()).unwrap_err(),
        "Điều kiện dạng cũ không còn hỗ trợ. Mở node để đặt lại."
    );
}

#[test]
fn migrate_expression_dang_includes() {
    assert_eq!(
        migrate_expression("{{prev}}.includes(\"done\")"),
        json!({"left":"{{prev}}","op":"contains","right":"done","caseSensitive":false})
            .as_object()
            .cloned()
    );
}

#[test]
fn migrate_expression_dang_a_op_b() {
    for (s, l, op, r) in [
        ("{{prev}} == \"OK\"", "{{prev}}", "equals", "OK"),
        (
            "{{Sync database}} != \"LOI\"",
            "{{Sync database}}",
            "not_equals",
            "LOI",
        ),
        ("{{prev}} >= 10", "{{prev}}", "gte", "10"),
        ("{{prev}} <= 10", "{{prev}}", "lte", "10"),
        ("{{prev}} > 10", "{{prev}}", "gt", "10"),
        ("{{prev}} < 10", "{{prev}}", "lt", "10"),
    ] {
        assert_eq!(
            migrate_expression(s),
            json!({"left":l,"op":op,"right":r,"caseSensitive":false})
                .as_object()
                .cloned()
        );
    }
}

#[test]
fn migrate_expression_khong_doc_duoc_null() {
    for s in ["1 == 1 && 2 > 1", "linh tinh", "", " ", "x == \"\""] {
        assert!(migrate_expression(s).is_none(), "{s}");
    }
}

#[test]
fn clone_multiline_status_regex_keeps_original_workflow_contract() {
    for (s, want) in [
        ("can_xem_lai", true),
        ("loi", true),
        ("xong", false),
        ("khong_doi", false),
    ] {
        assert_eq!(
            rule(&format!("{s}\n{{}}"), "regex", "^(can_xem_lai|loi)$").ket_qua,
            want
        );
    }
}

#[test]
fn numeric_lines_warn_only_when_all_are_undecidable() {
    assert!(rule("text\n2", "gt", "3").warning.is_none());
    assert!(rule("text\n4", "gt", "3").ket_qua);
}

#[test]
fn arithmetic_javascript_precedence_unary_and_invalid_tokens() {
    for (s, want) in [
        ("2+3*4", Some(14.)),
        ("-(1+2)/2", Some(-1.5)),
        (".5 + 1.", Some(1.5)),
        ("1 + +2", Some(3.)),
        ("1--2", None),
        ("1++2", None),
        ("1 2", None),
        ("08+1", None),
        ("1/0+1", None),
    ] {
        assert_eq!(to_number(&json!(s)), want, "{s}");
    }
}

#[test]
fn migrate_preserves_quote_contents_and_multiline_operand() {
    assert_eq!(
        migrate_expression("  x.includes('a\\nb')  ").unwrap()["right"],
        "a\\nb"
    );
    assert_eq!(migrate_expression("a\nb >= 2").unwrap()["left"], "a\nb");
    assert_eq!(migrate_expression("x.includes(\"\")").unwrap()["right"], "");
}

#[test]
fn regex_accepts_javascript_lookaround_and_ascii_digits() {
    assert!(rule("123 rows", "regex", r"\d+(?= rows)").ket_qua);
    assert!(!rule("١٢٣ rows", "regex", r"^\d+ rows").ket_qua);
}

fn golden_cases(name: &str) -> Vec<Value> {
    let file = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("tests/fixtures/flow/cases.golden.json");
    let all: Value = serde_json::from_slice(&std::fs::read(file).unwrap()).unwrap();
    let cases = all[name].as_array().unwrap().clone();
    assert!(cases.len() >= 8);
    cases
}

#[test]
fn golden_eval_condition_config() {
    for case in golden_cases("evalConditionConfig") {
        let actual = eval_config(case["args"][0].as_object().unwrap());
        assert_eq!(
            actual.ket_qua,
            case["result"]["result"].as_bool().unwrap(),
            "{}",
            case["id"]
        );
        assert_eq!(
            actual.tom_tat,
            case["result"]["summary"].as_str().unwrap(),
            "{}",
            case["id"]
        );
        assert_eq!(
            actual.warning.as_deref(),
            case["result"]["warning"].as_str(),
            "{}",
            case["id"]
        );
    }
}

#[test]
fn golden_migrate_expression() {
    for case in golden_cases("migrateExpression") {
        let actual = migrate_expression(case["args"][0].as_str().unwrap_or(""));
        assert_eq!(
            actual.map(Value::Object).unwrap_or(Value::Null),
            case["result"],
            "{}",
            case["id"]
        );
    }
}
