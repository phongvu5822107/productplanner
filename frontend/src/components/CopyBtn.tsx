/** Nút copy nhỏ cạnh một mục: chép đúng chữ đang hiện, bấm xong đổi thành ✓ ~1 giây. */
import { useEffect, useState } from 'react'
import { Check, Copy } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { ghiClipboard } from '@/services/clipboard'
import './copybtn.css'

export function CopyBtn({ text, label }: { text: string; label: string }) {
  const { pushToast } = useApp()
  const [ok, setOk] = useState(false)
  useEffect(() => {
    if (!ok) return
    const t = window.setTimeout(() => setOk(false), 1200)
    return () => window.clearTimeout(t)
  }, [ok])
  return (
    <button
      type="button" className={`cpy ${ok ? 'is-ok' : ''}`} aria-label={`Copy ${label}`}
      title={ok ? 'Đã copy' : `Copy ${label}`} data-ok={ok ? '1' : undefined}
      onClick={(e) => {
        e.stopPropagation()
        ghiClipboard(text).then(() => setOk(true))
          .catch(() => pushToast({ tone: 'err', text: 'Không copy được — trình duyệt chặn clipboard.' }))
      }}
    >
      {ok ? <Check size={12} weight="bold" /> : <Copy size={12} />}
    </button>
  )
}
