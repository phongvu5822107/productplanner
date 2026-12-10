//! Kiểm cập nhật zca-js (vai trò như `src/update.ts` của zca-js): so `main` của RFS-ADRENO/zca-js với mốc đã port
//! trong `danh_muc.json`, chỉ ra file lệch và module Rust cần port lại, lưu lần kiểm, báo khay và lập phiếu port.
//! Spec: mục "Kiểm tra cập nhật zca-js" (P4).

use std::collections::{BTreeMap, HashMap, HashSet};
use std::path::Path;
use std::time::Duration;

use serde_json::{json, Value};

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
