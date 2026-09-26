/** Công tắc "Truy cập từ xa" + nút copy link.
 *
 *  Công tắc vừa là HIỂN THỊ vừa là NÚT: trạng thái lấy từ Tailscale thật (dò
 *  mỗi 15 giây và mỗi lần cửa sổ được focus), không phải từ lần bấm cuối — tắt
 *  Tailscale ở khay thì công tắc cũng tắt theo.
 *
 *  Chỉ hiện trên máy chạy tool. Mở từ xa (qua chính link này) thì server trả
 *  403 và component không render gì: tắt công tắc từ xa là tự cắt đường vào.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { api, ApiError } from '@/services/api'
import type { TailscaleState } from '@/services/types'
import './tailscale.css'

const DO_MS = 15_000
const TIEU_DE_LOI = 'Tailscale không kết nối'

async function ghiClipboard(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  // WebView cũ không có Clipboard API: textarea tạm + execCommand.
  const ta = document.createElement('textarea')
  ta.value = text
  document.body.appendChild(ta)
  ta.select()
  const ok = document.execCommand('copy')
  ta.remove()
  if (!ok) throw new Error('copy bị chặn')
}

export function TailscaleSwitch() {
  const { pushToast } = useApp()
  const [hien, setHien] = useState(true)
  const [st, setSt] = useState<TailscaleState>({ on: false, url: null })
  const [busy, setBusy] = useState(false)
  const [popup, setPopup] = useState<{ title: string; text: string } | null>(null)
  // Ref để lần dò (chạy từ interval / sự kiện) đọc giá trị mới nhất.
  const onRef = useRef(false)
  const busyRef = useRef(false)
  // Thế hệ: mỗi lần dò và mỗi lần bấm tăng nó. Câu trả lời của lần dò nào
  // không còn là mới nhất thì bỏ — nếu không, một lần dò bắt đầu TRƯỚC khi bấm
  // tắt (focus bắn lúc mousedown) về sau sẽ bật công tắc trở lại.
  const theHe = useRef(0)
  const dongRef = useRef<HTMLButtonElement>(null)

  const dat = (s: TailscaleState) => { onRef.current = s.on; setSt(s) }

  const kiem = useCallback(async () => {
    if (busyRef.current) return
    const my = ++theHe.current
    try {
      const s = await api.tailscaleStatus()
      if (busyRef.current || my !== theHe.current) return
      // Đang bật mà rơi xuống (tắt ở khay, thoát app Tailscale…) thì báo. Đang
      // tắt thì không bao giờ báo: mở tool mà Tailscale chưa chạy không phải lỗi.
      if (onRef.current && !s.on) {
        setPopup({ title: TIEU_DE_LOI, text: s.problem ?? 'Tailscale đã ngắt kết nối.' })
      }
      dat(s)
    } catch (e) {
      if (my === theHe.current && e instanceof ApiError && e.status === 403) setHien(false)
    }
  }, [])

  useEffect(() => {
    void kiem()
    const t = window.setInterval(() => void kiem(), DO_MS)
    const onFocus = () => void kiem()
    window.addEventListener('focus', onFocus)
    return () => { window.clearInterval(t); window.removeEventListener('focus', onFocus) }
  }, [kiem])

  useEffect(() => {
    if (!popup) return
    dongRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPopup(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [popup])

  const bam = async () => {
    if (busyRef.current) return
    busyRef.current = true
    ++theHe.current
    setBusy(true)
    const batLen = !st.on
    try {
      if (batLen) dat(await api.tailscaleOn())
      else { await api.tailscaleOff(); dat({ on: false, url: null }) }
    } catch (e) {
      const text = e instanceof Error ? e.message : String(e)
      if (batLen) {
        dat({ on: false, url: null })
        setPopup({ title: TIEU_DE_LOI, text })
      } else {
        setPopup({ title: 'Không ngắt được Tailscale', text })
      }
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  const copy = async () => {
    if (!st.on || !st.url) return
    try {
      await ghiClipboard(st.url)
      pushToast({ text: 'Đã copy link', tone: 'ok', detail: st.url })
    } catch {
      pushToast({ text: 'Không copy được link', tone: 'err', detail: st.url })
    }
  }

  if (!hien) return null

  return (
    <>
      <div className={`tsw ${st.on ? 'is-on' : ''} ${busy ? 'is-busy' : ''}`}>
        <button
          type="button" role="switch" className="tsw__sw"
          aria-checked={st.on} aria-label="Truy cập từ xa (Tailscale)"
          disabled={busy} onClick={() => void bam()}
          title={busy ? 'Đang kết nối…' : st.on ? 'Tắt truy cập từ xa' : 'Bật truy cập từ xa qua Tailscale'}
        >
          <span className="tsw__track" aria-hidden="true"><span className="tsw__knob" /></span>
          <span className="tsw__lbl">{busy ? 'Đang kết nối…' : 'Từ xa'}</span>
        </button>
        <button
          type="button" className="tsw__copy"
          aria-label="Copy link truy cập từ xa"
          title={st.on && st.url ? `Copy link: ${st.url}` : 'Bật công tắc để có link'}
          disabled={!st.on || !st.url} onClick={() => void copy()}
        >
          <Copy size={15} />
        </button>
      </div>

      {popup && (
        <div className="tsw__scrim" role="presentation" onClick={() => setPopup(null)}>
          <div className="tsw__pop" role="alertdialog" aria-modal="true"
               aria-labelledby="tsw-pop-t" aria-describedby="tsw-pop-d"
               onClick={(e) => e.stopPropagation()}>
            <h2 id="tsw-pop-t" className="tsw__pt">{popup.title}</h2>
            <p id="tsw-pop-d" className="tsw__pd">{popup.text}</p>
            <button ref={dongRef} type="button" className="btn tsw__pb"
                    onClick={() => setPopup(null)}>Đóng</button>
          </div>
        </div>
      )}
    </>
  )
}
