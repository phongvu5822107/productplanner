// Quản lý theme Sáng / Tối cho FlowDeck.
// Lưu lựa chọn trong localStorage (key "fd_theme") và áp dụng lên thẻ <html>
// qua thuộc tính data-theme, để CSS chọn đúng bộ biến màu.

export const THEME_KEY = "fd_theme";
export const THEMES = ["light", "dark"];
export const DEFAULT_THEME = "dark";

export function getStoredTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t && THEMES.includes(t) ? t : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme: string) {
  const t = THEMES.includes(theme) ? theme : DEFAULT_THEME;
  document.documentElement.setAttribute("data-theme", t);
}

export function saveTheme(theme: string) {
  const t = THEMES.includes(theme) ? theme : DEFAULT_THEME;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* bỏ qua nếu localStorage không khả dụng */
  }
}
