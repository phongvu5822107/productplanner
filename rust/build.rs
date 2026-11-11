//! Nhúng `assets/icon.ico` vào ProductPlanner.exe (icon trong Explorer, lối tắt, taskbar).
//! Hỏng bước này thì chỉ cảnh báo — exe vẫn build được, chỉ thiếu icon file.
fn main() {
    println!("cargo:rerun-if-changed=../assets/icon.ico");
    println!("cargo:rerun-if-changed=build.rs");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() != Ok("windows") {
        return;
    }
    let mut r = winresource::WindowsResource::new();
    r.set_icon("../assets/icon.ico");
    if let Err(e) = r.compile() {
        println!("cargo:warning=không nhúng được icon vào exe: {e}");
    }
}
