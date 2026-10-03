/** base64 của file — FileReader có ở mọi trình duyệt và cả jsdom. */
export function docBase64(f: File): Promise<string> {
  return new Promise((ok, hong) => {
    const r = new FileReader()
    r.onload = () => { const s = String(r.result); ok(s.slice(s.indexOf(',') + 1)) }
    r.onerror = () => hong(r.error)
    r.readAsDataURL(f)
  })
}

export const TOI_DA = 20 * 1024 * 1024
