/** Những mảnh giao diện nhỏ dùng khắp app. */
import type { ReactNode } from 'react'
import { brandVar } from '@/services/brands'
import { runInfo } from '@/services/runStatus'
import './bits.css'

export function Pill({ tone, children }: {
  tone: 'ok' | 'warn' | 'err' | 'info' | 'muted'
  children: ReactNode
}) {
  return <span className={`pill pill--${tone}`}>{children}</span>
}

export function StatusPill({ status }: { status: string }) {
  const info = runInfo(status)
  return <Pill tone={info.tone}>{info.label}</Pill>
}

export function BrandTag({ name }: { name: string | null | undefined }) {
  if (!name) return <span className="muted">—</span>
  return (
    <span className="brandtag">
      <i style={{ background: `var(${brandVar(name)})` }} aria-hidden="true" />
      {name}
    </span>
  )
}

export function Spinner({ label = 'Đang tải' }: { label?: string }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__ring" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  )
}

export function EmptyState({ title, hint, action }: {
  title: string; hint?: string; action?: ReactNode
}) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      {hint && <p className="empty__hint">{hint}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="errstate" role="alert">
      <p className="errstate__title">Có lỗi</p>
      <p className="errstate__msg">{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>Thử lại</button>
      )}
    </div>
  )
}
