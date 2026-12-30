/** App đã vẽ gì vào #root chưa. Gỡ lớp phủ hay thông báo khi #root còn rỗng thì người dùng chỉ thấy trang trắng
 *  (spec 2026-12-30, A2). */

export const rootCoNoiDung = (doc: Document = document): boolean => !!doc.getElementById('root')?.firstElementChild

/** Gọi `xong` ngay nếu #root đã có nội dung; chưa thì chờ phần tử con đầu tiên rồi thêm hai khung hình cho app đặt
 *  nền sáng/tối. Trả hàm huỷ. */
export function khiRootCoNoiDung(xong: () => void, w: Window = window): () => void {
  const doc = w.document
  if (rootCoNoiDung(doc)) { xong(); return () => {} }
  let huy = false
  // Cửa sổ ẩn không vẽ khung hình nào, requestAnimationFrame không chạy: gọi luôn.
  const khung = (f: () => void) => { if (doc.hidden) f(); else w.requestAnimationFrame(f) }
  const q = new MutationObserver(() => {
    if (!rootCoNoiDung(doc)) return
    q.disconnect()
    khung(() => khung(() => { if (!huy) xong() }))
  })
  // Quan sát từ gốc tài liệu: gọi từ script trong <head> thì #root chưa có.
  q.observe(doc.documentElement, {childList: true, subtree: true})
  return () => { huy = true; q.disconnect() }
}
