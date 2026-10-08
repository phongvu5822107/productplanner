/** Ghi chữ vào clipboard. WebView cũ không có Clipboard API: textarea tạm + execCommand. */
export async function ghiClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  const ta = document.createElement('textarea')
  ta.value = text
  document.body.appendChild(ta)
  ta.select()
  const ok = document.execCommand('copy')
  ta.remove()
  if (!ok) throw new Error('copy bị chặn')
}
