//! Kiểm cập nhật zca-js (vai trò như `src/update.ts` của zca-js): so `main` của RFS-ADRENO/zca-js với mốc đã port
//! trong `danh_muc.json`, chỉ ra file lệch và module Rust cần port lại, lưu lần kiểm, báo khay và lập phiếu port.
//! Spec: mục "Kiểm tra cập nhật zca-js" (P4).

use std::collections::{BTreeMap, HashMap, HashSet};
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use chrono::{NaiveDate, NaiveDateTime, NaiveTime, TimeDelta};
use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Value};

use super::danh_muc::danh_muc;
use super::kho;
use crate::api::AppState;
use crate::he_thong::{ChayOpt, HeThong};

/// Kho zca-js trên GitHub (spec: commit mốc lấy từ nhánh `main` của kho này).
const KHO: &str = "RFS-ADRENO/zca-js";
const URL_NPM: &str = "https://registry.npmjs.org/zca-js/latest";
const HOST_GITHUB: &str = "api.github.com";
const HOST_NPM: &str = "registry.npmjs.org";
/// Hạn cho mỗi lời gọi; curl tự dừng ở 20 s (`--max-time`).
const HET_GIO_LOI_GOI: Duration = Duration::from_secs(30);

pub const LOI_KHONG_CO_CURL: &str = "Không tìm thấy curl (Windows 10 bản 1803 trở lên có sẵn curl.exe)";
pub const LOI_GIOI_HAN: &str = "GitHub đang giới hạn số lần gọi, thử lại sau";

/// Mốc đã port: commit, phiên bản và blob SHA của từng file nguồn (`danh_muc.json`).
#[derive(Debug, Clone, PartialEq)]
pub struct Moc {
    pub commit: String,
    pub phien_ban: String,
    pub manifest: BTreeMap<String, String>,
}

impl Moc {
    pub fn tu_danh_muc(dm: &Value) -> Moc {
        let manifest = dm["manifest"]
            .as_object()
            .map(|o| o.iter().filter_map(|(k, v)| Some((k.clone(), v.as_str()?.to_string()))).collect())
            .unwrap_or_default();
        Moc {
            commit: dm["commit"].as_str().unwrap_or_default().to_string(),
            phien_ban: dm["phien_ban"].as_str().unwrap_or_default().to_string(),
            manifest,
        }
    }
}

/// Một file nguồn lệch mốc và phần Rust cần port lại.
#[derive(Debug, Clone, PartialEq)]
pub struct FileLech {
    pub duong: String,
    /// "đổi", "mới" hoặc "xoá".
    pub trang_thai: &'static str,
    pub anh_huong: String,
    /// File lõi (ngoài `src/apis/`).
    pub uu_tien: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub struct CommitMoi {
    pub sha: String,
    /// Chuỗi ngày GitHub trả (`commit.committer.date`).
    pub luc: String,
    /// Dòng đầu của `commit.message`.
    pub tieu_de: String,
}

/// Kết quả một lần kiểm `main` so với mốc.
#[derive(Debug, Clone, PartialEq)]
pub struct KetQuaKiem {
    pub moc: String,
    pub moc_phien_ban: String,
    pub head: String,
    pub head_luc: String,
    pub head_tieu_de: String,
    pub npm: Option<String>,
    pub commit: Vec<CommitMoi>,
    pub tong_commit: u64,
    pub file: Vec<FileLech>,
    pub cay_cat_bot: bool,
    /// Đường dẫn → diff (từ lời gọi compare), chỉ cho file lệch có diff.
    pub patch: BTreeMap<String, String>,
}

impl KetQuaKiem {
    /// `main` vẫn ở mốc đã port.
    pub fn khong_doi(&self) -> bool {
        self.head == self.moc
    }

    /// Link so sánh cho người đọc.
    pub fn so_sanh(&self) -> String {
        format!("https://github.com/{KHO}/compare/{}...{}", self.moc, self.head)
    }

    /// JSON cho route và bảng `az.cap_nhat`; `patch` chỉ có khi `kem_patch`.
    pub fn json(&self, kem_patch: bool) -> Value {
        let commit: Vec<Value> = self.commit.iter().map(|c| json!({"sha": c.sha, "luc": c.luc, "tieu_de": c.tieu_de})).collect();
        let file: Vec<Value> = self
            .file
            .iter()
            .map(|f| json!({"duong": f.duong, "trang_thai": f.trang_thai, "anh_huong": f.anh_huong, "uu_tien": f.uu_tien}))
            .collect();
        let mut v = json!({
            "moc": self.moc, "moc_phien_ban": self.moc_phien_ban, "head": self.head, "head_luc": self.head_luc,
            "head_tieu_de": self.head_tieu_de, "npm": self.npm, "khong_doi": self.khong_doi(), "commit": commit,
            "tong_commit": self.tong_commit, "file": file, "cay_cat_bot": self.cay_cat_bot, "so_sanh": self.so_sanh(),
        });
        if kem_patch {
            v["patch"] = json!(self.patch);
        }
        v
    }
}

fn cac_chuoi(v: &Value) -> Vec<String> {
    v.as_array().map(|a| a.iter().filter_map(|x| x.as_str().map(str::to_string)).collect()).unwrap_or_default()
}

fn dong_dau(s: &str) -> String {
    s.lines().next().unwrap_or_default().trim().to_string()
}

/// So cây file của `main` (đường dẫn → blob) với manifest mốc; chỉ file trong `src/`, trừ `src/index.ts`.
/// Sắp: file lõi trước, rồi theo đường dẫn.
pub fn file_lech(dm: &Value, moc: &Moc, cay: &BTreeMap<String, String>) -> Vec<FileLech> {
    let xet = |p: &str| p.starts_with("src/") && p != "src/index.ts";
    let mut lech: Vec<(&str, &'static str)> = Vec::new();
    for (p, blob) in cay.iter().filter(|(p, _)| xet(p)) {
        match moc.manifest.get(p) {
            Some(b) if b == blob => {}
            Some(_) => lech.push((p, "đổi")),
            None => lech.push((p, "mới")),
        }
    }
    lech.extend(moc.manifest.keys().filter(|p| xet(p) && !cay.contains_key(*p)).map(|p| (p.as_str(), "xoá")));
    let ham: HashMap<&str, &Value> = dm["ham"]
        .as_array()
        .map(|a| a.iter().filter_map(|h| Some((h["nguon"].as_str()?, h))).collect())
        .unwrap_or_default();
    let mut ra: Vec<FileLech> = lech.into_iter().map(|(p, tt)| anh_huong(dm, &ham, p, tt)).collect();
    ra.sort_by(|a, b| b.uu_tien.cmp(&a.uu_tien).then_with(|| a.duong.cmp(&b.duong)));
    ra
}

fn anh_huong(dm: &Value, ham: &HashMap<&str, &Value>, duong: &str, trang_thai: &'static str) -> FileLech {
    let (anh_huong, uu_tien) = match duong.strip_prefix("src/apis/").and_then(|t| t.strip_suffix(".ts")) {
        Some(ten) => {
            let mo_ta = if let Some(h) = ham.get(duong) {
                let rust = cac_chuoi(&h["rust"]);
                let chrome = if h["khoa"] == "chrome" { " (Chrome đảm nhiệm)" } else { "" };
                if rust.is_empty() {
                    format!("Hàm {ten} — chưa có module Rust")
                } else {
                    format!("Hàm {ten}{chrome} → {}", rust.join(", "))
                }
            } else if dm["zalo_da_bo"].get(ten).is_some() {
                format!("Hàm {ten} (Zalo đã bỏ, không port)")
            } else if trang_thai == "mới" {
                format!("Hàm mới {ten}, chưa có trong danh mục")
            } else {
                format!("Hàm {ten}, chưa có trong danh mục")
            };
            (mo_ta, false)
        }
        None => {
            let bang = dm["nguon_rust"].as_object();
            let khop = bang.and_then(|b| {
                b.get(duong).or_else(|| {
                    b.iter().filter(|(k, _)| k.ends_with('/') && duong.starts_with(k.as_str())).max_by_key(|(k, _)| k.len()).map(|(_, v)| v)
                })
            });
            let module = khop.map(cac_chuoi).filter(|m| !m.is_empty());
            (format!("Lõi — ưu tiên: {}", module.map(|m| m.join(", ")).unwrap_or_else(|| "chưa có module Rust".into())), true)
        }
    };
    FileLech { duong: duong.to_string(), trang_thai, anh_huong, uu_tien }
}

/// Một lời gọi HTTP GET qua curl; trả JSON khi mã 200.
fn goi_json(he: &dyn HeThong, curl: &Path, url: &str) -> Result<Value, String> {
    let (host, accept) = if url.starts_with("https://registry.npmjs.org/") {
        (HOST_NPM, "Accept: application/json")
    } else {
        (HOST_GITHUB, "Accept: application/vnd.github+json")
    };
    let curl = curl.to_string_lossy();
    let lenh: Vec<String> = [&*curl, "-sS", "-L", "--max-time", "20", "-H", accept, "-H", "User-Agent: ProductPlanner-AutoZalo",
                             "-w", "\\n%{http_code}", url]
        .iter()
        .map(|s| s.to_string())
        .collect();
    let opt = ChayOpt { het_gio: Some(HET_GIO_LOI_GOI), an_cua_so: true, ..Default::default() };
    let kq = he.chay(&lenh, &opt).map_err(|e| format!("Không chạy được curl: {e}"))?;
    let Some(ma) = kq.ma.filter(|_| !kq.het_gio) else {
        return Err(format!("Hết giờ khi gọi {host}"));
    };
    if ma != 0 {
        let stderr = String::from_utf8_lossy(&kq.stderr);
        return Err(match stderr.lines().map(str::trim).find(|d| !d.is_empty()) {
            Some(dong) => format!("Không gọi được {host} (curl mã {ma}): {dong}"),
            None => format!("Không gọi được {host} (curl mã {ma})"),
        });
    }
    let ra = String::from_utf8_lossy(&kq.stdout);
    let (than, ma_http) = ra.rsplit_once('\n').unwrap_or(("", &ra));
    match ma_http.trim() {
        "200" => serde_json::from_str(than).map_err(|_| format!("{host} trả dữ liệu không đọc được")),
        "403" | "429" if host == HOST_GITHUB => Err(LOI_GIOI_HAN.into()),
        khac => Err(format!("{host} trả mã HTTP {khac}")),
    }
}

fn khong_doc_duoc() -> String {
    format!("{HOST_GITHUB} trả dữ liệu không đọc được")
}

/// Kiểm `main` của zca-js so với `moc`: tối đa 3 lời gọi GitHub (commit mới nhất, cây file, compare) và 1 lời gọi
/// npm; `main` trùng mốc thì chỉ 1 lời gọi. Lỗi của GitHub dừng ngay; lỗi của npm chỉ làm `npm = None`.
pub fn kiem(he: &dyn HeThong, dm: &Value, moc: &Moc) -> Result<KetQuaKiem, String> {
    let curl = he.tim_lenh("curl").ok_or_else(|| LOI_KHONG_CO_CURL.to_string())?;
    let api = |duoi: &str| format!("https://api.github.com/repos/{KHO}/{duoi}");
    let main = goi_json(he, &curl, &api("commits/main"))?;
    let head = main["sha"].as_str().filter(|s| !s.is_empty()).ok_or_else(khong_doc_duoc)?.to_string();
    let mut kq = KetQuaKiem {
        moc: moc.commit.clone(),
        moc_phien_ban: moc.phien_ban.clone(),
        head,
        head_luc: main["commit"]["committer"]["date"].as_str().unwrap_or_default().to_string(),
        head_tieu_de: dong_dau(main["commit"]["message"].as_str().unwrap_or_default()),
        npm: None,
        commit: Vec::new(),
        tong_commit: 0,
        file: Vec::new(),
        cay_cat_bot: false,
        patch: BTreeMap::new(),
    };
    if kq.khong_doi() {
        return Ok(kq);
    }
    let cay_v = goi_json(he, &curl, &api(&format!("git/trees/{}?recursive=1", kq.head)))?;
    let cay: BTreeMap<String, String> = cay_v["tree"]
        .as_array()
        .ok_or_else(khong_doc_duoc)?
        .iter()
        .filter(|m| m["type"] == "blob")
        .filter_map(|m| Some((m["path"].as_str()?.to_string(), m["sha"].as_str()?.to_string())))
        .collect();
    kq.cay_cat_bot = cay_v["truncated"].as_bool().unwrap_or(false);
    kq.file = file_lech(dm, moc, &cay);
    let cmp = goi_json(he, &curl, &api(&format!("compare/{}...{}", moc.commit, kq.head)))?;
    kq.commit = cmp["commits"]
        .as_array()
        .ok_or_else(khong_doc_duoc)?
        .iter()
        .map(|c| CommitMoi {
            sha: c["sha"].as_str().unwrap_or_default().to_string(),
            luc: c["commit"]["committer"]["date"].as_str().unwrap_or_default().to_string(),
            tieu_de: dong_dau(c["commit"]["message"].as_str().unwrap_or_default()),
        })
        .collect();
    kq.tong_commit = cmp["total_commits"].as_u64().unwrap_or(kq.commit.len() as u64);
    let can: HashSet<&str> = kq.file.iter().map(|f| f.duong.as_str()).collect();
    let patch: BTreeMap<String, String> = cmp["files"]
        .as_array()
        .map(|a| {
            a.iter()
                .filter_map(|f| {
                    let ten = f["filename"].as_str().filter(|t| can.contains(t))?;
                    Some((ten.to_string(), f["patch"].as_str()?.to_string()))
                })
                .collect()
        })
        .unwrap_or_default();
    kq.patch = patch;
    kq.npm = goi_json(he, &curl, URL_NPM).ok().and_then(|v| v["version"].as_str().map(str::to_string));
    Ok(kq)
}

// --- Lưu lần kiểm (az.cap_nhat, az.cai_dat), báo khay ---

pub const LOI_DANG_KIEM: &str = "Đang kiểm tra cập nhật zca-js, thử lại sau ít giây";
pub const TIEU_DE_KHAY: &str = "AutoZalo: zca-js có cập nhật";
const KHOA_LAN_KIEM: &str = "cap_nhat.lan_kiem";
const KHOA_DA_BAO: &str = "cap_nhat.da_bao";
const DANG_GIO: &str = "%Y-%m-%dT%H:%M:%S";
const DANG_NGAY: &str = "%Y-%m-%d";
/// Số lần kiểm có thay đổi trả về cho khung Lịch sử.
const SO_LAN_LICH_SU: i64 = 20;

/// Lần kiểm gần nhất (`az.cai_dat` khoá `cap_nhat.lan_kiem`). `moc`, `head`, `so_file`, `npm`, `ngay_ok` là của lần
/// thành công gần nhất: lần lỗi chỉ đổi `luc`, `gio`, `tu_dong`, `ok`, `loi`.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct LanKiem {
    pub luc: i64,
    /// Giờ máy lúc kiểm (lịch 08:00 dựa vào giờ máy).
    pub gio: NaiveDateTime,
    pub tu_dong: bool,
    pub ok: bool,
    pub loi: Option<String>,
    pub ngay_ok: Option<NaiveDate>,
    pub moc: Option<String>,
    pub head: Option<String>,
    pub so_file: usize,
    pub npm: Option<String>,
}

impl LanKiem {
    pub fn json(&self) -> Value {
        json!({
            "luc": self.luc, "gio": self.gio.format(DANG_GIO).to_string(), "tu_dong": self.tu_dong, "ok": self.ok,
            "loi": self.loi, "ngay_ok": self.ngay_ok.map(|d| d.format(DANG_NGAY).to_string()), "moc": self.moc,
            "head": self.head, "so_file": self.so_file, "npm": self.npm,
        })
    }

    pub fn tu_json(v: &Value) -> Option<LanKiem> {
        let chuoi = |k: &str| v[k].as_str().map(str::to_string);
        Some(LanKiem {
            luc: v["luc"].as_i64()?,
            gio: NaiveDateTime::parse_from_str(v["gio"].as_str()?, DANG_GIO).ok()?,
            tu_dong: v["tu_dong"].as_bool().unwrap_or(false),
            ok: v["ok"].as_bool()?,
            loi: chuoi("loi"),
            ngay_ok: v["ngay_ok"].as_str().and_then(|s| NaiveDate::parse_from_str(s, DANG_NGAY).ok()),
            moc: chuoi("moc"),
            head: chuoi("head"),
            so_file: v["so_file"].as_u64().and_then(|n| usize::try_from(n).ok()).unwrap_or(0),
            npm: chuoi("npm"),
        })
    }
}

fn doc_khoa(conn: &Connection, khoa: &str) -> Option<Value> {
    let gia_tri: Option<String> =
        conn.query_row("SELECT value FROM az.cai_dat WHERE key = ?", [khoa], |r| r.get(0)).optional().ok().flatten()?;
    serde_json::from_str(&gia_tri?).ok()
}

/// Lần kiểm gần nhất; chưa có hoặc hỏng → `None`.
pub fn doc_lan_kiem(conn: &Connection) -> Option<LanKiem> {
    LanKiem::tu_json(&doc_khoa(conn, KHOA_LAN_KIEM)?)
}

/// Kết quả hiện hành (JSON của dòng `az.cap_nhat` mới nhất, có thể kèm `patch`), trừ khi dòng đó so với mốc khác
/// `moc` (app đã lên mốc mới) hoặc lần kiểm thành công gần nhất thấy `main` đã về mốc.
pub fn hien_hanh(conn: &Connection, moc: &str) -> Option<Value> {
    let dong: Option<String> = conn
        .query_row("SELECT thay_doi_json FROM az.cap_nhat ORDER BY id DESC LIMIT 1", [], |r| r.get(0))
        .optional()
        .ok()
        .flatten()?;
    let v: Value = serde_json::from_str(&dong?).ok()?;
    if v["moc"].as_str() != Some(moc) || doc_lan_kiem(conn).and_then(|lk| lk.head).as_deref() == Some(moc) {
        return None;
    }
    Some(v)
}

fn cac_lan(conn: &Connection) -> Vec<Value> {
    let Ok(mut st) = conn.prepare("SELECT luc, head, head_luc, npm, thay_doi_json FROM az.cap_nhat ORDER BY id DESC LIMIT ?")
    else {
        return Vec::new();
    };
    let dong = st.query_map([SO_LAN_LICH_SU], |r| {
        Ok((r.get::<_, i64>(0)?, r.get::<_, Option<String>>(1)?, r.get::<_, Option<String>>(2)?,
            r.get::<_, Option<String>>(3)?, r.get::<_, Option<String>>(4)?))
    });
    let Ok(dong) = dong else { return Vec::new() };
    dong.flatten()
        .map(|(luc, head, head_luc, npm, j)| {
            let v: Value = j.and_then(|s| serde_json::from_str(&s).ok()).unwrap_or(Value::Null);
            let so_file = v["file"].as_array().map_or(0, Vec::len);
            json!({"luc": luc, "gio": v["gio"], "head": head, "head_luc": head_luc, "npm": npm, "so_file": so_file})
        })
        .collect()
}

/// Route `autozalo_cap_nhat_lich_su`: mốc, lần kiểm gần nhất, kết quả hiện hành (bỏ diff), các lần có thay đổi.
pub fn lich_su_json(conn: &Connection, dm: &Value) -> Value {
    let moc = dm["commit"].as_str().unwrap_or_default();
    let moi_nhat = hien_hanh(conn, moc).map(|mut v| {
        if let Some(o) = v.as_object_mut() {
            o.remove("patch");
        }
        v
    });
    json!({
        "moc": {"commit": dm["commit"], "phien_ban": dm["phien_ban"]},
        "lan_kiem": doc_lan_kiem(conn).map(|lk| lk.json()),
        "moi_nhat": moi_nhat,
        "cac_lan": cac_lan(conn),
    })
}

/// `cap_nhat` của `autozalo_trang_thai`: tóm tắt lần kiểm gần nhất; số file lệch tính 0 nếu lần đó so với mốc khác.
pub fn tom_tat(conn: &Connection, moc: &str) -> Value {
    let Some(lk) = doc_lan_kiem(conn) else { return Value::Null };
    let so_file = if lk.moc.as_deref() == Some(moc) { lk.so_file } else { 0 };
    let j = lk.json();
    json!({"luc": j["luc"], "gio": j["gio"], "ok": j["ok"], "tu_dong": j["tu_dong"], "loi": j["loi"], "head": j["head"],
           "so_file": so_file})
}

/// Cờ "đang kiểm" giữ trong lúc kiểm; tự nhả khi xong, kể cả khi panic.
struct GiuCo<'a>(&'a AtomicBool);

impl Drop for GiuCo<'_> {
    fn drop(&mut self) {
        self.0.store(false, Ordering::SeqCst);
    }
}

fn giu_co(co: &AtomicBool) -> Option<GiuCo<'_>> {
    co.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).ok().map(|_| GiuCo(co))
}

/// Ghi một lần kiểm thành công; trả `true` khi cần báo khay (head mới có file nguồn lệch).
fn luu_thanh_cong(c: &Connection, kq: &KetQuaKiem, lk: &LanKiem) -> rusqlite::Result<bool> {
    let tx = c.unchecked_transaction()?;
    if !kq.khong_doi() {
        let mut v = kq.json(true);
        v["gio"] = json!(lk.gio.format(DANG_GIO).to_string());
        tx.execute(
            "INSERT INTO az.cap_nhat(luc, head, head_luc, npm, thay_doi_json) VALUES (?, ?, ?, ?, ?)",
            params![lk.luc, kq.head, kq.head_luc, kq.npm, v.to_string()],
        )?;
        // Chỉ dòng mới nhất giữ diff.
        tx.execute(
            "UPDATE az.cap_nhat SET thay_doi_json = CASE WHEN json_valid(thay_doi_json) \
             THEN json_remove(thay_doi_json, '$.patch') ELSE thay_doi_json END WHERE id < ?",
            [tx.last_insert_rowid()],
        )?;
    }
    kho::ghi_cai_dat(&tx, KHOA_LAN_KIEM, &lk.json())?;
    let da_bao = doc_khoa(&tx, KHOA_DA_BAO).and_then(|v| v.as_str().map(str::to_string));
    let can_bao = !kq.file.is_empty() && da_bao.as_deref() != Some(kq.head.as_str());
    if can_bao {
        kho::ghi_cai_dat(&tx, KHOA_DA_BAO, &json!(kq.head))?;
    }
    tx.commit()?;
    Ok(can_bao)
}

/// Kiểm và lưu (nút Kiểm tra ngay, hoặc vòng nền khi `tu_dong`). Mỗi lúc chỉ một lần kiểm. Lỗi thì ghi lần kiểm lỗi
/// mà vẫn giữ kết quả thành công trước đó. Trả kết quả không kèm diff.
pub fn kiem_va_luu(app: &AppState, tu_dong: bool) -> Result<Value, String> {
    let Some(_giu) = giu_co(&app.autozalo.kiem_cap_nhat) else {
        return Err(LOI_DANG_KIEM.into());
    };
    let he = &*app.he;
    let dm = danh_muc();
    let ket_qua = kiem(he, dm, &Moc::tu_danh_muc(dm));
    let (luc, gio) = (he.epoch_ms(), he.bay_gio());
    match ket_qua {
        Ok(kq) => {
            let lk = LanKiem {
                luc,
                gio,
                tu_dong,
                ok: true,
                loi: None,
                ngay_ok: Some(he.hom_nay()),
                moc: Some(kq.moc.clone()),
                head: Some(kq.head.clone()),
                so_file: kq.file.len(),
                npm: kq.npm.clone(),
            };
            let can_bao =
                app.run_locked(|c| luu_thanh_cong(c, &kq, &lk)).map_err(|e| format!("Không ghi được lần kiểm vào autozalo.db: {e}"))?;
            if can_bao {
                let so_loi = kq.file.iter().filter(|f| f.uu_tien).count();
                let noi_dung = format!(
                    "{} commit mới, {} file nguồn lệch ({so_loi} file lõi). Mở AutoZalo → Cập nhật zca-js để lập phiếu port.",
                    kq.tong_commit,
                    kq.file.len()
                );
                he.thong_bao(TIEU_DE_KHAY, &noi_dung);
            }
            Ok(kq.json(false))
        }
        Err(loi) => {
            let ghi = app.run_locked(|c| {
                let mut lk = doc_lan_kiem(c).unwrap_or_default();
                (lk.luc, lk.gio, lk.tu_dong, lk.ok, lk.loi) = (luc, gio, tu_dong, false, Some(loi.clone()));
                kho::ghi_cai_dat(c, KHOA_LAN_KIEM, &lk.json())
            });
            if let Err(e) = ghi {
                eprintln!("AutoZalo: ghi lần kiểm zca-js lỗi: {e}");
            }
            Err(loi)
        }
    }
}

// --- Kiểm tự động (vòng nền) ---

/// Đến giờ kiểm tự động chưa: từ 08:00 giờ máy, hôm nay chưa kiểm thành công, và lần lỗi gần nhất (nếu có) đã qua
/// ít nhất 1 giờ.
pub fn den_gio_kiem(bay_gio: NaiveDateTime, lk: Option<&LanKiem>) -> bool {
    if bay_gio.time() < NaiveTime::from_hms_opt(8, 0, 0).unwrap_or_default() {
        return false;
    }
    let Some(lk) = lk else { return true };
    if lk.ngay_ok == Some(bay_gio.date()) {
        return false;
    }
    let tu_lan_thu = bay_gio.signed_duration_since(lk.gio);
    lk.ok || !(TimeDelta::zero() <= tu_lan_thu && tu_lan_thu < TimeDelta::hours(1))
}

/// Vòng nền gọi mỗi phút: có curl, không có lần kiểm nào đang chạy và đến giờ thì kiểm ở luồng riêng (không chặn
/// vòng nền khi mạng chậm).
pub fn xet_tu_dong(app: &AppState) {
    if app.he.tim_lenh("curl").is_none() || app.autozalo.kiem_cap_nhat.load(Ordering::SeqCst) {
        return;
    }
    let lk = app.run_locked(doc_lan_kiem);
    if !den_gio_kiem(app.he.bay_gio(), lk.as_ref()) {
        return;
    }
    let app = app.arc();
    let ra = std::thread::Builder::new().name("autozalo-cap-nhat".into()).spawn(move || {
        let _ = kiem_va_luu(&app, true);
    });
    if let Err(e) = ra {
        eprintln!("AutoZalo: không mở được luồng kiểm cập nhật zca-js: {e}");
    }
}

// --- Phiếu port ---

pub const LOI_KHONG_CO_THAY_DOI: &str = "Không có thay đổi để lập phiếu";

/// "2026-11-27T13:59:35Z" → "27/11/2026" (cắt chuỗi, không đổi múi giờ); chuỗi lạ thì giữ nguyên.
fn ngay_vn(s: &str) -> String {
    let b = s.as_bytes();
    match (s.get(0..4), s.get(5..7), s.get(8..10)) {
        (Some(nam), Some(thang), Some(ngay)) if b.get(4) == Some(&b'-') && b.get(7) == Some(&b'-') => {
            format!("{ngay}/{thang}/{nam}")
        }
        _ => s.to_string(),
    }
}

fn bay_ky_tu(s: &str) -> &str {
    s.get(..7).unwrap_or(s)
}

/// Phiếu port (markdown) từ JSON một lần kiểm đã lưu (`KetQuaKiem::json(true)`): commit mới, link so sánh, bảng file
/// lệch kèm phần Rust cần port lại, diff từng file, và các bước cập nhật mốc sau khi port.
pub fn phieu_port(kq: &Value, ngay: NaiveDate) -> String {
    let chu = |v: &Value| v.as_str().unwrap_or_default().to_string();
    let rong = Vec::new();
    let commit = kq["commit"].as_array().unwrap_or(&rong);
    let file = kq["file"].as_array().unwrap_or(&rong);
    let tong = kq["tong_commit"].as_u64().unwrap_or(commit.len() as u64);
    let mut md = format!("# Phiếu port zca-js — {}\n\n", ngay.format("%d/%m/%Y"));
    md += &format!("- Mốc đã port: `{}` ({})\n", bay_ky_tu(&chu(&kq["moc"])), chu(&kq["moc_phien_ban"]));
    md += &format!("- Mới nhất trên main: `{}` · {} · {}\n", bay_ky_tu(&chu(&kq["head"])), ngay_vn(&chu(&kq["head_luc"])),
                   chu(&kq["head_tieu_de"]));
    md += &format!("- Bản npm: {}\n", kq["npm"].as_str().unwrap_or("—"));
    md += &format!("- So sánh: {}\n\n", chu(&kq["so_sanh"]));
    md += &format!("## Commit mới ({tong})\n\n");
    for c in commit {
        md += &format!("- `{}` {} — {}\n", bay_ky_tu(&chu(&c["sha"])), ngay_vn(&chu(&c["luc"])), chu(&c["tieu_de"]));
    }
    if (commit.len() as u64) < tong {
        // Dòng trống trước ghi chú: không bị dính vào mục cuối của danh sách khi hiển thị markdown.
        md += &format!("\n(GitHub chỉ trả {}/{tong} commit — xem link so sánh)\n", commit.len());
    }
    md += &format!("\n## File lệch ({})\n\n| File zca-js | Trạng thái | Ảnh hưởng |\n| --- | --- | --- |\n", file.len());
    for f in file {
        md += &format!("| `{}` | {} | {} |\n", chu(&f["duong"]), chu(&f["trang_thai"]), chu(&f["anh_huong"]));
    }
    if kq["cay_cat_bot"].as_bool() == Some(true) {
        md += "\n(GitHub cắt bớt cây file: danh sách có thể thiếu)\n";
    }
    md += "\n## Diff\n\n";
    for f in file {
        let duong = chu(&f["duong"]);
        md += &format!("### `{duong}` ({})\n\n", chu(&f["trang_thai"]));
        match kq["patch"][duong.as_str()].as_str() {
            // 4 dấu backtick: diff có sẵn ``` vẫn không vỡ khung
            Some(p) => md += &format!("````diff\n{}\n````\n\n", p.trim_end_matches('\n')),
            None => md += "GitHub không trả diff cho file này — xem link so sánh.\n\n",
        }
    }
    md += "## Sau khi port\n\n\
           1. Port theo bảng trên, file lõi trước.\n\
           2. Sửa `MOC` và `PHIEN_BAN` trong `rust/cong-cu/autozalo/gen_danh_muc.py`, chạy lại với repo zca-js ở commit mới \
           để sinh `rust/src/autozalo/danh_muc.json`.\n\
           3. Ghi lại mẫu danh mục của giao diện: `CAP_NHAT_MAU=1 cargo test --test autozalo_api mau_danh_muc`.\n\
           4. Chạy `cargo test` (gồm `moc_khop_gen_danh_muc`) và bộ thử Chrome thật.\n";
    md
}
