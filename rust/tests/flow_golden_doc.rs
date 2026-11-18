mod common;

#[test]
fn du_14_file() {
    for ten in ["tuyen_tinh", "hai_nhanh_order", "hai_nhanh_khong_order",
        "dieu_kien_true", "dieu_kien_false", "dieu_kien_cu", "delay", "retry",
        "loi_dung", "loi_tiep", "noi_suy", "app_shell", "tu_node_lich"] {
        let golden = common::flow::doc_golden(ten);
        assert_eq!(golden["workflow"]["id"], ten);
        assert!(golden["spawns"].is_array());
    }
    assert!(common::flow::cases("interpolate").len() >= 8);
    assert_eq!(common::flow::doc_golden("tuyen_tinh")["spawns"][0]["cwd"], "/fix/scripts");
}
