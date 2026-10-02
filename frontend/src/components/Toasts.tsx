import { useApp } from '@/app/store'
import { X } from '@phosphor-icons/react'
import './toasts.css'

export function ToastRegion() {
  const { toasts, dropToast } = useApp()
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast--${t.tone}`}
          role={t.tone === 'err' ? 'alert' : 'status'}
        >
          <div className="toast__body">
            <p className="toast__text">{t.text}</p>
            {/* Chi tiết kỹ thuật ở đây thôi, không nhồi vào dòng chính */}
            {t.detail && <p className="toast__detail">{t.detail}</p>}
          </div>
          {t.action && (
            <button type="button" className="toast__act"
                    onClick={() => { dropToast(t.id); t.action!.run() }}>
              {t.action.label}
            </button>
          )}
          <button
            type="button" className="toast__x"
            onClick={() => dropToast(t.id)} aria-label="Đóng thông báo"
          >
            <X size={13} weight="bold" />
          </button>
        </div>
      ))}
    </div>
  )
}
