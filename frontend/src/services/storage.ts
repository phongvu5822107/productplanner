/** localStorage có namespace pp.*, bọc try/catch.
 *
 *  Trình duyệt ở chế độ riêng tư và một số thiết lập chặn site data sẽ ném
 *  ngay ở lúc ĐỌC, không chỉ lúc ghi. Không bọc thì app trắng màn hình trước
 *  khi render được gì. */
const NS = 'pp.'

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(NS + key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value))
  } catch {
    /* hết dung lượng hoặc bị chặn — tiện ích ghi nhớ mất, app vẫn chạy */
  }
}
