//! Registry của người dùng hiện tại. Không cần quyền quản trị.
use windows_sys::Win32::{Foundation::ERROR_SUCCESS, System::Registry::*};
fn wide(s: &str) -> Vec<u16> { s.encode_utf16().chain(Some(0)).collect() }
const RUN: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Run";
struct Khoa(HKEY);
impl Drop for Khoa { fn drop(&mut self) { unsafe { RegCloseKey(self.0); } } }
fn mo(ghi: bool) -> Result<Khoa,String> {
    let mut key = std::ptr::null_mut();
    let code = unsafe { RegCreateKeyExW(HKEY_CURRENT_USER, wide(RUN).as_ptr(), 0, std::ptr::null(), 0,
        if ghi { KEY_SET_VALUE } else { KEY_QUERY_VALUE }, std::ptr::null(), &mut key, std::ptr::null_mut()) };
    if code != ERROR_SUCCESS { return Err(std::io::Error::from_raw_os_error(code as i32).to_string()); }
    Ok(Khoa(key))
}
pub fn bat() -> bool {
    let Ok(key) = mo(false) else { return false };
    let mut size = 0;
    unsafe { RegQueryValueExW(key.0, wide("ProductPlanner").as_ptr(), std::ptr::null(), std::ptr::null_mut(), std::ptr::null_mut(), &mut size) == ERROR_SUCCESS }
}
pub fn dat(bat: bool) -> Result<(),String> {
    let key = mo(true)?;
    let name = wide("ProductPlanner");
    let code = if bat {
        let exe = std::env::current_exe().map(crate::paths::bo_verbatim).map_err(|e|e.to_string())?;
        let value = wide(&format!("\"{}\" --hidden",exe.display()));
        unsafe { RegSetValueExW(key.0,name.as_ptr(),0,REG_SZ,value.as_ptr().cast(),(value.len()*2) as u32) }
    } else { unsafe { RegDeleteValueW(key.0,name.as_ptr()) } };
    if code == ERROR_SUCCESS || (!bat && code == 2) { Ok(()) } else { Err(std::io::Error::from_raw_os_error(code as i32).to_string()) }
}
