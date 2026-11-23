mod common;

use productplanner::flow::store;
use rusqlite::Connection;
use serde_json::json;
use std::{fs, path::PathBuf};

const GIO: &str = "2026-11-23T08:09:10";
const CO: &str = "da_go_clone_dinh_ky";

fn db_cu() -> (tempfile::TempDir, PathBuf, Connection) {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("flow.db");
    let c = Connection::open_in_memory().unwrap();
    c.execute("ATTACH DATABASE ? AS flow", [p.to_str().unwrap()]).unwrap();
    c.execute_batch(include_str!("../src/flow/sql/flow_v1.sql")).unwrap();
    (t, p, c)
}

#[test]
fn db_moi_khong_co_workflow_clone() {
    let t = tempfile::tempdir().unwrap();
    let c = Connection::open_in_memory().unwrap();
    assert_eq!(store::attach(&c, &t.path().join("flow.db"))["ok"], true);
    assert!(store::wf_list(&c).unwrap().is_empty());
    assert!(store::lich_list(&c).unwrap().is_empty());
}

#[test]
fn go_clone_xoa_seed_va_sao_luu() {
    let (t, p, c) = db_cu();
    c.execute_batch("PRAGMA flow.journal_mode=WAL").unwrap();
    let (wf, _) = common::flow::tao_seed_cu(&c, GIO);
    for (run, workflow) in [("run-seed", wf.as_str()), ("run-khac", "w-khac")] {
        store::run_ghi(&c, &json!({"runId":run, "workflowId":workflow}), &[store::DongLog {
            node_id: None, level: "info".into(), message: "ok".into(), time: GIO.into()
        }]).unwrap();
    }
    assert!(store::go_clone_dinh_ky(&c, &p, GIO).unwrap());
    assert!(store::wf_list(&c).unwrap().is_empty());
    assert!(store::lich_list(&c).unwrap().is_empty());
    assert!(store::run_get(&c, "run-seed").unwrap().is_none());
    assert_eq!(store::run_get(&c, "run-khac").unwrap().unwrap()["logs"][0]["message"], "ok");
    assert_eq!(c.query_row("SELECT count(*) FROM flow.run_log", [], |r| r.get::<_, i64>(0)).unwrap(), 1);
    assert_eq!(store::setting_get(&c, CO).as_deref(), Some("1"));

    let dir = t.path().join("_backup");
    assert_eq!(fs::read_dir(&dir).unwrap().count(), 1);
    let backup = Connection::open_with_flags(dir.join("flow-20261123-080910.db"),
        rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY).unwrap();
    assert_eq!(backup.query_row("SELECT name FROM workflow", [], |r| r.get::<_, String>(0)).unwrap(), "Clone định kỳ");
    assert_eq!(backup.query_row("SELECT count(*) FROM run_log", [], |r| r.get::<_, i64>(0)).unwrap(), 2);
}

#[test]
fn go_clone_chay_lan_hai_khong_lam_gi() {
    let (t, p, c) = db_cu();
    common::flow::tao_seed_cu(&c, GIO);
    assert!(store::go_clone_dinh_ky(&c, &p, GIO).unwrap());
    assert!(!store::go_clone_dinh_ky(&c, &p, "2026-11-23T09:00:00").unwrap());
    assert_eq!(fs::read_dir(t.path().join("_backup")).unwrap().count(), 1);
}

#[test]
fn go_clone_workflow_tu_tao_chi_tat() {
    let (_t, p, c) = db_cu();
    let (wf, _) = common::flow::tao_seed_cu(&c, GIO);
    store::wf_rename(&c, &wf, "Đã đổi tên").unwrap();
    let mut cu = store::wf_get(&c, &wf).unwrap().unwrap();
    store::go_clone_dinh_ky(&c, &p, GIO).unwrap();
    cu["active"] = json!(false);
    assert_eq!(store::wf_get(&c, &wf).unwrap().unwrap(), cu);
}

#[test]
fn go_clone_khong_xoa_workflow_da_sua() {
    let (_t, p, c) = db_cu();
    let (wf, _) = common::flow::tao_seed_cu(&c, GIO);
    let mut sua = store::wf_get(&c, &wf).unwrap().unwrap();
    sua["nodes"][1]["data"]["type"] = json!("pp_tra");
    store::wf_save(&c, &sua, GIO).unwrap();
    store::go_clone_dinh_ky(&c, &p, GIO).unwrap();
    assert_eq!(store::wf_get(&c, &wf).unwrap().unwrap(), sua);
}

#[test]
fn go_clone_giu_lich_con_duoc_tham_chieu() {
    let (_t, p, c) = db_cu();
    let (_, lich) = common::flow::tao_seed_cu(&c, GIO);
    store::wf_save(&c, &json!({"id":"khac","name":"Lịch chung","nodes":[
        {"id":"s","data":{"type":"schedule","config":{"scheduleId": lich}}}],"edges":[]}), GIO).unwrap();
    store::go_clone_dinh_ky(&c, &p, GIO).unwrap();
    assert_eq!(store::lich_list(&c).unwrap()[0]["id"], lich);
}

#[test]
fn go_clone_giu_lich_tro_den_workflow_khac() {
    let (_t, p, c) = db_cu();
    let (_, lich) = common::flow::tao_seed_cu(&c, GIO);
    store::wf_save(&c, &json!({"id":"khac","name":"Khác","nodes":[],"edges":[]}), GIO).unwrap();
    let mut sua = store::lich_list(&c).unwrap().remove(0);
    sua["workflowId"] = json!("khac");
    store::lich_save(&c, &sua).unwrap();
    store::go_clone_dinh_ky(&c, &p, GIO).unwrap();
    assert_eq!(store::lich_list(&c).unwrap()[0]["id"], lich);
}

#[test]
fn go_clone_khong_sao_luu_duoc_thi_khong_sua() {
    let (t, p, c) = db_cu();
    common::flow::tao_seed_cu(&c, GIO);
    let chan = t.path().join("_backup");
    fs::write(&chan, "file").unwrap();
    assert!(store::go_clone_dinh_ky(&c, &p, GIO).is_err());
    assert_eq!(store::attach(&c, &p)["ok"], true);
    assert_eq!(store::wf_list(&c).unwrap().len(), 1);
    assert_eq!(store::lich_list(&c).unwrap().len(), 1);
    assert!(store::setting_get(&c, CO).is_none());
    fs::rename(&chan, t.path().join("chan-cu")).unwrap();
    assert_eq!(store::attach(&c, &p)["ok"], true);
    assert!(store::wf_list(&c).unwrap().is_empty());
}

#[test]
fn go_clone_gap_loi_giua_chung_thi_hoan_tac() {
    let (_t, p, c) = db_cu();
    common::flow::tao_seed_cu(&c, GIO);
    c.execute_batch("CREATE TRIGGER flow.chan_xoa BEFORE DELETE ON schedule BEGIN SELECT RAISE(ABORT,'thu'); END").unwrap();
    assert!(store::go_clone_dinh_ky(&c, &p, GIO).is_err());
    assert_eq!(store::wf_list(&c).unwrap().len(), 1);
    assert_eq!(store::lich_list(&c).unwrap().len(), 1);
    assert!(store::setting_get(&c, CO).is_none());
}
