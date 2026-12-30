//! Đường dẫn của app: gốc (thư mục chứa exe), data/, outputs/, web/, tài nguyên trong
//! assets/. Một chỗ duy nhất biết các thư mục nằm đâu.
use std::ffi::OsStr;
use std::path::{Path, PathBuf};

#[derive(Clone, Debug)]
pub struct Paths {
    pub root: PathBuf,
    pub data: PathBuf,
    pub out: PathBuf,
    pub web: PathBuf,
    pub web_flowdeck: PathBuf,
    pub web_autozalo: PathBuf,
    pub mau_dat_hang: PathBuf,
    pub loi_dan_bom: PathBuf,
    pub todolist: PathBuf,
}

/// Đi lên từ `tu` tới thư mục đầu tiên có `web/` (exe chạy trong rust/target/**).
fn tim_goc(tu: &Path) -> Option<PathBuf> {
    let mut d = Some(tu);
    while let Some(x) = d {
        if x.join("web").is_dir() {
            return Some(x.to_path_buf());
        }
        d = x.parent();
    }
    None
}

impl Paths {
    /// Gốc = thư mục chứa exe; exe nằm trong rust/target/** thì đi lên tới thư mục có web/.
    pub fn tu_exe(data: Option<PathBuf>, out: Option<PathBuf>) -> Paths {
        let exe = std::env::current_exe().ok().and_then(|p| p.canonicalize().ok());
        let thu_muc = exe.as_ref().and_then(|p| p.parent()).map(Path::to_path_buf)
            .unwrap_or_else(|| PathBuf::from("."));
        let root = if thu_muc.join("web").is_dir() {
            thu_muc
        } else {
            tim_goc(&thu_muc).unwrap_or(thu_muc)
        };
        Paths::tai(&root, data, out)
    }

    pub fn tai(root: &Path, data: Option<PathBuf>, out: Option<PathBuf>) -> Paths {
        let root = root.to_path_buf();
        Paths {
            data: data.unwrap_or_else(|| root.join("data")),
            out: out.unwrap_or_else(|| root.join("outputs")),
            web: root.join("web"),
            web_flowdeck: root.join("web-flowdeck"),
            web_autozalo: root.join("web-autozalo"),
            mau_dat_hang: root.join("assets/dat_hang/mau"),
            loi_dan_bom: root.join("assets/bom/loi_dan"),
            todolist: root.join("..").join("TodoList.txt"),
            root,
        }
    }

    /// `<data>/productplanner.db`.
    pub fn db(&self) -> PathBuf {
        self.data.join("productplanner.db")
    }
}

/// Hồ sơ WebView2 (cache HTTP, localStorage) của cửa sổ app: `%LOCALAPPDATA%\ProductPlanner\WebView2`.
///
/// Không đặt trong thư mục tạm: Windows dọn %TEMP% xoá file cache lâu không đọc mà để lại chỉ mục, Chromium đọc trúng
/// thì báo ERR_CACHE_READ_FAILURE chứ không hỏi lại server, JS và CSS đều hỏng, trang trắng. `LOCALAPPDATA` thiếu hay
/// không phải đường dẫn tuyệt đối thì về thư mục tạm như trước: còn hơn không mở được cửa sổ.
pub fn ho_so_webview2(local_app_data: Option<&OsStr>, tam: &Path) -> PathBuf {
    match local_app_data.map(Path::new) {
        Some(p) if p.is_absolute() => p.join("ProductPlanner").join("WebView2"),
        _ => tam.join("ProductPlanner.WebView2"),
    }
}

/// Bỏ tiền tố `\\?\` (`\\?\UNC\` → `\\`) mà `canonicalize` gắn trên Windows —
/// `Path.resolve()` của Python trả đường dẫn thường (explorer không hiểu dạng kia).
pub fn bo_verbatim(p: PathBuf) -> PathBuf {
    let s = p.to_string_lossy();
    if let Some(r) = s.strip_prefix(r"\\?\UNC\") {
        return PathBuf::from(format!(r"\\{r}"));
    }
    if let Some(r) = s.strip_prefix(r"\\?\") {
        return PathBuf::from(r);
    }
    p
}

/// `Path.resolve()` (strict=False): tuyệt đối, bỏ "." và "..", theo symlink ở phần đã có
/// trên đĩa.
pub fn resolve(p: &Path) -> PathBuf {
    let tuyet = if p.is_absolute() { p.to_path_buf() } else { std::env::current_dir().unwrap_or_default().join(p) };
    let mut ra = PathBuf::new();
    for c in tuyet.components() {
        match c {
            std::path::Component::CurDir => {}
            std::path::Component::ParentDir => {
                ra.pop();
            }
            x => ra.push(x),
        }
    }
    // Phần đã tồn tại thì canonicalize (bắt cả symlink); phần chưa có thì ghép lại.
    let mut co = ra.clone();
    let mut duoi = Vec::new();
    while !co.exists() {
        match (co.file_name().map(|x| x.to_os_string()), co.parent().map(Path::to_path_buf)) {
            (Some(n), Some(cha)) => {
                duoi.push(n);
                co = cha;
            }
            _ => return ra,
        }
    }
    let mut kq = co.canonicalize().map(bo_verbatim).unwrap_or(co);
    for n in duoi.into_iter().rev() {
        kq.push(n);
    }
    kq
}
